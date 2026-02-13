"""SLA tests (FR-020, FR-021)."""
import pytest


def test_ticket_includes_sla_info(client, customer_headers, sample_ticket):
    """FR-020/021: Ticket response includes SLA metadata."""
    tid, _ = sample_ticket
    resp = client.get(f'/api/tickets/{tid}', headers=customer_headers)
    assert resp.status_code == 200
    data = resp.get_json()
    assert 'sla' in data
    sla = data['sla']
    assert 'response_sla_hours' in sla
    assert 'resolution_sla_hours' in sla
    assert 'resolution_due' in sla
    assert 'sla_approaching' in sla
    assert 'sla_missed' in sla


def test_list_tickets_includes_sla(client, customer_headers, init_db):
    """List tickets includes sla per ticket."""
    client.post('/api/tickets', headers=customer_headers, json={
        'subject': 'SLA test ticket subject',
        'description': 'Testing that SLA info is returned in list view.',
        'priority': 'medium',
        'category': 'general',
        'customer_email': 'customer@example.com'
    })
    resp = client.get('/api/tickets', headers=customer_headers)
    assert resp.status_code == 200
    tickets = resp.get_json()['tickets']
    assert len(tickets) >= 1
    assert 'sla' in tickets[0]


def test_sla_alerts_requires_agent(client, customer_headers):
    """SLA alerts endpoint requires agent or admin."""
    resp = client.get('/api/tickets/sla-alerts', headers=customer_headers)
    assert resp.status_code == 403


def test_sla_alerts_agent(client, agent_headers, init_db):
    """Agent can access SLA alerts."""
    resp = client.get('/api/tickets/sla-alerts', headers=agent_headers)
    assert resp.status_code == 200
    data = resp.get_json()
    assert 'approaching' in data
    assert 'missed' in data
