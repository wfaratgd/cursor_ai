"""Category routes."""
from flask import Blueprint

from app.models.category import Category
from app.schemas.category import CategorySchema

categories_bp = Blueprint('categories', __name__)
category_schema = CategorySchema()


@categories_bp.route('/categories', methods=['GET'])
def list_categories():
    """
    List all categories
    ---
    tags:
      - Categories
    responses:
      200:
        description: List of categories
    security: []
    """
    categories = Category.query.order_by(Category.name).all()
    return {'categories': category_schema.dump(categories, many=True)}, 200
