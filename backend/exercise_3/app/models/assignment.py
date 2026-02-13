"""Assignment model for tracking ticket assignments (FR-010)."""
from app import db


class Assignment(db.Model):
    """Track assignment history with timestamp and user."""
    __tablename__ = 'assignments'

    id = db.Column(db.Integer, primary_key=True)
    ticket_id = db.Column(db.Integer, db.ForeignKey('tickets.id'), nullable=False, index=True)
    assigned_to_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    assigned_by_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)  # Null for system auto-assign
    assigned_at = db.Column(db.DateTime, server_default=db.func.now())
