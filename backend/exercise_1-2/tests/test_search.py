"""Tests for search endpoint."""
import pytest


def test_search_missing_query(client, init_db):
    """Test search without query parameter."""
    resp = client.get('/api/search')
    assert resp.status_code == 400
    assert 'q' in resp.get_json().get('message', '').lower() or 'query' in resp.get_json().get('error', '').lower()


def test_search_empty_query(client, init_db):
    """Test search with empty query."""
    resp = client.get('/api/search?q=')
    assert resp.status_code == 400


def test_search_success(client, auth_headers, init_db):
    """Test successful search."""
    client.post('/api/posts', headers=auth_headers, json={
        'title': 'Python programming guide',
        'content': 'Learn Python basics'
    })
    resp = client.get('/api/search?q=python')
    assert resp.status_code == 200
    data = resp.get_json()
    assert 'posts' in data
    assert data['keyword'] == 'python'
    assert len(data['posts']) >= 1
