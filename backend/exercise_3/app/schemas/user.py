"""User schemas."""
import re
from marshmallow import fields, validate
from app import ma
from app.models.user import User


def validate_password_strength(val):
    """NFR-005: Validate password for bcrypt (minimum length)."""
    if len(val) < 6:
        raise validate.ValidationError("Password must be at least 6 characters")


class UserSchema(ma.SQLAlchemySchema):
    """User schema for serialization."""

    class Meta:
        model = User
        load_instance = True

    id = ma.auto_field()
    name = ma.auto_field()
    email = ma.auto_field()
    role = ma.auto_field()
    availability_status = ma.auto_field()
    expertise_areas = ma.auto_field()
    created_at = ma.auto_field()


class UserRegisterSchema(ma.Schema):
    """Schema for user registration."""

    class Meta:
        load_instance = False

    name = fields.Str(required=True, validate=validate.Length(min=1, max=120))
    email = fields.Email(required=True)
    password = fields.Str(required=True, validate=validate_password_strength, load_only=True)
    role = fields.Str(load_default='customer', validate=validate.OneOf(['customer', 'agent', 'admin']))  # Admin creates agents


class UserLoginSchema(ma.Schema):
    """Schema for user login."""

    class Meta:
        load_instance = False

    email = fields.Email(required=True)
    password = fields.Str(required=True, load_only=True)


class UserUpdateSchema(ma.Schema):
    """Schema for updating user (admin)."""

    class Meta:
        load_instance = False

    name = fields.Str(validate=validate.Length(min=1, max=120))
    email = fields.Email()
    role = fields.Str(validate=validate.OneOf(['customer', 'agent', 'admin']))
    availability_status = fields.Str(validate=validate.OneOf(['available', 'busy', 'offline']))
    expertise_areas = fields.List(fields.Str())
