"""Tests for cache module (runs without Redis)."""
import pytest


def test_cache_miss_returns_db_data(client, auth_headers, sample_post, init_db):
    """Test that when cache is disabled/miss, data comes from DB."""
    # First request - cache miss, hits DB
    resp1 = client.get(f'/api/posts/{sample_post}')
    assert resp1.status_code == 200
    data1 = resp1.get_json()

    # Second request - with Redis disabled, still hits DB
    resp2 = client.get(f'/api/posts/{sample_post}')
    assert resp2.status_code == 200
    data2 = resp2.get_json()

    assert data1['id'] == data2['id']
    assert data1['title'] == data2['title']


def test_list_posts_cache_behavior(client, auth_headers, init_db):
    """Test post list works with cache disabled."""
    client.post('/api/posts', headers=auth_headers, json={
        'title': 'Cached Post',
        'content': 'Content'
    })
    resp = client.get('/api/posts')
    assert resp.status_code == 200
    assert len(resp.get_json()['posts']) >= 1
