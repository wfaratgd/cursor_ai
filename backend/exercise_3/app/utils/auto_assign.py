"""Auto-assign tickets (FR-006) based on workload, category expertise, availability."""
from app import db
from app.models.user import User
from app.models.ticket import Ticket


def get_best_agent_for_ticket(ticket) -> User | None:
    """
    FR-006: Auto-assign based on:
    - Agent workload (number of open tickets)
    - Category expertise
    - Agent availability status
    """
    agents = User.query.filter(
        User.role.in_(['agent', 'admin']),
        User.availability_status == 'available'
    ).all()

    if not agents:
        agents = User.query.filter(User.role.in_(['agent', 'admin'])).all()

    if not agents:
        return None

    best_agent = None
    best_score = float('-inf')

    for agent in agents:
        open_count = Ticket.query.filter(
            Ticket.assigned_to_id == agent.id,
            Ticket.status.in_(['open', 'assigned', 'in_progress', 'waiting', 'reopened'])
        ).count()

        expertise_bonus = 0
        if agent.expertise_areas and ticket.category in agent.expertise_areas:
            expertise_bonus = 10

        # Prefer agents with fewer open tickets; prefer expertise match
        score = expertise_bonus - open_count

        if score > best_score:
            best_score = score
            best_agent = agent

    return best_agent
