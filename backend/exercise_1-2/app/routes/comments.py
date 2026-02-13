"""Comment routes."""
from flask import Blueprint, request
from flask_jwt_extended import jwt_required, get_jwt_identity
from marshmallow import ValidationError

from app import db
from app.models.post import Post
from app.models.comment import Comment
from app.schemas.comment import CommentSchema, CommentCreateSchema

comments_bp = Blueprint('comments', __name__)
comment_schema = CommentSchema()
comment_create_schema = CommentCreateSchema()


@comments_bp.route('/posts/<int:post_id>/comments', methods=['POST'])
@jwt_required()
def create_comment(post_id):
    """
    Create a comment on a post (requires authentication)
    ---
    tags:
      - Comments
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        type: integer
        required: true
      - in: body
        name: body
        required: true
        schema:
          type: object
          required:
            - content
          properties:
            content:
              type: string
    responses:
      201:
        description: Comment created successfully
      401:
        description: Unauthorized
      404:
        description: Post not found
    """
    post = Post.query.get_or_404(post_id)

    try:
        data = comment_create_schema.load(request.get_json())
    except ValidationError as err:
        return {'error': 'Validation error', 'message': err.messages}, 422

    comment = Comment(
        content=data['content'],
        post_id=post_id,
        author_id=int(get_jwt_identity())
    )
    db.session.add(comment)
    db.session.commit()

    return comment_schema.dump(comment), 201


@comments_bp.route('/posts/<int:post_id>/comments', methods=['GET'])
def list_comments(post_id):
    """
    List all comments for a post
    ---
    tags:
      - Comments
    parameters:
      - name: post_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: List of comments
      404:
        description: Post not found
    security: []
    """
    post = Post.query.get_or_404(post_id)
    comments = post.comments.order_by(Comment.created_at.asc()).all()
    return {'comments': comment_schema.dump(comments, many=True)}, 200


@comments_bp.route('/posts/<int:post_id>/comments/<int:comment_id>', methods=['DELETE'])
@jwt_required()
def delete_comment(post_id, comment_id):
    """
    Delete a comment (requires authentication, must be comment author)
    ---
    tags:
      - Comments
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        type: integer
        required: true
      - name: comment_id
        in: path
        type: integer
        required: true
    responses:
      200:
        description: Comment deleted successfully
      401:
        description: Unauthorized
      403:
        description: Forbidden
      404:
        description: Comment not found
    """
    comment = Comment.query.filter_by(id=comment_id, post_id=post_id).first_or_404()
    if comment.author_id != int(get_jwt_identity()):
        return {'error': 'Forbidden', 'message': 'You can only delete your own comments'}, 403

    db.session.delete(comment)
    db.session.commit()
    return {'message': 'Comment deleted successfully'}, 200
