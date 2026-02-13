"""Post schemas."""
from marshmallow import fields, validate
from app import ma
from app.models.post import Post
from app.schemas.user import UserSchema
from app.schemas.category import CategorySchema


class PostSchema(ma.SQLAlchemySchema):
    """Post schema for serialization."""

    class Meta:
        model = Post
        load_instance = True

    id = ma.auto_field()
    title = ma.auto_field()
    content = ma.auto_field()
    author_id = ma.auto_field()
    category_id = ma.auto_field()
    created_at = ma.auto_field()
    updated_at = ma.auto_field()

    author = ma.Nested(UserSchema, only=['id', 'username'])
    category = ma.Nested(CategorySchema, only=['id', 'name'])


class PostCreateSchema(ma.Schema):
    """Schema for creating a post."""

    class Meta:
        load_instance = False

    title = fields.Str(required=True, validate=validate.Length(min=1, max=200))
    content = fields.Str(required=True, validate=validate.Length(min=1))
    category_id = fields.Int(allow_none=True)


class PostUpdateSchema(ma.Schema):
    """Schema for updating a post."""

    class Meta:
        load_instance = False

    title = fields.Str(validate=validate.Length(min=1, max=200))
    content = fields.Str(validate=validate.Length(min=1))
    category_id = fields.Int(allow_none=True)
