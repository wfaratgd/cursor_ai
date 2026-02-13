"""Ticket model."""
from app import db
from sqlalchemy import Index

# Import for relationship resolution (StatusHistory defined in status_history.py)
from app.models.status_history import StatusHistory  # noqa: F401


# Valid values per PRD
TICKET_STATUSES = ('open', 'assigned', 'in_progress', 'waiting', 'resolved', 'closed', 'reopened')
TICKET_PRIORITIES = ('low', 'medium', 'high', 'urgent')
TICKET_CATEGORIES = ('technical', 'billing', 'general', 'feature request')

# Status transition rules (FR-012)
STATUS_TRANSITIONS = {
    'open': ('assigned', 'closed'),
    'assigned': ('in_progress', 'closed'),
    'in_progress': ('waiting', 'resolved', 'closed'),
    'waiting': ('in_progress',),
    'resolved': ('closed', 'reopened'),
    'closed': ('reopened',),
    'reopened': ('in_progress',),
}


class Ticket(db.Model):
    """Support ticket model."""
    __tablename__ = 'tickets'

    id = db.Column(db.Integer, primary_key=True)
    ticket_number = db.Column(db.String(32), unique=True, nullable=False, index=True)
    subject = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(20), nullable=False, default='open', index=True)
    priority = db.Column(db.String(20), nullable=False, default='medium', index=True)
    category = db.Column(db.String(50), nullable=False, index=True)
    customer_email = db.Column(db.String(255), nullable=False, index=True)
    assigned_to_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=True, index=True)
    created_at = db.Column(db.DateTime, server_default=db.func.now())
    updated_at = db.Column(db.DateTime, server_default=db.func.now(), onupdate=db.func.now())
    resolved_at = db.Column(db.DateTime, nullable=True)
    closed_at = db.Column(db.DateTime, nullable=True)

    __table_args__ = (
        Index('ix_tickets_status_priority', 'status', 'priority'),
        Index('ix_tickets_created_at', 'created_at'),
    )

    # Relationships (cascade delete so ticket delete removes related records)
    comments = db.relationship(
        'Comment', backref='ticket', lazy='dynamic', order_by='Comment.created_at',
        cascade='all, delete-orphan'
    )
    assignments = db.relationship(
        'Assignment', backref='ticket', lazy='dynamic', order_by='Assignment.assigned_at.desc()',
        cascade='all, delete-orphan'
    )
    attachments = db.relationship(
        'Attachment', backref='ticket', lazy='dynamic',
        cascade='all, delete-orphan'
    )
    status_history = db.relationship(
        'StatusHistory', backref='ticket', lazy='dynamic', order_by='StatusHistory.changed_at.desc()',
        cascade='all, delete-orphan'
    )

    def can_transition_to(self, new_status):
        """Check if status transition is allowed (FR-012)."""
        return new_status in STATUS_TRANSITIONS.get(self.status, ())
