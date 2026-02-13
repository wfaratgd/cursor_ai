"""Redis cache utilities."""
import json

import redis
from flask import current_app


def get_redis():
    """Get Redis connection. Returns None if Redis is disabled or unavailable."""
    if not current_app.config.get('REDIS_URL'):
        return None
    try:
        return redis.from_url(
            current_app.config['REDIS_URL'],
            decode_responses=True,
            socket_connect_timeout=2
        )
    except (redis.RedisError, Exception):
        return None


def cache_key(prefix, *parts):
    """Build cache key from parts."""
    return ':'.join([str(p) for p in [prefix, *parts]])


def cache_get(key):
    """Get value from cache. Returns None if not found, Redis disabled, or error."""
    try:
        r = get_redis()
        if not r:
            return None
        data = r.get(key)
        return json.loads(data) if data else None
    except (redis.RedisError, json.JSONDecodeError, Exception):
        return None


def cache_set(key, value, ttl=300):
    """Set value in cache. ttl in seconds (default 5 min)."""
    r = get_redis()
    if not r:
        return False
    try:
        r.setex(key, ttl, json.dumps(value, default=str))
        return True
    except (redis.RedisError, TypeError):
        return False


def cache_delete(key):
    """Delete single key from cache."""
    r = get_redis()
    if not r:
        return False
    try:
        r.delete(key)
        return True
    except redis.RedisError:
        return False


def cache_delete_pattern(pattern):
    """Delete all keys matching pattern. Use sparingly."""
    r = get_redis()
    if not r:
        return False
    try:
        keys = r.keys(pattern)
        if keys:
            r.delete(*keys)
        return True
    except redis.RedisError:
        return False


def invalidate_post_list_cache():
    """Invalidate all post listing cache entries."""
    cache_delete_pattern('posts:list:*')


def invalidate_post_cache(post_id):
    """Invalidate single post cache."""
    cache_delete(f'post:{post_id}')


def invalidate_search_cache():
    """Invalidate all search result caches."""
    cache_delete_pattern('search:*')


def invalidate_post_related_caches(post_id=None):
    """Invalidate all caches affected by post create/update/delete."""
    invalidate_post_list_cache()
    invalidate_search_cache()
    if post_id:
        invalidate_post_cache(post_id)


# Cache TTLs (seconds)
POST_LIST_TTL = 300   # 5 min
POST_DETAIL_TTL = 300  # 5 min
SEARCH_TTL = 180       # 3 min (search can change more frequently)
