"""Marshmallow schemas."""
from app.schemas.user import UserSchema, UserRegisterSchema
from app.schemas.post import PostSchema, PostCreateSchema, PostUpdateSchema
from app.schemas.comment import CommentSchema, CommentCreateSchema
from app.schemas.category import CategorySchema

__all__ = [
    'UserSchema', 'UserRegisterSchema',
    'PostSchema', 'PostCreateSchema', 'PostUpdateSchema',
    'CommentSchema', 'CommentCreateSchema',
    'CategorySchema'
]
