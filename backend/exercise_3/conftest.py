"""Pytest configuration and fixtures."""
import pytest

from app import create_app, db
from app.models.user import User


@pytest.fixture
def app():
    """Create application for testing."""
    return create_app('testing')


@pytest.fixture
def client(app):
    """Create test client."""
    return app.test_client()


@pytest.fixture
def app_context(app):
    """Application context."""
    with app.app_context():
        yield


@pytest.fixture
def init_db(app):
    """Initialize database and create test users (admin id=1, agent id=2)."""
    with app.app_context():
        db.create_all()
        if User.query.filter_by(email='admin@support.com').first() is None:
            admin = User(name='Admin', email='admin@support.com', role='admin')
            admin.set_password('admin123')
            db.session.add(admin)
        if User.query.filter_by(email='agent@support.com').first() is None:
            agent = User(name='Agent', email='agent@support.com', role='agent')
            agent.set_password('agent123')
            agent.expertise_areas = ['technical']
            db.session.add(agent)
        db.session.commit()
        yield db
        db.session.remove()
        db.drop_all()


@pytest.fixture
def customer_headers(client, init_db):
    """Create customer user and return auth headers."""
    client.post('/api/auth/register', json={
        'name': 'Test Customer',
        'email': 'customer@example.com',
        'password': 'password123',
        'role': 'customer'
    })
    resp = client.post('/api/auth/login', json={
        'email': 'customer@example.com',
        'password': 'password123'
    })
    token = resp.get_json()['access_token']
    return {'Authorization': f'Bearer {token}'}


@pytest.fixture
def admin_headers(client, init_db):
    """Admin auth headers."""
    resp = client.post('/api/auth/login', json={
        'email': 'admin@support.com',
        'password': 'admin123'
    })
    token = resp.get_json()['access_token']
    return {'Authorization': f'Bearer {token}'}


@pytest.fixture
def agent_headers(client, init_db):
    """Agent auth headers."""
    resp = client.post('/api/auth/login', json={
        'email': 'agent@support.com',
        'password': 'agent123'
    })
    token = resp.get_json()['access_token']
    return {'Authorization': f'Bearer {token}'}


@pytest.fixture
def sample_ticket(client, customer_headers, init_db):
    """Create a sample ticket and return its id."""
    resp = client.post('/api/tickets', headers=customer_headers, json={
        'subject': 'Cannot login to my account',
        'description': 'I have been unable to login for the past 2 days. Need help.',
        'priority': 'high',
        'category': 'technical',
        'customer_email': 'customer@example.com'
    })
    data = resp.get_json()
    return data.get('id'), data.get('ticket_number')
