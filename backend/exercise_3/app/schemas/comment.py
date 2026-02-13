"""Comment schemas (FR-015)."""
from marshmallow import fields, validate
from app import ma
from app.models.comment import Comment


class CommentSchema(ma.SQLAlchemySchema):
    """Comment schema for serialization."""

    class Meta:
        model = Comment
        load_instance = True

    id = ma.auto_field()
    ticket_id = ma.auto_field()
    user_id = ma.auto_field()
    author_email = ma.auto_field()
    content = ma.auto_field()
    is_internal = ma.auto_field()
    created_at = ma.auto_field()


class CommentCreateSchema(ma.Schema):
    """Schema for creating a comment."""

    class Meta:
        load_instance = False

    content = fields.Str(required=True, validate=validate.Length(min=1))
    is_internal = fields.Bool(load_default=False)
