"""Ticket routes - FR-001 through FR-015."""
from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError

from app import db
from sqlalchemy import or_
from app.models.ticket import Ticket, TICKET_STATUSES
from app.models.user import User
from app.models.comment import Comment
from app.models.assignment import Assignment
from app.models.attachment import Attachment
from app.models.status_history import StatusHistory
from app.schemas.ticket import TicketSchema, TicketCreateSchema, TicketListSchema, TicketAssignSchema
from app.schemas.comment import CommentSchema, CommentCreateSchema
from app.services.ticket_number import generate_ticket_number
from app.services.notifications import (
    send_ticket_confirmation,
    send_assignment_notification,
    send_status_change_notification,
    send_comment_notification,
    send_sla_approaching_notification,
    send_sla_missed_notification,
    get_admin_emails
)
from app.services.sla import get_sla_info
from app.utils.auth import (
    get_current_user,
    admin_required,
    agent_or_admin_required,
    can_view_ticket,
    can_update_status,
    can_assign_ticket,
    can_add_internal_comment,
    can_delete_ticket
)
from app.utils.auto_assign import get_best_agent_for_ticket

tickets_bp = Blueprint('tickets', __name__)
ticket_schema = TicketSchema()
ticket_list_schema = TicketListSchema()
ticket_create_schema = TicketCreateSchema()
ticket_assign_schema = TicketAssignSchema()
comment_schema = CommentSchema()
comment_create_schema = CommentCreateSchema()


def _check_ticket_access(ticket, require_auth=True):
    """Verify current user can access ticket. Returns (user, error_response) or (user, None)."""
    user = get_current_user() if require_auth else None
    if require_auth and not user:
        return None, ({'status': 'error', 'message': 'Authentication required', 'code': 'UNAUTHORIZED'}, 401)
    if not can_view_ticket(user, ticket):
        return None, ({'status': 'error', 'message': 'Access denied', 'code': 'FORBIDDEN'}, 403)
    return user, None


# --- Ticket CRUD ---

