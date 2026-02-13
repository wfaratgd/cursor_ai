"""RBAC tests (FR-032, FR-033)."""
import pytest


def test_list_users_admin_only(client, customer_headers, admin_headers):
    """Only admin can list users."""
    resp = client.get('/api/users', headers=customer_headers)
    assert resp.status_code == 403
    resp = client.get('/api/users', headers=admin_headers)
    assert resp.status_code == 200


def test_list_agents_agent_can_access(client, agent_headers):
    """Agent can list agents (for assignment)."""
    resp = client.get('/api/agents', headers=agent_headers)
    assert resp.status_code == 200
    data = resp.get_json()
    assert 'agents' in data


def test_agent_tickets_own_only(client, agent_headers, admin_headers, sample_ticket, init_db):
    """Agent can only view own tickets via agents endpoint."""
    tid, _ = sample_ticket
    client.post(f'/api/tickets/{tid}/assign', headers=admin_headers, json={'agent_id': 2})
    resp = client.get('/api/agents/2/tickets', headers=agent_headers)
    assert resp.status_code == 200
    resp_other = client.get('/api/agents/1/tickets', headers=agent_headers)
    assert resp_other.status_code == 403


def test_update_availability_self(client, agent_headers):
    """Agent can update own availability."""
    resp = client.put('/api/agents/2/availability', headers=agent_headers, json={
        'availability_status': 'busy'
    })
    assert resp.status_code == 200
    assert resp.get_json()['availability_status'] == 'busy'


def test_customer_cannot_update_status(client, customer_headers, sample_ticket):
    """Customer cannot update ticket status (FR-033)."""
    tid, _ = sample_ticket
    resp = client.put(f'/api/tickets/{tid}/status', headers=customer_headers, json={'status': 'closed'})
    assert resp.status_code == 403


def test_customer_cannot_add_internal_comment(client, customer_headers, sample_ticket):
    """Customer cannot add internal comments."""
    tid, _ = sample_ticket
    resp = client.post(f'/api/tickets/{tid}/comments', headers=customer_headers, json={
        'content': 'Trying internal',
        'is_internal': True
    })
    assert resp.status_code == 403
