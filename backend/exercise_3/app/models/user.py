"""User model."""
from app import db


class User(db.Model):
    """User model for authentication and roles (customer, agent, admin)."""
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(128), nullable=True)  # Nullable for customers using only email
    role = db.Column(db.String(20), nullable=False, default='customer')  # customer, agent, admin
    availability_status = db.Column(db.String(20), default='available')  # available, busy, offline (agents)
    expertise_areas = db.Column(db.JSON, default=list)  # List of category expertise for agents
    created_at = db.Column(db.DateTime, server_default=db.func.now())

    # Relationships
    assigned_tickets = db.relationship('Ticket', foreign_keys='Ticket.assigned_to_id', backref='assigned_agent', lazy='dynamic')
    assignments_made = db.relationship('Assignment', foreign_keys='Assignment.assigned_by_id', backref='assigned_by_user', lazy='dynamic')
    comments = db.relationship('Comment', backref='author', lazy='dynamic')

    def set_password(self, password):
        """Hash and set the user's password using bcrypt (NFR-005: cost factor 12)."""
        import bcrypt
        from flask import current_app
        rounds = getattr(current_app.config, 'BCRYPT_LOG_ROUNDS', 12)
        self.password_hash = bcrypt.hashpw(
            password.encode('utf-8'),
            bcrypt.gensalt(rounds=rounds)
        ).decode('utf-8')

    def check_password(self, password):
        """Verify the password against the hash."""
        if not self.password_hash:
            return False
        import bcrypt
        return bcrypt.checkpw(
            password.encode('utf-8'),
            self.password_hash.encode('utf-8')
        )

    def is_admin(self):
        return self.role == 'admin'

    def is_agent(self):
        return self.role in ('agent', 'admin')

    def can_assign_tickets(self):
        return self.role == 'admin'