@tickets_bp.route('/tickets', methods=['GET'])
@jwt_required()
def list_tickets():
    """
    List tickets (RBAC: customer=own, agent=assigned+unassigned, admin=all)
    ---
    tags:
      - Tickets
    parameters:
      - name: page
        in: query
        type: integer
      - name: per_page
        in: query
        type: integer
      - name: status
        in: query
        type: string
      - name: priority
        in: query
        type: string
      - name: category
        in: query
        type: string
      - name: q
        in: query
        description: Search by ticket number, subject, description
    security:
      - BearerAuth: []
    responses:
      200: { description: Paginated tickets with SLA info }
    """
    user = get_current_user()
    if not user:
        return {'status': 'error', 'message': 'Authentication required', 'code': 'UNAUTHORIZED'}, 401

    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 20, type=int), 50)
    status = request.args.get('status')
    priority = request.args.get('priority')
    category = request.args.get('category')
    customer_email = request.args.get('customer_email')
    search = request.args.get('q')

    query = Ticket.query

    if user.role == 'customer':
        query = query.filter(Ticket.customer_email == user.email)
    elif user.is_agent() and not user.is_admin():
        query = query.filter(
            (Ticket.assigned_to_id == user.id) | (Ticket.assigned_to_id.is_(None))
        )

    if status:
        query = query.filter(Ticket.status == status)
    if priority:
        query = query.filter(Ticket.priority == priority)
    if category:
        query = query.filter(Ticket.category == category)
    if customer_email:
        query = query.filter(Ticket.customer_email.ilike(f'%{customer_email}%'))
    if search:
        query = query.filter(
            or_(
                Ticket.ticket_number.ilike(f'%{search}%'),
                Ticket.subject.ilike(f'%{search}%'),
                Ticket.description.ilike(f'%{search}%')
            )
        )

    pagination = query.order_by(Ticket.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    tickets_data = ticket_list_schema.dump(pagination.items, many=True)
    for i, t in enumerate(pagination.items):
        tickets_data[i]['sla'] = get_sla_info(t)

    return {
        'tickets': tickets_data,
        'total': pagination.total,
        'page': page,
        'per_page': per_page,
        'pages': pagination.pages
    }, 200


@tickets_bp.route('/tickets', methods=['POST'])
@jwt_required()
def create_ticket():
    """
    Create support ticket (FR-001)
    ---
    tags:
      - Tickets
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [subject, description, category, customer_email]
          properties:
            subject: { type: string, minLength: 5, maxLength: 200 }
            description: { type: string, minLength: 20 }
            priority: { type: string, enum: [low, medium, high, urgent] }
            category: { type: string, enum: [technical, billing, general, feature request] }
            customer_email: { type: string, format: email }
    security:
      - BearerAuth: []
    responses:
      201: { description: Ticket created with TICK-YYYYMMDD-XXXX number }
      400: { description: Validation error }
    """
    try:
        data = ticket_create_schema.load(request.get_json())
    except ValidationError as err:
        return {'status': 'error', 'message': 'Validation failed', 'code': 'VALIDATION_ERROR', 'errors': err.messages}, 400

    user = get_current_user()
    if user and user.role == 'customer' and data['customer_email'] != user.email:
        return {'status': 'error', 'message': 'Customers can only create tickets for their own email', 'code': 'FORBIDDEN'}, 403

    ticket_number = generate_ticket_number()
    ticket = Ticket(
        ticket_number=ticket_number,
        subject=data['subject'],
        description=data['description'],
        priority=data.get('priority', 'medium'),
        category=data['category'],
        customer_email=data['customer_email'],
        status='open'  # FR-004
    )

    db.session.add(ticket)
    db.session.flush()

    # FR-006: Auto-assign if an agent is available
    agent = get_best_agent_for_ticket(ticket)
    if agent:
        ticket.assigned_to_id = agent.id
        ticket.status = 'assigned'
        assignment = Assignment(
            ticket_id=ticket.id,
            assigned_to_id=agent.id,
            assigned_by_id=None  # System auto-assign
        )
        db.session.add(assignment)

    db.session.commit()

    send_ticket_confirmation(ticket.customer_email, ticket.ticket_number)
    if agent:
        send_assignment_notification(agent.email, ticket.ticket_number)

    result = ticket_schema.dump(ticket)
    result['sla'] = get_sla_info(ticket)
    return result, 201


@tickets_bp.route('/tickets/<int:ticket_id>', methods=['GET'])
@jwt_required()
def get_ticket(ticket_id):
    """Get ticket details."""
    ticket = Ticket.query.get_or_404(ticket_id)
    user, err = _check_ticket_access(ticket)
    if err:
        return err[0], err[1]
    result = ticket_schema.dump(ticket)
    result['sla'] = get_sla_info(ticket)
    return result, 200


@tickets_bp.route('/tickets/<int:ticket_id>', methods=['PUT'])
@jwt_required()
def update_ticket(ticket_id):
    """Update ticket - limited fields (subject, description for customer; agents can update more)."""
    ticket = Ticket.query.get_or_404(ticket_id)
    user, err = _check_ticket_access(ticket)
    if err:
        return err[0], err[1]

    data = request.get_json() or {}
    if user.role == 'customer':
        allowed = ('subject', 'description')
        data = {k: v for k, v in data.items() if k in allowed}

    from app.schemas.ticket import TicketUpdateSchema
    try:
        updates = TicketUpdateSchema(partial=True).load(data)
    except ValidationError as err:
        return {'status': 'error', 'message': 'Validation failed', 'code': 'VALIDATION_ERROR', 'errors': err.messages}, 400

    for key, value in updates.items():
        setattr(ticket, key, value)

    db.session.commit()
    result = ticket_schema.dump(ticket)
    result['sla'] = get_sla_info(ticket)
    return result, 200


@tickets_bp.route('/tickets/<int:ticket_id>', methods=['DELETE'])
@admin_required
def delete_ticket(ticket_id):
    """Delete ticket (admin only)."""
    ticket = Ticket.query.get_or_404(ticket_id)
    # Delete related records first (SQLite FK constraints)
    Comment.query.filter_by(ticket_id=ticket_id).delete()
    Assignment.query.filter_by(ticket_id=ticket_id).delete()
    Attachment.query.filter_by(ticket_id=ticket_id).delete()
    StatusHistory.query.filter_by(ticket_id=ticket_id).delete()
    db.session.delete(ticket)
    db.session.commit()
    return {'message': 'Ticket deleted'}, 200


# --- Status (FR-011 to FR-014) ---

@tickets_bp.route('/tickets/<int:ticket_id>/status', methods=['PUT'])
@jwt_required()
def update_status(ticket_id):
    """Update ticket status (FR-011, FR-012, FR-013, FR-014)."""
    ticket = Ticket.query.get_or_404(ticket_id)
    user, err = _check_ticket_access(ticket)
    if err:
        return err[0], err[1]

    if not can_update_status(user, ticket):
        return {'status': 'error', 'message': 'Only agents can update status', 'code': 'FORBIDDEN'}, 403

    data = request.get_json()
    new_status = data.get('status') if data else None
    if not new_status or new_status not in TICKET_STATUSES:
        return {'status': 'error', 'message': 'Invalid status', 'code': 'VALIDATION_ERROR', 'errors': {'status': ['Must be one of: ' + ', '.join(TICKET_STATUSES)]}}, 400

    if not ticket.can_transition_to(new_status):
        return {'status': 'error', 'message': f'Cannot transition from {ticket.status} to {new_status}', 'code': 'VALIDATION_ERROR'}, 400

    # Closed -> Reopened only within 7 days (FR-012)
    if new_status == 'reopened' and ticket.status == 'closed':
        from datetime import datetime, timedelta
        if ticket.closed_at and datetime.utcnow() - ticket.closed_at > timedelta(days=7):
            return {'status': 'error', 'message': 'Cannot reopen ticket after 7 days', 'code': 'VALIDATION_ERROR'}, 400

    prev = ticket.status
    ticket.status = new_status

    from datetime import datetime
    if new_status == 'resolved':
        ticket.resolved_at = datetime.utcnow()
    if new_status == 'closed':
        ticket.closed_at = datetime.utcnow()

    hist = StatusHistory(
        ticket_id=ticket.id,
        previous_status=prev,
        new_status=new_status,
        changed_by_id=user.id
    )
    db.session.add(hist)
    db.session.commit()

    agent_email = ticket.assigned_agent.email if ticket.assigned_agent else None
    send_status_change_notification(ticket.customer_email, agent_email, ticket.ticket_number, new_status)

    result = ticket_schema.dump(ticket)
    result['sla'] = get_sla_info(ticket)
    return result, 200


# --- Assignment (FR-005, FR-007, FR-008, FR-009, FR-010) ---

@tickets_bp.route('/tickets/<int:ticket_id>/assign', methods=['POST'])
@admin_required
def assign_ticket(ticket_id):
    """Assign or reassign ticket (FR-005, FR-009, FR-010)."""
    ticket = Ticket.query.get_or_404(ticket_id)
    try:
        data = ticket_assign_schema.load(request.get_json())
    except ValidationError as err:
        return {'status': 'error', 'message': 'Validation failed', 'code': 'VALIDATION_ERROR', 'errors': err.messages}, 400

    agent = User.query.get(data['agent_id'])
    if not agent or agent.role not in ('agent', 'admin'):
        return {'status': 'error', 'message': 'Invalid agent', 'code': 'NOT_FOUND'}, 404

    user = get_current_user()
    prev_agent_id = ticket.assigned_to_id
    ticket.assigned_to_id = agent.id
    ticket.status = 'assigned'  # FR-008

    assignment = Assignment(
        ticket_id=ticket.id,
        assigned_to_id=agent.id,
        assigned_by_id=user.id
    )
    db.session.add(assignment)
    db.session.commit()

    send_assignment_notification(agent.email, ticket.ticket_number)

    result = ticket_schema.dump(ticket)
    result['sla'] = get_sla_info(ticket)
    return result, 200


# --- Priority (FR-023, FR-024) ---

@tickets_bp.route('/tickets/<int:ticket_id>/priority', methods=['PUT'])
@jwt_required()
def update_priority(ticket_id):
    """Update ticket priority (agents/admins only, FR-024 requires reason)."""
    ticket = Ticket.query.get_or_404(ticket_id)
    user, err = _check_ticket_access(ticket)
    if err:
        return err[0], err[1]

    if not user.is_agent():
        return {'status': 'error', 'message': 'Only agents can change priority', 'code': 'FORBIDDEN'}, 403

    data = request.get_json()
    priority = data.get('priority') if data else None
    if not priority or priority not in ('low', 'medium', 'high', 'urgent'):
        return {'status': 'error', 'message': 'Invalid priority', 'code': 'VALIDATION_ERROR'}, 400

    reason = data.get('reason', '').strip()
    if not reason:
        return {'status': 'error', 'message': 'Reason/comment required for priority change', 'code': 'VALIDATION_ERROR'}, 400

    ticket.priority = priority
    db.session.commit()

    result = ticket_schema.dump(ticket)
    result['sla'] = get_sla_info(ticket)
    return result, 200


# --- SLA Alerts (FR-020, FR-021, FR-035) ---

@tickets_bp.route('/tickets/sla-alerts', methods=['GET'])
@jwt_required()
def get_sla_alerts():
    """
    Get tickets approaching or missing SLA (FR-020, FR-021)
    ---
    tags:
      - Tickets
    security:
      - BearerAuth: []
    responses:
      200: { description: approaching and missed ticket lists }
      403: { description: Agent/admin only }
    """
    from app.services.sla import is_sla_approaching, is_sla_missed

    user = get_current_user()
    if not user:
        return {'status': 'error', 'message': 'Authentication required', 'code': 'UNAUTHORIZED'}, 401
    if not user.is_agent():
        return {'status': 'error', 'message': 'Agents and admins only', 'code': 'FORBIDDEN'}, 403

    query = Ticket.query.filter(
        Ticket.status.notin_(['resolved', 'closed'])
    )
    if user.is_agent() and not user.is_admin():
        query = query.filter(
            (Ticket.assigned_to_id == user.id) | (Ticket.assigned_to_id.is_(None))
        )

    tickets = query.all()
    approaching = [t for t in tickets if is_sla_approaching(t)]
    missed = [t for t in tickets if is_sla_missed(t)]

    for t in approaching:
        agent_email = t.assigned_agent.email if t.assigned_agent else None
        send_sla_approaching_notification(agent_email, get_admin_emails(), t.ticket_number, t.priority)
    for t in missed:
        agent_email = t.assigned_agent.email if t.assigned_agent else None
        send_sla_missed_notification(agent_email, get_admin_emails(), t.ticket_number, t.priority)

    return {
        'approaching': [_ticket_with_sla(t) for t in approaching],
        'missed': [_ticket_with_sla(t) for t in missed]
    }, 200


def _ticket_with_sla(ticket):
    data = ticket_list_schema.dump(ticket)
    data['sla'] = get_sla_info(ticket)
    return data


# --- Comments (FR-015) ---

@tickets_bp.route('/tickets/<int:ticket_id>/comments', methods=['GET'])
@jwt_required()
def get_comments(ticket_id):
    """Get comments - filter internal for customers."""
    ticket = Ticket.query.get_or_404(ticket_id)
    user, err = _check_ticket_access(ticket)
    if err:
        return err[0], err[1]

    comments = ticket.comments
    if user and user.role == 'customer':
        comments = comments.filter_by(is_internal=False)

    return {'comments': comment_schema.dump(comments.all(), many=True)}, 200


@tickets_bp.route('/tickets/<int:ticket_id>/comments', methods=['POST'])
@jwt_required()
def add_comment(ticket_id):
    """Add comment (FR-015)."""
    ticket = Ticket.query.get_or_404(ticket_id)
    user, err = _check_ticket_access(ticket)
    if err:
        return err[0], err[1]

    try:
        data = comment_create_schema.load(request.get_json())
    except ValidationError as err:
        return {'status': 'error', 'message': 'Validation failed', 'code': 'VALIDATION_ERROR', 'errors': err.messages}, 400

    is_internal = data.get('is_internal', False)
    if is_internal and not can_add_internal_comment(user):
        return {'status': 'error', 'message': 'Only agents can add internal comments', 'code': 'FORBIDDEN'}, 403

    comment = Comment(
        ticket_id=ticket.id,
        user_id=user.id if user else None,
        author_email=user.email if user else ticket.customer_email,
        content=data['content'],
        is_internal=is_internal
    )
    db.session.add(comment)
    db.session.commit()

    agent_email = ticket.assigned_agent.email if ticket.assigned_agent else None
    send_comment_notification(
        ticket.customer_email,
        agent_email,
        ticket.ticket_number,
        is_public=not is_internal
    )

    return comment_schema.dump(comment), 201


# --- History (FR-013) ---

@tickets_bp.route('/tickets/<int:ticket_id>/history', methods=['GET'])
@jwt_required()
def get_history(ticket_id):
    """Get ticket history (status changes and assignments)."""
    ticket = Ticket.query.get_or_404(ticket_id)
    user, err = _check_ticket_access(ticket)
    if err:
        return err[0], err[1]

    status_hist = [{'type': 'status', 'previous': h.previous_status, 'new': h.new_status, 'at': str(h.changed_at)} for h in ticket.status_history]
    assign_hist = [{'type': 'assignment', 'assigned_to_id': a.assigned_to_id, 'assigned_by_id': a.assigned_by_id, 'at': str(a.assigned_at)} for a in ticket.assignments]

    events = status_hist + assign_hist
    events.sort(key=lambda e: e['at'], reverse=True)

    return {'history': events}, 200
