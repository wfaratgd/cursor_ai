"""User schemas."""
from marshmallow import fields, validate
from app import ma
from app.models.user import User


class UserSchema(ma.SQLAlchemySchema):
    """User schema for serialization."""

    class Meta:
        model = User
        load_instance = True

    id = ma.auto_field()
    username = ma.auto_field()
    email = ma.auto_field()
    created_at = ma.auto_field()


class UserRegisterSchema(ma.Schema):
    """Schema for user registration."""

    class Meta:
        load_instance = False

    username = fields.Str(required=True, validate=validate.Length(min=3, max=80))
    email = fields.Email(required=True)
    password = fields.Str(required=True, validate=validate.Length(min=6), load_only=True)


class UserLoginSchema(ma.Schema):
    """Schema for user login."""

    class Meta:
        load_instance = False

    email = fields.Email(required=True)
    password = fields.Str(required=True, load_only=True)
