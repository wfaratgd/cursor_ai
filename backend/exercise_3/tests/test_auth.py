"""Auth API tests."""
import pytest


def test_register_success(client, init_db):
    """Register new customer."""
    resp = client.post('/api/auth/register', json={
        'name': 'New User',
        'email': 'new@example.com',
        'password': 'password123',
        'role': 'customer'
    })
    assert resp.status_code == 201
    data = resp.get_json()
    assert 'access_token' in data
    assert data['user']['email'] == 'new@example.com'
    assert data['user']['role'] == 'customer'


def test_register_duplicate_email(client, init_db):
    """Register with existing email fails."""
    client.post('/api/auth/register', json={
        'name': 'User1',
        'email': 'dup@example.com',
        'password': 'pass123',
        'role': 'customer'
    })
    resp = client.post('/api/auth/register', json={
        'name': 'User2',
        'email': 'dup@example.com',
        'password': 'pass456',
        'role': 'customer'
    })
    assert resp.status_code == 409


def test_register_validation(client, init_db):
    """Register with invalid data fails."""
    resp = client.post('/api/auth/register', json={
        'name': 'A',
        'email': 'invalid-email',
        'password': 'short'
    })
    assert resp.status_code == 400


def test_login_success(client, init_db):
    """Login returns token."""
    client.post('/api/auth/register', json={
        'name': 'Login User',
        'email': 'login@example.com',
        'password': 'secret123',
        'role': 'customer'
    })
    resp = client.post('/api/auth/login', json={
        'email': 'login@example.com',
        'password': 'secret123'
    })
    assert resp.status_code == 200
    assert 'access_token' in resp.get_json()


def test_login_invalid(client, init_db):
    """Login with wrong password fails."""
    client.post('/api/auth/register', json={
        'name': 'User',
        'email': 'user@example.com',
        'password': 'correct',
        'role': 'customer'
    })
    resp = client.post('/api/auth/login', json={
        'email': 'user@example.com',
        'password': 'wrong'
    })
    assert resp.status_code == 401


def test_me_requires_auth(client, init_db):
    """GET /me without token fails."""
    resp = client.get('/api/auth/me')
    assert resp.status_code == 401


def test_me_success(client, customer_headers):
    """GET /me with valid token."""
    resp = client.get('/api/auth/me', headers=customer_headers)
    assert resp.status_code == 200
    assert resp.get_json()['email'] == 'customer@example.com'
