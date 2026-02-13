# Blogging Platform API — Exercise 1 & 2

Comprehensive Flask REST API for a blogging platform with JWT auth, CRUD, Redis caching, and tests.

---

## Table of Contents

1. [Overview](#overview)
2. [Project Structure](#project-structure)
3. [Task 1: Flask REST API](#task-1-flask-rest-api)
4. [Task 2: Redis Caching & Performance](#task-2-redis-caching--performance)
5. [Test Coverage](#test-coverage)
6. [Database Optimization](#database-optimization)
7. [Setup & Run](#setup--run)

---

## Overview

This project implements:

- **Task 1**: Flask REST API with user auth (JWT), blog post CRUD, comments, categories, and search  
- **Task 2**: Redis caching, cache invalidation, 33+ pytest tests, 90%+ coverage, and DB indexes  

### Tech Stack

| Component        | Technology            |
|-----------------|------------------------|
| Web Framework   | Flask 2.3+             |
| ORM             | SQLAlchemy (Flask-SQLAlchemy) |
| Validation      | Marshmallow            |
| Auth            | Flask-JWT-Extended     |
| Caching         | Redis                  |
| Docs            | Flasgger (Swagger UI)   |

---

## Project Structure

```
exercise_1-2/
├── app/
│   ├── __init__.py          # App factory, blueprints, Swagger
│   ├── cache.py             # Redis cache helpers
│   ├── errors.py            # Error handlers
│   ├── models/              # SQLAlchemy models
│   │   ├── user.py
│   │   ├── post.py
│   │   ├── comment.py
│   │   └── category.py
│   ├── schemas/             # Marshmallow schemas
│   │   ├── user.py
│   │   ├── post.py
│   │   ├── comment.py
│   │   └── category.py
│   └── routes/              # API blueprints
│       ├── auth.py          # Register, login
│       ├── posts.py         # Post CRUD
│       ├── comments.py      # Comments
│       ├── categories.py    # Categories
│       └── search.py        # Search
├── tests/
│   ├── test_auth.py
│   ├── test_posts.py
│   ├── test_comments.py
│   ├── test_categories.py
│   ├── test_search.py
│   ├── test_errors.py
│   └── test_cache.py
├── config.py                # Dev/Prod/Test config
├── conftest.py              # Pytest fixtures
├── run.py                   # Dev server entry
├── wsgi.py                  # Production (gunicorn)
├── pytest.ini
└── requirements.txt
```

---

## Task 1: Flask REST API

### 1.1 User Authentication (JWT)

**Implementation:** `app/routes/auth.py` + `app/models/user.py`

- **Register** (`POST /api/auth/register`): Marshmallow schema validates `username` (3+ chars), `email`, `password` (6+ chars). Passwords hashed with bcrypt. Duplicate email/username return 422.
- **Login** (`POST /api/auth/login`): Checks credentials, returns JWT access token via `create_access_token(identity=user.id)`.
- **Protected routes** use `@jwt_required()` and `get_jwt_identity()` to get the current user.

### 1.2 Post CRUD

**Implementation:** `app/routes/posts.py` + `app/models/post.py`

| Endpoint              | Method | Auth | Description                          |
|-----------------------|--------|------|--------------------------------------|
| `/api/posts`          | GET    | No   | List posts, paginated (20 per page)   |
| `/api/posts`          | POST   | Yes  | Create post                          |
| `/api/posts/<id>`     | GET    | No   | Get single post                      |
| `/api/posts/<id>`     | PUT    | Yes  | Update (author only)                 |
| `/api/posts/<id>`     | DELETE | Yes  | Delete (author only)                 |

- Create/Update use Marshmallow (`PostCreateSchema`, `PostUpdateSchema`) for validation.
- Pagination via `request.args.get('page', 1)` and `paginate()`.

### 1.3 Comment System

**Implementation:** `app/routes/comments.py` + `app/models/comment.py`

| Endpoint                              | Method | Auth | Description        |
|---------------------------------------|--------|------|--------------------|
| `/api/posts/<id>/comments`            | POST   | Yes  | Add comment        |
| `/api/posts/<id>/comments`             | GET    | No   | List comments      |
| `/api/posts/<id>/comments/<comment_id>`| DELETE | Yes  | Delete (author only) |

- `Comment` model has `post_id`, `author_id`, `content`.
- Cascade delete: deleting a post removes its comments.

### 1.4 Category Management

**Implementation:** `app/routes/categories.py` + `app/models/category.py`

- `GET /api/categories` returns categories (seeded on startup: Technology, Lifestyle, Travel, Food, Sports).
- Posts can optionally belong to a category via `category_id`.

### 1.5 Search

**Implementation:** `app/routes/search.py`

- `GET /api/search?q=keyword` searches `Post.title` and `Post.content` with `ILIKE %keyword%`.
- Paginated like post listing.
- Returns 400 if `q` is missing or empty.

### 1.6 Validation & Error Handling

**Implementation:** `app/errors.py` + Marshmallow schemas

- 400, 401, 403, 404, 422, 500 handlers.
- Marshmallow `ValidationError` → 422 with field-level messages.
- `IntegrityError` → 422 with a generic message.

### 1.7 Swagger Documentation

**Implementation:** `app/__init__.py` (Flasgger)

- Swagger UI at `/apidocs`.
- Bearer token auth for protected endpoints.
- `security: []` for public routes.

---

## Task 2: Redis Caching & Performance

### 2.1 Redis Configuration

**Implementation:** `config.py` + `app/cache.py`

- `REDIS_URL` in config (default `redis://localhost:6379/0`).
- If `REDIS_URL` is unset or Redis is unavailable, caching is skipped and the app still works.

### 2.2 Cached Endpoints

**Implementation:** `app/routes/posts.py` + `app/routes/search.py`

| Endpoint         | Cache Key Pattern     | TTL  |
|------------------|------------------------|------|
| Post list        | `posts:list:{page}:{per_page}` | 5 min |
| Single post      | `post:{id}`            | 5 min |
| Search           | `search:{keyword}:{page}:{per_page}` | 3 min |

Flow:

1. Compute cache key.
2. Call `cache_get(key)`. On hit, return cached JSON.
3. On miss: query DB, serialize, `cache_set(key, data, ttl)`.

### 2.3 Cache Invalidation

**Implementation:** `app/cache.py` + `app/routes/posts.py`

- `invalidate_post_related_caches(post_id=None)` invalidates:
  - All post list pages: `posts:list:*`
  - All search results: `search:*`
  - Single post: `post:{id}` (when `post_id` is set)
- Called on:
  - **Create post** → list and search.
  - **Update post** → list, search, and that post.
  - **Delete post** → list, search, and that post.

### 2.4 Production Concurrency

**Implementation:** `wsgi.py` + gunicorn

- `gunicorn -w 4 -b 0.0.0.0:5000 wsgi:app` runs 4 workers for more concurrent requests.

---

## Test Coverage

### Test Layout

**Fixtures:** `conftest.py`

- `app`: Flask app with `testing` config (in-memory SQLite, Redis disabled).
- `client`: Test client.
- `init_db`: Creates tables and seeds categories.
- `auth_headers`: Registers, logs in, returns JWT headers.
- `sample_post`: Creates a post and returns its ID.
- `second_user`: Creates another user for authorization tests.

### Test Breakdown (33 tests)

| File               | Tests | Coverage |
|--------------------|-------|----------|
| `test_auth.py`     | 7     | Register (success, duplicate email/username, validation), login (success, invalid, nonexistent) |
| `test_posts.py`    | 12    | List empty/paginated, create, get, update, delete (success/unauthorized/forbidden) |
| `test_comments.py` | 5     | Create, list, delete (success/unauthorized/forbidden) |
| `test_categories.py` | 1   | List categories |
| `test_search.py`   | 3     | Missing/empty query, successful search |
| `test_errors.py`   | 4     | 404, invalid JSON, invalid category |
| `test_cache.py`    | 2     | Cache disabled/miss → data from DB |

**Target:** 85%+ coverage (achieved ~90%).

---

## Database Optimization

**Implementation:** `app/models/post.py` + `app/models/comment.py`

### Indexes

| Table    | Index                          | Purpose                          |
|----------|---------------------------------|----------------------------------|
| `posts`  | `author_id`                     | Filter by author                 |
| `posts`  | `category_id`                   | Filter by category               |
| `posts`  | `created_at`                    | Order by date                    |
| `posts`  | `(author_id, created_at)`      | Author + ordering                |
| `posts`  | `(category_id, created_at)`    | Category + ordering              |
| `comments` | `post_id`                     | Filter by post                   |
| `comments` | `author_id`                   | Filter by author                 |
| `comments` | `(post_id, created_at)`      | List comments for a post in order |

These speed up:

- Post listing (`ORDER BY created_at DESC`).
- Search (ILIKE on title/content).
- Comment listing per post.
- Filters by author/category.

---

## Setup & Run

### 1. Virtual Environment

```bash
cd exercise_1-2
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
```

### 2. Dependencies

```bash
pip install -r requirements.txt
```

### 3. Redis (Optional)

```bash
# macOS
brew services start redis

# Docker
docker run -d -p 6379:6379 redis:alpine
```

If Redis is not available, the app runs without caching.

### 4. Run

```bash
# Development
python run.py

# Production (4 workers)
gunicorn -w 4 -b 0.0.0.0:5000 wsgi:app
```

API: `http://localhost:5000`  
Swagger: `http://localhost:5000/apidocs`

### 5. Tests

```bash
pytest tests/ -v --cov=app --cov-report=term-missing --cov-fail-under=85
```

---

## API Endpoints Summary

| Method | Endpoint                          | Auth | Description                    |
|--------|-----------------------------------|------|--------------------------------|
| POST   | `/api/auth/register`              | No   | Register user                  |
| POST   | `/api/auth/login`                 | No   | Login, get token               |
| GET    | `/api/posts`                      | No   | List posts (paginated)         |
| POST   | `/api/posts`                      | Yes  | Create post                    |
| GET    | `/api/posts/<id>`                 | No   | Get post                       |
| PUT    | `/api/posts/<id>`                 | Yes  | Update post                    |
| DELETE | `/api/posts/<id>`                 | Yes  | Delete post                    |
| POST   | `/api/posts/<id>/comments`        | Yes  | Add comment                    |
| GET    | `/api/posts/<id>/comments`        | No   | List comments                  |
| DELETE | `/api/posts/<id>/comments/<cid>`   | Yes  | Delete comment                 |
| GET    | `/api/categories`                 | No   | List categories                |
| GET    | `/api/search?q=keyword`           | No   | Search posts                   |

---

## Environment Variables

| Variable      | Default                     | Description                    |
|---------------|-----------------------------|--------------------------------|
| `FLASK_ENV`   | `development`               | Environment                    |
| `SECRET_KEY`  | (dev default)               | JWT signing key                |
| `DATABASE_URI`| `sqlite:///blog.db`         | Database URL                   |
| `REDIS_URL`   | `redis://localhost:6379/0`  | Redis URL (omit to disable)    |
