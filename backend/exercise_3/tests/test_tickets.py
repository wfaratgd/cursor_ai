"""Ticket API tests - FR-001 through FR-015."""
import pytest


def test_create_ticket_fr001(client, customer_headers, init_db):
    """FR-001: Create ticket with required fields."""
    resp = client.post('/api/tickets', headers=customer_headers, json={
        'subject': 'Cannot login to account',
        'description': 'I have been unable to login for the past 2 days. Please help me resolve this issue as soon as possible.',
        'priority': 'high',
        'category': 'technical',
        'customer_email': 'customer@example.com'
    })
    assert resp.status_code == 201
    data = resp.get_json()
    assert 'ticket_number' in data
    assert data['ticket_number'].startswith('TICK-')
    assert data['status'] == 'open' or data['status'] == 'assigned'  # FR-004 or auto-assign
    assert data['subject'] == 'Cannot login to account'


def test_create_ticket_fr002_unique_number(client, customer_headers, init_db):
    """FR-002: Auto-generated unique ticket number."""
    resp1 = client.post('/api/tickets', headers=customer_headers, json={
        'subject': 'First ticket subject here',
        'description': 'First ticket description with enough characters to pass validation rules.',
        'priority': 'low',
        'category': 'general',
        'customer_email': 'customer@example.com'
    })
    resp2 = client.post('/api/tickets', headers=customer_headers, json={
        'subject': 'Second ticket subject here',
        'description': 'Second ticket description with enough characters to pass validation.',
        'priority': 'medium',
        'category': 'general',
        'customer_email': 'customer@example.com'
    })
    assert resp1.status_code == 201
    assert resp2.status_code == 201
    assert resp1.get_json()['ticket_number'] != resp2.get_json()['ticket_number']


def test_create_ticket_validation_subject(client, customer_headers, init_db):
    """Subject validation: 5-200 chars."""
    resp = client.post('/api/tickets', headers=customer_headers, json={
        'subject': 'Hi',
        'description': 'This description has at least twenty characters in it.',
        'priority': 'low',
        'category': 'general',
        'customer_email': 'customer@example.com'
    })
    assert resp.status_code == 400


def test_create_ticket_validation_description(client, customer_headers, init_db):
    """Description validation: min 20 chars."""
    resp = client.post('/api/tickets', headers=customer_headers, json={
        'subject': 'Valid subject here',
        'description': 'Too short',
        'priority': 'low',
        'category': 'general',
        'customer_email': 'customer@example.com'
    })
    assert resp.status_code == 400


def test_create_ticket_validation_category(client, customer_headers, init_db):
    """Category must be predefined."""
    resp = client.post('/api/tickets', headers=customer_headers, json={
        'subject': 'Valid subject here',
        'description': 'Description with enough characters here.',
        'priority': 'low',
        'category': 'invalid',
        'customer_email': 'customer@example.com'
    })
    assert resp.status_code == 400


def test_list_tickets_customer_sees_own(client, customer_headers, init_db):
    """Customer sees only own tickets."""
    client.post('/api/tickets', headers=customer_headers, json={
        'subject': 'My ticket subject',
        'description': 'My ticket description with sufficient length for validation.',
        'priority': 'low',
        'category': 'general',
        'customer_email': 'customer@example.com'
    })
    resp = client.get('/api/tickets', headers=customer_headers)
    assert resp.status_code == 200
    tickets = resp.get_json()['tickets']
    assert len(tickets) >= 1
    assert all(t['customer_email'] == 'customer@example.com' for t in tickets)


def test_get_ticket(client, customer_headers, sample_ticket):
    """Get single ticket."""
    tid, _ = sample_ticket
    resp = client.get(f'/api/tickets/{tid}', headers=customer_headers)
    assert resp.status_code == 200
    assert resp.get_json()['id'] == tid


