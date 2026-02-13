"""Ticket number generation (FR-002). Format: TICK-YYYYMMDD-XXXX."""
from datetime import date
from app import db
from app.models.ticket import Ticket


def generate_ticket_number() -> str:
    """Generate unique ticket number: TICK-YYYYMMDD-XXXX."""
    today = date.today().strftime('%Y%m%d')
    prefix = f'TICK-{today}-'

    last_today = Ticket.query.filter(Ticket.ticket_number.like(f'{prefix}%')).order_by(
        Ticket.ticket_number.desc()
    ).first()

    if last_today:
        try:
            last_num = int(last_today.ticket_number.split('-')[-1])
            next_num = last_num + 1
        except (ValueError, IndexError):
            next_num = 1
    else:
        next_num = 1

    return f'{prefix}{next_num:04d}'
