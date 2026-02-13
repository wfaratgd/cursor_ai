"""Email notification service (FR-035). Mock implementation - logs instead of sending."""
import logging

logger = logging.getLogger(__name__)


def send_ticket_confirmation(customer_email: str, ticket_number: str):
    """FR-035: Ticket created - to customer."""
    logger.info(f"[EMAIL] To {customer_email}: Ticket {ticket_number} created. Confirmation sent.")


def send_assignment_notification(agent_email: str, ticket_number: str):
    """FR-035: Ticket assigned - to agent."""
    logger.info(f"[EMAIL] To {agent_email}: Ticket {ticket_number} assigned to you.")


def send_status_change_notification(customer_email: str, agent_email: str, ticket_number: str, new_status: str):
    """FR-035: Status changed - to customer and agent."""
    if customer_email:
        logger.info(f"[EMAIL] To {customer_email}: Ticket {ticket_number} status changed to {new_status}.")
    if agent_email:
        logger.info(f"[EMAIL] To {agent_email}: Ticket {ticket_number} status changed to {new_status}.")


def send_comment_notification(customer_email: str, agent_email: str, ticket_number: str, is_public: bool):
    """FR-035: New comment added - to relevant parties."""
    if is_public and customer_email:
        logger.info(f"[EMAIL] To {customer_email}: New comment on ticket {ticket_number}.")
    if agent_email:
        logger.info(f"[EMAIL] To {agent_email}: New comment on ticket {ticket_number}.")


def send_sla_approaching_notification(agent_email: str, admin_emails: list, ticket_number: str, priority: str):
    """FR-035: SLA deadline approaching - to agent and admin."""
    if agent_email:
        logger.info(f"[EMAIL] To {agent_email}: Ticket {ticket_number} ({priority}) approaching SLA deadline.")
    for admin_email in (admin_emails or []):
        if admin_email != agent_email:
            logger.info(f"[EMAIL] To {admin_email}: Ticket {ticket_number} approaching SLA deadline.")


def send_sla_missed_notification(agent_email: str, admin_emails: list, ticket_number: str, priority: str):
    """FR-035: SLA missed - to agent and admin."""
    if agent_email:
        logger.info(f"[EMAIL] To {agent_email}: SLA MISSED for ticket {ticket_number} ({priority}).")
    for admin_email in (admin_emails or []):
        if admin_email != agent_email:
            logger.info(f"[EMAIL] To {admin_email}: SLA MISSED for ticket {ticket_number}.")


def get_admin_emails():
    """Get list of admin emails for notifications."""
    from app.models.user import User
    return [u.email for u in User.query.filter_by(role='admin').all()]
