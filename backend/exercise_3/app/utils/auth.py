"""Authorization helpers - RBAC (FR-032, FR-033)."""
from functools import wraps
from flask import request
from flask_jwt_extended import get_jwt_identity
from app.models.user import User


def get_current_user():
    """Get current user from JWT or None."""
    identity = get_jwt_identity()
    if identity is None:
        return None
    return User.query.get(int(identity))


def admin_required(fn):
    """Decorator: require admin role (applies jwt_required first)."""
    from flask_jwt_extended import jwt_required
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user or not user.is_admin():
            return {'status': 'error', 'message': 'Admin access required', 'code': 'FORBIDDEN'}, 403
        return fn(*args, **kwargs)
    return wrapper


def agent_or_admin_required(fn):
    """Decorator: require agent or admin role."""
    from flask_jwt_extended import jwt_required
    @wraps(fn)
    @jwt_required()
    def wrapper(*args, **kwargs):
        user = get_current_user()
        if not user or not user.is_agent():
            return {'status': 'error', 'message': 'Agent or admin access required', 'code': 'FORBIDDEN'}, 403
        return fn(*args, **kwargs)
    return wrapper


def can_view_ticket(user, ticket):
    """Check if user can view ticket (FR-033)."""
    if not user:
        return False
    if user.is_admin():
        return True
    if user.is_agent() and ticket.assigned_to_id == user.id:
        return True
    if user.is_agent() and ticket.assigned_to_id is None:
        return True  # Unassigned queue
    if ticket.customer_email == user.email:
        return True
    return False


def can_update_status(user, ticket):
    """Check if user can update ticket status."""
    return user and user.is_agent()


def can_assign_ticket(user):
    """Check if user can assign tickets (FR-005)."""
    return user and user.can_assign_tickets()


def can_add_internal_comment(user):
    """Check if user can add internal comments."""
    return user and user.is_agent()


def can_delete_ticket(user, ticket):
    """Check if user can delete ticket (admin only)."""
    return user and user.is_admin()
