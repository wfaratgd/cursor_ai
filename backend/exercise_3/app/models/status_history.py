"""Status history model for tracking ticket status changes (FR-013)."""
from app import db


class StatusHistory(db.Model):
    """Track status changes with timestamp and user."""
    __tablename__ = 'status_history'

    id = db.Column(db.Integer, primary_key=True)
    ticket_id = db.Column(db.Integer, db.ForeignKey('tickets.id'), nullable=False, index=True)
    previous_status = db.Column(db.String(20), nullable=True)
    new_status = db.Column(db.String(20), nullable=False)
    changed_by_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True)
    changed_at = db.Column(db.DateTime, server_default=db.func.now())
