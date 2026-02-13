"""Tests for category endpoints."""
import pytest


def test_list_categories(client, init_db):
    """Test listing categories."""
    resp = client.get('/api/categories')
    assert resp.status_code == 200
    data = resp.get_json()
    assert 'categories' in data
    assert len(data['categories']) >= 3  # Seeded categories
