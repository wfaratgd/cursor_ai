"""Tests for comment endpoints."""
import pytest


def test_create_comment_success(client, auth_headers, sample_post, init_db):
    """Test creating a comment."""
    resp = client.post(
        f'/api/posts/{sample_post}/comments',
        headers=auth_headers,
        json={'content': 'Great post!'}
    )
    assert resp.status_code == 201
    data = resp.get_json()
    assert data['content'] == 'Great post!'
    assert data['post_id'] == sample_post
    assert 'author' in data


def test_create_comment_unauthorized(client, sample_post, init_db):
    """Test creating comment without auth."""
    resp = client.post(
        f'/api/posts/{sample_post}/comments',
        json={'content': 'Comment'}
    )
    assert resp.status_code == 401


def test_list_comments(client, auth_headers, sample_post, init_db):
    """Test listing comments for a post."""
    client.post(
        f'/api/posts/{sample_post}/comments',
        headers=auth_headers,
        json={'content': 'First comment'}
    )
    client.post(
        f'/api/posts/{sample_post}/comments',
        headers=auth_headers,
        json={'content': 'Second comment'}
    )
    resp = client.get(f'/api/posts/{sample_post}/comments')
    assert resp.status_code == 200
    data = resp.get_json()
    assert len(data['comments']) == 2


def test_delete_comment_success(client, auth_headers, sample_post, init_db):
    """Test deleting own comment."""
    create_resp = client.post(
        f'/api/posts/{sample_post}/comments',
        headers=auth_headers,
        json={'content': 'To be deleted'}
    )
    comment_id = create_resp.get_json()['id']
    resp = client.delete(
        f'/api/posts/{sample_post}/comments/{comment_id}',
        headers=auth_headers
    )
    assert resp.status_code == 200


def test_delete_comment_forbidden(client, auth_headers, second_user, sample_post, init_db):
    """Test deleting another user's comment."""
    create_resp = client.post(
        f'/api/posts/{sample_post}/comments',
        headers=auth_headers,
        json={'content': 'My comment'}
    )
    comment_id = create_resp.get_json()['id']
    resp = client.delete(
        f'/api/posts/{sample_post}/comments/{comment_id}',
        headers=second_user
    )
    assert resp.status_code == 403
