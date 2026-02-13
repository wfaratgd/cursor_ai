"""SLA (Service Level Agreement) configuration and calculations (FR-020, FR-021)."""
from datetime import datetime, timedelta

# FR-020: Priority levels with SLA
SLA_CONFIG = {
    'urgent': {'response_hours': 2, 'resolution_hours': 24},
    'high': {'response_hours': 4, 'resolution_hours': 48},
    'medium': {'response_hours': 8, 'resolution_hours': 5 * 24},  # 5 days
    'low': {'response_hours': 24, 'resolution_hours': 10 * 24},  # 10 days
}

# FR-021: "Approaching" = within this fraction of remaining time (e.g. 25% left)
SLA_APPROACHING_THRESHOLD = 0.25  # Highlight when 25% of SLA time remains


def get_sla_response_due(created_at: datetime, priority: str) -> datetime | None:
    """Response SLA due timestamp."""
    config = SLA_CONFIG.get(priority)
    if not config:
        return None
    return created_at + timedelta(hours=config['response_hours'])


def get_sla_resolution_due(created_at: datetime, priority: str) -> datetime | None:
    """Resolution SLA due timestamp."""
    config = SLA_CONFIG.get(priority)
    if not config:
        return None
    return created_at + timedelta(hours=config['resolution_hours'])


def is_sla_approaching(ticket) -> bool:
    """FR-021: True if ticket is approaching SLA deadline (within 25% of time remaining)."""
    if ticket.status in ('resolved', 'closed'):
        return False
    now = datetime.utcnow()
    created = ticket.created_at
    if not created:
        return False
    config = SLA_CONFIG.get(ticket.priority)
    if not config:
        return False
    resolution_due = created + timedelta(hours=config['resolution_hours'])
    if now >= resolution_due:
        return False  # Already missed
    total = (resolution_due - created).total_seconds()
    remaining = (resolution_due - now).total_seconds()
    return (remaining / total) <= SLA_APPROACHING_THRESHOLD if total else False


def is_sla_missed(ticket) -> bool:
    """FR-022: True if resolution SLA has passed without resolution."""
    if ticket.status in ('resolved', 'closed'):
        return False
    created = ticket.created_at
    if not created:
        return False
    config = SLA_CONFIG.get(ticket.priority)
    if not config:
        return False
    resolution_due = created + timedelta(hours=config['resolution_hours'])
    return datetime.utcnow() >= resolution_due


def get_sla_info(ticket) -> dict:
    """Return SLA metadata for a ticket."""
    created = ticket.created_at
    if not created:
        return {}
    config = SLA_CONFIG.get(ticket.priority)
    if not config:
        return {}
    response_due = get_sla_response_due(created, ticket.priority)
    resolution_due = get_sla_resolution_due(created, ticket.priority)
    now = datetime.utcnow()
    return {
        'response_sla_hours': config['response_hours'],
        'resolution_sla_hours': config['resolution_hours'],
        'response_due': response_due.isoformat() if response_due else None,
        'resolution_due': resolution_due.isoformat() if resolution_due else None,
        'sla_approaching': is_sla_approaching(ticket),
        'sla_missed': is_sla_missed(ticket),
    }
