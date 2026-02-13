"""Attachment model (FR-001: attachments on tickets)."""
import os
import uuid
from app import db


ALLOWED_EXTENSIONS = {'.pdf', '.jpg', '.jpeg', '.png', '.doc', '.docx'}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5MB per file (FR-001)
MAX_ATTACHMENTS = 3  # Max 3 files per ticket (FR-001)


class Attachment(db.Model):
    """File attachment on ticket or comment."""
    __tablename__ = 'attachments'

    id = db.Column(db.Integer, primary_key=True)
    ticket_id = db.Column(db.Integer, db.ForeignKey('tickets.id'), nullable=False, index=True)
    comment_id = db.Column(db.Integer, db.ForeignKey('comments.id'), nullable=True, index=True)
    filename = db.Column(db.String(255), nullable=False)
    file_path = db.Column(db.String(512), nullable=False)
    file_size = db.Column(db.Integer, nullable=False)
    file_type = db.Column(db.String(50), nullable=False)
    uploaded_at = db.Column(db.DateTime, server_default=db.func.now())

    @staticmethod
    def is_allowed_filename(filename):
        ext = os.path.splitext(filename.lower())[1]
        return ext in ALLOWED_EXTENSIONS
