"""Post routes."""
from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError

from app import db
from app.models.post import Post
from app.models.category import Category
from app.schemas.post import PostSchema, PostCreateSchema, PostUpdateSchema
from app.cache import (
    cache_get, cache_set, invalidate_post_related_caches,
    cache_key, POST_LIST_TTL, POST_DETAIL_TTL
)

posts_bp = Blueprint('posts', __name__)
post_schema = PostSchema()
post_create_schema = PostCreateSchema()
post_update_schema = PostUpdateSchema()


@posts_bp.route('/posts', methods=['GET'])
def list_posts():
    """
    List all posts with pagination (20 per page)
    ---
    tags:
      - Posts
    parameters:
      - name: page
        in: query
        type: integer
        default: 1
      - name: per_page
        in: query
        type: integer
        default: 20
    responses:
      200:
        description: Paginated list of posts
    security: []
    """
    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    per_page = min(per_page, 50)

    cache_key_str = cache_key('posts', 'list', page, per_page)
    cached = cache_get(cache_key_str)
    if cached:
        return cached, 200

    pagination = Post.query.order_by(Post.created_at.desc()).paginate(
        page=page, per_page=per_page, error_out=False
    )

    response = {
        'posts': post_schema.dump(pagination.items, many=True),
        'total': pagination.total,
        'page': page,
        'per_page': per_page,
        'pages': pagination.pages
    }
    cache_set(cache_key_str, response, POST_LIST_TTL)
    return response, 200


@posts_bp.route('/posts', methods=['POST'])
@jwt_required()
def create_post():
    """
    Create a new post (requires authentication)
    ---
    tags:
      - Posts
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required:
            - title
            - content
          properties:
            title:
              type: string
            content:
              type: string
            category_id:
              type: integer
              nullable: true
    responses:
      201:
        description: Post created successfully
      401:
        description: Unauthorized
    """
    try:
        data = post_create_schema.load(request.get_json())
    except ValidationError as err:
        return {'error': 'Validation error', 'message': err.messages}, 422

    if data.get('category_id') and not Category.query.get(data['category_id']):
        return {'error': 'Category not found'}, 404

    post = Post(
        title=data['title'],
        content=data['content'],
        author_id=int(get_jwt_identity()),
        category_id=data.get('category_id')
    )
    db.session.add(post)
    db.session.commit()

    invalidate_post_related_caches()
    return post_schema.dump(post), 201


@posts_bp.route('/posts/<int:post_id>', methods=['GET'])
def get_post(post_id):
    """
    Get a single post by ID (cached)
    ---
    tags:
      - Posts
    parameters:
      - name: post_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Post details
      404:
        description: Post not found
    security: []
    """
    cache_key_str = cache_key('post', post_id)
    cached = cache_get(cache_key_str)
    if cached:
        return cached, 200

    post = Post.query.get_or_404(post_id)
    response = post_schema.dump(post)
    cache_set(cache_key_str, response, POST_DETAIL_TTL)
    return response, 200


@posts_bp.route('/posts/<int:post_id>', methods=['PUT'])
@jwt_required()
def update_post(post_id):
    """
    Update a post (requires authentication, must be author)
    ---
    tags:
      - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        type: integer
        required: true
      - in: body
        name: body
        schema:
          type: object
          properties:
            title:
              type: string
            content:
              type: string
            category_id:
              type: integer
              nullable: true
    responses:
      200:
        description: Post updated successfully
      401:
        description: Unauthorized
      403:
        description: Forbidden
      404:
        description: Post not found
    """
    post = Post.query.get_or_404(post_id)
    if post.author_id != int(get_jwt_identity()):
        return {'error': 'Forbidden', 'message': 'You can only edit your own posts'}, 403

    try:
        data = post_update_schema.load(request.get_json(), partial=True)
    except ValidationError as err:
        return {'error': 'Validation error', 'message': err.messages}, 422

    if data.get('category_id') is not None and data.get('category_id') and not Category.query.get(data['category_id']):
        return {'error': 'Category not found'}, 404

    for key, value in data.items():
        setattr(post, key, value)

    db.session.commit()
    invalidate_post_related_caches(post_id)
    return post_schema.dump(post), 200


@posts_bp.route('/posts/<int:post_id>', methods=['DELETE'])
@jwt_required()
def delete_post(post_id):
    """
    Delete a post (requires authentication, must be author)
    ---
    tags:
      - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Post deleted successfully
      401:
        description: Unauthorized
      403:
        description: Forbidden
      404:
        description: Post not found
    """
    post = Post.query.get_or_404(post_id)
    if post.author_id != int(get_jwt_identity()):
        return {'error': 'Forbidden', 'message': 'You can only delete your own posts'}, 403

    db.session.delete(post)
    db.session.commit()
    invalidate_post_related_caches(post_id)
    return {'message': 'Post deleted successfully'}, 200
