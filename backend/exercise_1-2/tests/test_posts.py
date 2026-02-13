"""Tests for post endpoints."""
import pytest


def test_list_posts_empty(client, init_db):
    """Test listing posts when none exist."""
    resp = client.get('/api/posts')
    assert resp.status_code == 200
    data = resp.get_json()
    assert data['posts'] == []
    assert data['total'] == 0
    assert data['page'] == 1


def test_list_posts_paginated(client, auth_headers, init_db):
    """Test paginated post listing."""
    for i in range(25):
        client.post('/api/posts', headers=auth_headers, json={
            'title': f'Post {i}',
            'content': f'Content {i}'
        })
    resp = client.get('/api/posts?page=1&per_page=20')
    assert resp.status_code == 200
    data = resp.get_json()
    assert len(data['posts']) == 20
    assert data['total'] == 25
    assert data['pages'] == 2


def test_create_post_success(client, auth_headers, init_db):
    """Test creating a post."""
    resp = client.post('/api/posts', headers=auth_headers, json={
        'title': 'My New Post',
        'content': 'This is the post content.',
        'category_id': 1
    })
    assert resp.status_code == 201
    data = resp.get_json()
    assert data['title'] == 'My New Post'
    assert data['content'] == 'This is the post content.'
    assert 'id' in data
    assert 'author' in data


def test_create_post_unauthorized(client, init_db):
    """Test creating post without auth."""
    resp = client.post('/api/posts', json={
        'title': 'Post',
        'content': 'Content'
    })
    assert resp.status_code == 401


def test_create_post_validation_error(client, auth_headers, init_db):
    """Test creating post with invalid data."""
    resp = client.post('/api/posts', headers=auth_headers, json={
        'title': '',  # empty
        'content': 'Some content'
    })
    assert resp.status_code == 422


def test_get_post_success(client, auth_headers, sample_post, init_db):
    """Test getting a single post."""
    resp = client.get(f'/api/posts/{sample_post}')
    assert resp.status_code == 200
    data = resp.get_json()
    assert data['id'] == sample_post
    assert data['title'] == 'Test Post'


def test_get_post_not_found(client, init_db):
    """Test getting non-existent post."""
    resp = client.get('/api/posts/99999')
    assert resp.status_code == 404


def test_update_post_success(client, auth_headers, sample_post, init_db):
    """Test updating own post."""
    resp = client.put(f'/api/posts/{sample_post}', headers=auth_headers, json={
        'title': 'Updated Title',
        'content': 'Updated content'
    })
    assert resp.status_code == 200
    data = resp.get_json()
    assert data['title'] == 'Updated Title'
    assert data['content'] == 'Updated content'


def test_update_post_forbidden(client, auth_headers, second_user, sample_post, init_db):
    """Test updating another user's post."""
    resp = client.put(f'/api/posts/{sample_post}', headers=second_user, json={
        'title': 'Hacked'
    })
    assert resp.status_code == 403


def test_delete_post_success(client, auth_headers, sample_post, init_db):
    """Test deleting own post."""
    resp = client.delete(f'/api/posts/{sample_post}', headers=auth_headers)
    assert resp.status_code == 200
    get_resp = client.get(f'/api/posts/{sample_post}')
    assert get_resp.status_code == 404


def test_delete_post_forbidden(client, auth_headers, second_user, sample_post, init_db):
    """Test deleting another user's post."""
    resp = client.delete(f'/api/posts/{sample_post}', headers=second_user)
    assert resp.status_code == 403
