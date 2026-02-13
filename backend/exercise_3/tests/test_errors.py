"""Error handling tests - PRD Section 8 format."""
import pytest


def test_404_format(client, customer_headers):
    """404 returns PRD error format."""
    resp = client.get('/api/tickets/99999', headers=customer_headers)
    assert resp.status_code == 404
    data = resp.get_json()
    assert data.get('status') == 'error'
    assert data.get('code') == 'NOT_FOUND'


def test_401_no_token(client):
    """401 when missing auth."""
    resp = client.get('/api/tickets')
    assert resp.status_code == 401
    data = resp.get_json()
    assert data.get('code') == 'UNAUTHORIZED'


def test_validation_error_format(client, customer_headers, init_db):
    """Validation errors return PRD format with field-level errors."""
    resp = client.post('/api/tickets', headers=customer_headers, json={
        'subject': 'x',
        'description': 'short',
        'category': 'general',
        'customer_email': 'customer@example.com'
    })
    assert resp.status_code == 400
    data = resp.get_json()
    assert data.get('status') == 'error'
    assert data.get('code') == 'VALIDATION_ERROR'
    assert 'errors' in data
