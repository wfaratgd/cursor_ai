"""Comment model."""
from app import db


class Comment(db.Model):
    """Comment model for blog posts."""
    __tablename__ = 'comments'
    __table_args__ = (
        db.Index('ix_comments_post_created', 'post_id', 'created_at'),
    )

    id = db.Column(db.Integer, primary_key=True)
    content = db.Column(db.Text, nullable=False)
    post_id = db.Column(db.Integer, db.ForeignKey('posts.id'), nullable=False, index=True)
    author_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    created_at = db.Column(db.DateTime, server_default=db.func.now())