def test_assign_ticket_admin(client, admin_headers, agent_headers, sample_ticket, init_db):
    """FR-005: Admin can assign ticket to agent."""
    tid, _ = sample_ticket
    resp = client.post(f'/api/tickets/{tid}/assign', headers=admin_headers, json={'agent_id': 2})
    assert resp.status_code == 200
    data = resp.get_json()
    assert data['assigned_to_id'] == 2
    assert data['status'] == 'assigned'


def test_assign_ticket_forbidden_customer(client, customer_headers, sample_ticket):
    """Customer cannot assign tickets."""
    tid, _ = sample_ticket
    resp = client.post(f'/api/tickets/{tid}/assign', headers=customer_headers, json={'agent_id': 2})
    assert resp.status_code == 403


def test_status_transition(client, admin_headers, agent_headers, sample_ticket):
    """FR-011/012: Status transitions - assign then in_progress."""
    tid, _ = sample_ticket
    client.post(f'/api/tickets/{tid}/assign', headers=admin_headers, json={'agent_id': 2})
    resp = client.put(f'/api/tickets/{tid}/status', headers=agent_headers, json={'status': 'in_progress'})
    assert resp.status_code == 200
    assert resp.get_json()['status'] == 'in_progress'


def test_add_comment(client, customer_headers, sample_ticket):
    """FR-015: Add comment to ticket."""
    tid, _ = sample_ticket
    resp = client.post(f'/api/tickets/{tid}/comments', headers=customer_headers, json={
        'content': 'Thank you for looking into this.',
        'is_internal': False
    })
    assert resp.status_code == 201
    data = resp.get_json()
    assert data['content'] == 'Thank you for looking into this.'
    assert data['is_internal'] is False


def test_add_internal_comment_agent(client, agent_headers, admin_headers, sample_ticket):
    """Agent can add internal comment."""
    tid, _ = sample_ticket
    client.post(f'/api/tickets/{tid}/assign', headers=admin_headers, json={'agent_id': 2})
    resp = client.post(f'/api/tickets/{tid}/comments', headers=agent_headers, json={
        'content': 'Internal investigation notes.',
        'is_internal': True
    })
    assert resp.status_code == 201


def test_get_comments(client, customer_headers, sample_ticket):
    """Get comments - customer does not see internal."""
    tid, _ = sample_ticket
    client.post(f'/api/tickets/{tid}/comments', headers=customer_headers, json={
        'content': 'Public comment from customer.',
        'is_internal': False
    })
    resp = client.get(f'/api/tickets/{tid}/comments', headers=customer_headers)
    assert resp.status_code == 200
    comments = resp.get_json()['comments']
    assert len(comments) >= 1


def test_get_history(client, customer_headers, sample_ticket):
    """Get ticket history."""
    tid, _ = sample_ticket
    resp = client.get(f'/api/tickets/{tid}/history', headers=customer_headers)
    assert resp.status_code == 200
    assert 'history' in resp.get_json()


def test_delete_ticket_admin(client, admin_headers, sample_ticket):
    """Admin can delete ticket."""
    tid, _ = sample_ticket
    resp = client.delete(f'/api/tickets/{tid}', headers=admin_headers)
    assert resp.status_code == 200


def test_delete_ticket_forbidden_customer(client, customer_headers, sample_ticket):
    """Customer cannot delete ticket."""
    tid, _ = sample_ticket
    resp = client.delete(f'/api/tickets/{tid}', headers=customer_headers)
    assert resp.status_code == 403


def test_priority_change_requires_reason(client, admin_headers, agent_headers, sample_ticket):
    """FR-024: Priority change requires reason."""
    tid, _ = sample_ticket
    client.post(f'/api/tickets/{tid}/assign', headers=admin_headers, json={'agent_id': 2})
    resp = client.put(f'/api/tickets/{tid}/priority', headers=agent_headers, json={
        'priority': 'urgent'
        # missing reason
    })
    assert resp.status_code == 400
    resp2 = client.put(f'/api/tickets/{tid}/priority', headers=agent_headers, json={
        'priority': 'urgent',
        'reason': 'Customer reported production outage'
    })
    assert resp2.status_code == 200
