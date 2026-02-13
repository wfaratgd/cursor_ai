"""Tests for authentication endpoints."""
import pytest


def test_register_success(client, init_db):
    """Test successful user registration."""
    resp = client.post('/api/auth/register', json={
        'username': 'newuser',
        'email': 'new@example.com',
        'password': 'secret123'
    })
    assert resp.status_code == 201
    data = resp.get_json()
    assert 'access_token' in data
    assert data['user']['username'] == 'newuser'
    assert data['user']['email'] == 'new@example.com'
    assert 'password' not in str(data)


def test_register_validation_error(client, init_db):
    """Test registration with invalid data."""
    resp = client.post('/api/auth/register', json={
        'username': 'ab',  # too short
        'email': 'invalid-email',
        'password': '123'  # too short
    })
    assert resp.status_code == 422
    data = resp.get_json()
    assert 'message' in data


def test_register_duplicate_email(client, init_db):
    """Test registration with existing email."""
    client.post('/api/auth/register', json={
        'username': 'user1',
        'email': 'dup@example.com',
        'password': 'password123'
    })
    resp = client.post('/api/auth/register', json={
        'username': 'user2',
        'email': 'dup@example.com',
        'password': 'password123'
    })
    assert resp.status_code == 422
    assert 'already registered' in resp.get_json().get('error', '').lower()


def test_register_duplicate_username(client, init_db):
    """Test registration with existing username."""
    client.post('/api/auth/register', json={
        'username': 'sameuser',
        'email': 'first@example.com',
        'password': 'password123'
    })
    resp = client.post('/api/auth/register', json={
        'username': 'sameuser',
        'email': 'second@example.com',
        'password': 'password123'
    })
    assert resp.status_code == 422
    assert 'username' in resp.get_json().get('error', '').lower()


def test_login_success(client, init_db):
    """Test successful login."""
    client.post('/api/auth/register', json={
        'username': 'loginuser',
        'email': 'login@example.com',
        'password': 'mypassword'
    })
    resp = client.post('/api/auth/login', json={
        'email': 'login@example.com',
        'password': 'mypassword'
    })
    assert resp.status_code == 200
    data = resp.get_json()
    assert 'access_token' in data
    assert data['user']['email'] == 'login@example.com'


def test_login_invalid_credentials(client, init_db):
    """Test login with wrong password."""
    client.post('/api/auth/register', json={
        'username': 'loginuser',
        'email': 'login@example.com',
        'password': 'mypassword'
    })
    resp = client.post('/api/auth/login', json={
        'email': 'login@example.com',
        'password': 'wrongpassword'
    })
    assert resp.status_code == 401
    assert 'invalid' in resp.get_json().get('error', '').lower()


def test_login_nonexistent_user(client, init_db):
    """Test login with non-existent email."""
    resp = client.post('/api/auth/login', json={
        'email': 'nobody@example.com',
        'password': 'anypassword'
    })
    assert resp.status_code == 401
