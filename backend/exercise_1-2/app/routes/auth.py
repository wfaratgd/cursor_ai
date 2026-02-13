"""Authentication routes."""
from flask import Blueprint, request
from flask_jwt_extended import create_access_token, create_refresh_token, get_jwt_identity, jwt_required
from marshmallow import ValidationError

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
          required:
            - username
            - email
            - password
          properties:
            username:
              type: string
              minLength: 3
            email:
              type: string
              format: email
            password:
              type: string
              minLength: 6
    responses:
      201:
        description: User registered successfully
      422:
        description: Validation error
    security: []
    """
    try:
        data = register_schema.load(request.get_json())
    except ValidationError as err:
        return {'error': 'Validation error', 'message': err.messages}, 422

    if User.query.filter_by(email=data['email']).first():
        return {'error': 'Email already registered'}, 422
    if User.query.filter_by(username=data['username']).first():
        return {'error': 'Username already taken'}, 422

    user = User(
        username=data['username'],
        email=data['email']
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
    User login
    ---
    tags:
      - Auth
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required:
            - email
            - password
          properties:
            email:
              type: string
              format: email
            password:
              type: string
    responses:
      200:
        description: Login successful
      401:
        description: Invalid credentials
    security: []
    """
    try:
        data = login_schema.load(request.get_json())
    except ValidationError as err:
        return {'error': 'Validation error', 'message': err.messages}, 422

    user = User.query.filter_by(email=data['email']).first()
    if not user or not user.check_password(data['password']):
        return {'error': 'Invalid email or password'}, 401

    access_token = create_access_token(identity=str(user.id))
    return {
        'user': user_schema.dump(user),
        'access_token': access_token
    }, 200
