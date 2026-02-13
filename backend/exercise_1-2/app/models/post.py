"""Post model."""
from app import db


class Post(db.Model):
    """Blog post model."""
    __tablename__ = 'posts'
    __table_args__ = (
        db.Index('ix_posts_author_created', 'author_id', 'created_at'),
        db.Index('ix_posts_category_created', 'category_id', 'created_at'),
    )

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False, index=True)
    content = db.Column(db.Text, nullable=False)
    author_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False, index=True)
    category_id = db.Column(db.Integer, db.ForeignKey('categories.id'), nullable=True, index=True)
    created_at = db.Column(db.DateTime, server_default=db.func.now(), index=True)
    updated_at = db.Column(db.DateTime, server_default=db.func.now(), onupdate=db.func.now())

    comments = db.relationship('Comment', backref='post', lazy='dynamic', cascade='all, delete-orphan')
