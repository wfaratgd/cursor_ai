"""Authentication routes - NFR-008: registration is unauthenticated."""
from flask import Blueprint
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity

from app import db
from app.models.user import User
from app.schemas.user import UserSchema, UserRegisterSchema, UserLoginSchema

auth_bp = Blueprint('auth', __name__)
user_schema = UserSchema()
register_schema = UserRegisterSchema()
login_schema = UserLoginSchema()


@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Register a new user
    ---
    tags:
      - Auth
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [name, email, password]
          properties:
            name: { type: string }
            email: { type: string, format: email }
            password: { type: string, minLength: 6 }
            role: { type: string, enum: [customer, agent, admin] }
    responses:
      201: { description: User registered }
      409: { description: Email already registered }
    security: []
    """
    from flask import request
    data = register_schema.load(request.get_json())

    if User.query.filter_by(email=data['email']).first():
        return {'status': 'error', 'message': 'Email already registered', 'code': 'CONFLICT'}, 409

    user = User(
        name=data['name'],
        email=data['email'],
        role=data.get('role', 'customer')
    )
    user.set_password(data['password'])
    db.session.add(user)
    db.session.commit()

    access_token = create_access_token(identity=str(user.id))
    return {
        'user': user_schema.dump(user),
        'access_token': access_token
    }, 201


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Login - returns JWT access token
    ---
    tags:
      - Auth
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [email, password]
          properties:
            email: { type: string }
            password: { type: string }
    responses:
      200: { description: Login successful }
      401: { description: Invalid credentials }
    security: []
    """
    from flask import request
    data = login_schema.load(request.get_json())

    user = User.query.filter_by(email=data['email']).first()
    if not user or not user.check_password(data['password']):
        return {'status': 'error', 'message': 'Invalid email or password', 'code': 'UNAUTHORIZED'}, 401

    access_token = create_access_token(identity=str(user.id))
    return {
        'user': user_schema.dump(user),
        'access_token': access_token
    }, 200


@auth_bp.route('/logout', methods=['POST'])
@jwt_required()
def logout():
    """Logout - client should discard token."""
    return {'message': 'Successfully logged out'}, 200


@auth_bp.route('/me', methods=['GET'])
@jwt_required()
def me():
    """
    Get current user profile
    ---
    tags:
      - Auth
    security:
      - BearerAuth: []
    responses:
      200: { description: User profile }
      404: { description: User not found }
    """
    from app.utils.auth import get_current_user
    user = get_current_user()
    if not user:
        return {'status': 'error', 'message': 'User not found', 'code': 'NOT_FOUND'}, 404
    return user_schema.dump(user), 200
