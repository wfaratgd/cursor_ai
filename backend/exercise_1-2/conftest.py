"""Pytest configuration and fixtures."""
import pytest

from app import create_app, db
from app.models.user import User
from app.models.category import Category
from app.models.post import Post
from app.models.comment import Comment


@pytest.fixture
def app():
    """Create application for testing."""
    app = create_app('testing')
    return app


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
    """Initialize database and seed categories."""
    with app.app_context():
        db.create_all()
        if Category.query.count() == 0:
            for name in ['Technology', 'Lifestyle', 'Travel']:
                db.session.add(Category(name=name))
            db.session.commit()
        yield db
        db.session.remove()
        db.drop_all()


@pytest.fixture
def auth_headers(client, init_db):
    """Create a user and return auth headers."""
    client.post('/api/auth/register', json={
        'username': 'testuser',
        'email': 'test@example.com',
        'password': 'password123'
    })
    resp = client.post('/api/auth/login', json={
        'email': 'test@example.com',
        'password': 'password123'
    })
    token = resp.get_json()['access_token']
    return {'Authorization': f'Bearer {token}'}


@pytest.fixture
def sample_post(client, auth_headers, init_db):
    """Create a sample post and return its id."""
    resp = client.post('/api/posts', headers=auth_headers, json={
        'title': 'Test Post',
        'content': 'This is test content for the post.',
        'category_id': 1
    })
    return resp.get_json()['id']


@pytest.fixture
def second_user(client, init_db):
    """Create second user and return auth headers."""
    client.post('/api/auth/register', json={
        'username': 'otheruser',
        'email': 'other@example.com',
        'password': 'password456'
    })
    resp = client.post('/api/auth/login', json={
        'email': 'other@example.com',
        'password': 'password456'
    })
    token = resp.get_json()['access_token']
    return {'Authorization': f'Bearer {token}'}
