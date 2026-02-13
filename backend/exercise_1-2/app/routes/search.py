"""Search routes."""
from flask import Blueprint, request

from app import db
from app.models.post import Post
from app.schemas.post import PostSchema
from app.cache import cache_get, cache_set, cache_key, SEARCH_TTL

search_bp = Blueprint('search', __name__)
post_schema = PostSchema()


@search_bp.route('/search', methods=['GET'])
def search_posts():
    """
    Search posts by keyword
    ---
    tags:
      - Search
    parameters:
      - name: q
        in: query
        type: string
        required: true
        description: Search keyword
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
        description: Search results (paginated)
      400:
        description: Missing search query
    security: []
    """
    keyword = request.args.get('q', '').strip()
    if not keyword:
        return {'error': 'Missing search query', 'message': 'Query parameter "q" is required'}, 400

    page = request.args.get('page', 1, type=int)
    per_page = request.args.get('per_page', 20, type=int)
    per_page = min(per_page, 50)

    cache_key_str = cache_key('search', keyword, page, per_page)
    cached = cache_get(cache_key_str)
    if cached:
        return cached, 200

    search_filter = f'%{keyword}%'
    query = Post.query.filter(
        db.or_(
            Post.title.ilike(search_filter),
            Post.content.ilike(search_filter)
        )
    ).order_by(Post.created_at.desc())

    pagination = query.paginate(page=page, per_page=per_page, error_out=False)

    response = {
        'posts': post_schema.dump(pagination.items, many=True),
        'total': pagination.total,
        'page': page,
        'per_page': per_page,
        'pages': pagination.pages,
        'keyword': keyword
    }
    cache_set(cache_key_str, response, SEARCH_TTL)
    return response, 200
