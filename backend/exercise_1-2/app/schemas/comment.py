"""Comment schemas."""
from marshmallow import fields, validate
from app import ma
from app.models.comment import Comment
from app.schemas.user import UserSchema


class CommentSchema(ma.SQLAlchemySchema):
    """Comment schema for serialization."""

    class Meta:
        model = Comment
        load_instance = True

    id = ma.auto_field()
    content = ma.auto_field()
    post_id = ma.auto_field()
    author_id = ma.auto_field()
    created_at = ma.auto_field()

    author = ma.Nested(UserSchema, only=['id', 'username'])


class CommentCreateSchema(ma.Schema):
    """Schema for creating a comment."""

    class Meta:
        load_instance = False

    content = fields.Str(required=True, validate=validate.Length(min=1))
