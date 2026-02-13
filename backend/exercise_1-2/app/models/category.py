"""Category model."""
from app import db


class Category(db.Model):
    """Category model for post categorization."""
    __tablename__ = 'categories'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(50), unique=True, nullable=False, index=True)
    posts = db.relationship('Post', backref='category', lazy='dynamic')
