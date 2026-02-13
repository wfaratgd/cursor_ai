"""Ticket schemas with PRD validation rules."""
import re
from marshmallow import fields, validate
from app import ma
from app.models.ticket import Ticket, TICKET_PRIORITIES, TICKET_CATEGORIES


# Validation: Subject - alphanumeric and common punctuation only (NFR-009: XSS prevention)
SUBJECT_PATTERN = re.compile(r'^[a-zA-Z0-9\s.,!?\-_\'":;()\[\]@#$%&*+/=]+$')


def validate_subject(val):
    """Subject: 5-200 characters, alphanumeric and common punctuation only."""
    if len(val) < 5:
        raise validate.ValidationError("Subject must be at least 5 characters")
    if len(val) > 200:
        raise validate.ValidationError("Subject must be at most 200 characters")
    if not SUBJECT_PATTERN.match(val):
        raise validate.ValidationError("Subject may only contain alphanumeric characters and common punctuation")


def validate_description(val):
    """Description: Minimum 20 characters, maximum 5000 characters."""
    if len(val) < 20:
        raise validate.ValidationError("Description must be at least 20 characters")
    if len(val) > 5000:
        raise validate.ValidationError("Description must be at most 5000 characters")


class TicketSchema(ma.SQLAlchemySchema):
    """Full ticket schema for serialization."""

    class Meta:
        model = Ticket
        load_instance = True

    id = ma.auto_field()
    ticket_number = ma.auto_field()
    subject = ma.auto_field()
    description = ma.auto_field()
    status = ma.auto_field()
    priority = ma.auto_field()
    category = ma.auto_field()
    customer_email = ma.auto_field()
    assigned_to_id = ma.auto_field()
    created_at = ma.auto_field()
    updated_at = ma.auto_field()
    resolved_at = ma.auto_field()
    closed_at = ma.auto_field()


class TicketListSchema(ma.SQLAlchemySchema):
    """Lightweight ticket schema for list views."""

    class Meta:
        model = Ticket
        load_instance = True

    id = ma.auto_field()
    ticket_number = ma.auto_field()
    subject = ma.auto_field()
    status = ma.auto_field()
    priority = ma.auto_field()
    category = ma.auto_field()
    customer_email = ma.auto_field()
    assigned_to_id = ma.auto_field()
    created_at = ma.auto_field()


class TicketCreateSchema(ma.Schema):
    """Schema for creating a ticket (FR-001)."""

    class Meta:
        load_instance = False

    subject = fields.Str(required=True, validate=validate_subject)
    description = fields.Str(required=True, validate=validate_description)
    priority = fields.Str(
        load_default='medium',
        validate=validate.OneOf(TICKET_PRIORITIES)
    )
    category = fields.Str(
        required=True,
        validate=validate.OneOf(TICKET_CATEGORIES)
    )
    customer_email = fields.Email(required=True)


class TicketUpdateSchema(ma.Schema):
    """Schema for updating ticket fields (partial)."""

    class Meta:
        load_instance = False

    subject = fields.Str(validate=validate_subject)
    description = fields.Str(validate=validate_description)
    priority = fields.Str(validate=validate.OneOf(TICKET_PRIORITIES))
    category = fields.Str(validate=validate.OneOf(TICKET_CATEGORIES))
    customer_email = fields.Email()


class TicketAssignSchema(ma.Schema):
    """Schema for assigning ticket to agent (FR-005, FR-009)."""

    class Meta:
        load_instance = False

    agent_id = fields.Int(required=True)
