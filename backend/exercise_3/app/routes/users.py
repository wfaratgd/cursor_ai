"""Users & Agents routes - FR-032, FR-033 RBAC."""
from flask import Blueprint, request

from app.models.user import User
from app.models.ticket import Ticket
from app.schemas.user import UserSchema
from app.utils.auth import get_current_user, admin_required

users_bp = Blueprint('users', __name__)
user_schema = UserSchema()


@users_bp.route('/users', methods=['GET'])
@admin_required
def list_users():
    """List all users (admin only). FR-033."""
    page = request.args.get('page', 1, type=int)
    per_page = min(request.args.get('per_page', 20, type=int), 50)
    role = request.args.get('role')

    query = User.query
    if role:
        query = query.filter(User.role == role)

    pagination = query.order_by(User.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )
    return {
        'users': user_schema.dump(pagination.items, many=True),
        'total': pagination.total,
        'page': page,
        'per_page': per_page,
        'pages': pagination.pages
    }, 200


@users_bp.route('/users/<int:user_id>', methods=['GET'])
@admin_required
def get_user(user_id):
    """Get user details (admin only)."""
    user = User.query.get_or_404(user_id)
    return user_schema.dump(user), 200


@users_bp.route('/users/<int:user_id>', methods=['PUT'])
@admin_required
def update_user(user_id):
    """Update user (admin only)."""
    from app.schemas.user import UserUpdateSchema
    from app import db

    user = User.query.get_or_404(user_id)
    data = UserUpdateSchema(partial=True).load(request.get_json() or {})
    for k, v in data.items():
        setattr(user, k, v)
    db.session.commit()
    return user_schema.dump(user), 200
