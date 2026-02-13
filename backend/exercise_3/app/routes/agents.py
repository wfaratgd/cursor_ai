"""Agents routes - FR-032, FR-033."""
from flask import Blueprint, request

from app import db
from app.models.user import User
from app.models.ticket import Ticket
from app.schemas.user import UserSchema
from app.schemas.ticket import TicketListSchema
from app.utils.auth import get_current_user, agent_or_admin_required
from app.services.sla import get_sla_info

agents_bp = Blueprint('agents', __name__)
user_schema = UserSchema()
ticket_list_schema = TicketListSchema()


@agents_bp.route('/agents', methods=['GET'])
@agent_or_admin_required
def list_agents():
    """List agents (for assignment dropdown). FR-033."""
    agents = User.query.filter(User.role.in_(['agent', 'admin'])).all()
    return {'agents': user_schema.dump(agents, many=True)}, 200


@agents_bp.route('/agents/<int:agent_id>/tickets', methods=['GET'])
@agent_or_admin_required
def get_agent_tickets(agent_id):
    """Get tickets assigned to agent. FR-033 - agents see own, admins see any."""
    current = get_current_user()
    if not current.is_admin() and current.id != agent_id:
        return {'status': 'error', 'message': 'Can only view own tickets', 'code': 'FORBIDDEN'}, 403

    agent = User.query.get_or_404(agent_id)
    if agent.role not in ('agent', 'admin'):
        return {'status': 'error', 'message': 'Not an agent', 'code': 'NOT_FOUND'}, 404

    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 20, type=int), 50)

    pagination = Ticket.query.filter(Ticket.assigned_to_id == agent_id).order_by(
        Ticket.created_at.desc()
    ).paginate(page=page, per_page=per_page, error_out=False)

    tickets = ticket_list_schema.dump(pagination.items, many=True)
    for i, t in enumerate(pagination.items):
        tickets[i]['sla'] = get_sla_info(t)

    return {
        'tickets': tickets,
        'total': pagination.total,
        'page': page,
        'per_page': per_page,
        'pages': pagination.pages
    }, 200


@agents_bp.route('/agents/<int:agent_id>/availability', methods=['PUT'])
@agent_or_admin_required
def update_availability(agent_id):
    """Update agent availability (agent: self only, admin: any). FR-034."""
    current = get_current_user()
    if not current.is_admin() and current.id != agent_id:
        return {'status': 'error', 'message': 'Can only update own availability', 'code': 'FORBIDDEN'}, 403

    agent = User.query.get_or_404(agent_id)
    data = request.get_json()
    status = data.get('availability_status') if data else None
    if status not in ('available', 'busy', 'offline'):
        return {'status': 'error', 'message': 'Invalid status', 'code': 'VALIDATION_ERROR'}, 400

    agent.availability_status = status
    db.session.commit()
    return user_schema.dump(agent), 200
