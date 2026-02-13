"""Tests for error handling."""
import pytest


def test_404_post(client, init_db):
    """Test 404 for non-existent post."""
    resp = client.get('/api/posts/99999')
    assert resp.status_code == 404


def test_404_post_update(client, auth_headers, init_db):
    """Test 404 when updating non-existent post."""
    resp = client.put('/api/posts/99999', headers=auth_headers, json={
        'title': 'Updated'
    })
    assert resp.status_code == 404


def test_invalid_json(client, auth_headers, init_db):
    """Test handling invalid JSON in request body."""
    resp = client.post(
        '/api/auth/register',
        data='not json',
        headers={'Content-Type': 'application/json'}
    )
    assert resp.status_code in [400, 422, 500]


def test_create_post_invalid_category(client, auth_headers, init_db):
    """Test creating post with non-existent category."""
    resp = client.post('/api/posts', headers=auth_headers, json={
        'title': 'Post',
        'content': 'Content',
        'category_id': 99999
    })
    assert resp.status_code == 404
