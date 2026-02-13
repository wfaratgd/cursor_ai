"""Comment model (FR-015)."""
from app import db


class Comment(db.Model):
    """Comment on a ticket - visible to customer (public) or agents only (internal)."""
    __tablename__ = 'comments'

    id = db.Column(db.Integer, primary_key=True)
    ticket_id = db.Column(db.Integer, db.ForeignKey('tickets.id'), nullable=False, index=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)  # Null if from customer by email
    author_email = db.Column(db.String(255), nullable=True)  # For customer comments without user account
    content = db.Column(db.Text, nullable=False)
    is_internal = db.Column(db.Boolean, default=False, nullable=False)  # Internal: agents only
    created_at = db.Column(db.DateTime, server_default=db.func.now())

    attachments = db.relationship(
        'Attachment', backref='comment', lazy='dynamic', foreign_keys='Attachment.comment_id',
        cascade='all, delete-orphan'
    )
