"""Category schemas."""
from app import ma
from app.models.category import Category


class CategorySchema(ma.SQLAlchemySchema):
    """Category schema for serialization."""

    class Meta:
        model = Category
        load_instance = True

    id = ma.auto_field()
    name = ma.auto_field()
