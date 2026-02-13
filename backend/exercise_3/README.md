# Customer Support Ticket System — Exercise 3

Complete Flask REST API implementing core ticket management (FR-001–FR-015), SLA (FR-020, FR-021), RBAC (FR-032, FR-033), and notifications (FR-035).

## Expected Deliverables

| Deliverable | Status |
|-------------|--------|
| Complete Flask API with all models | ✅ |
| Comprehensive validation | ✅ |
| Custom error handling (PRD Section 8) | ✅ |
| 20+ pytest test cases | ✅ (35+) |
| Swagger documentation | ✅ `/apidocs` |
| README with setup instructions | ✅ |

---

## Features

### Core Ticket Management (FR-001–FR-015)
- Create tickets (subject, description, priority, category, email)
- Auto-generated ticket numbers: `TICK-YYYYMMDD-XXXX`
- Status workflow with enforced transitions
- Assignment (manual + auto-assign by workload/expertise)
- Comments (public and internal)
- History tracking

### SLA (FR-020, FR-021)
- **Urgent**: 2h response, 24h resolution
- **High**: 4h response, 48h resolution
- **Medium**: 8h response, 5 days resolution
- **Low**: 24h response, 10 days resolution
- `sla_approaching` and `sla_missed` flags in ticket responses
- `GET /api/tickets/sla-alerts` for agents/admins

### RBAC (FR-032, FR-033)
| Role | Create | View | Update status | Assign | Delete |
|------|--------|------|---------------|--------|--------|
| Customer | Own | Own tickets | ❌ | ❌ | ❌ |
| Agent | Yes | Assigned + unassigned | ✅ | ❌ | ❌ |
| Admin | Yes | All | ✅ | ✅ | ✅ |

### Email Notifications (FR-035)
Mock notifications (logged) for:
- Ticket created → customer
- Ticket assigned → agent
- Status changed → customer + agent
- New comment → relevant parties
- SLA approaching → agent + admin
- SLA missed → agent + admin

---

## Validation Rules

- **Subject**: 5–200 chars, alphanumeric + punctuation
- **Description**: 20–5000 chars
- **Email**: Valid format
- **Priority**: low, medium, high, urgent
- **Category**: technical, billing, general, feature request
- **Attachments**: .pdf, .jpg, .png, .doc, .docx (max 5MB, 3 files)

---

## Security

- bcrypt password hashing (cost 12)
- JWT auth (24h expiry)
- Rate limiting: 100 req/min per user
- PRD error format (status, message, code, errors)

---

## Setup

```bash
cd backend/exercise_3
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## Run

```bash
python run.py
```

- **API**: http://localhost:5001  
- **Swagger**: http://localhost:5001/apidocs

## Tests

```bash
pytest tests/ -v --cov=app --cov-report=term-missing
```

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | No | Register |
| POST | `/api/auth/login` | No | Login |
| GET | `/api/auth/me` | Yes | Current user |
| POST | `/api/auth/logout` | Yes | Logout |
| GET | `/api/tickets` | Yes | List tickets (RBAC filtered) |
| POST | `/api/tickets` | Yes | Create ticket |
| GET | `/api/tickets/sla-alerts` | Agent+ | SLA approaching/missed |
| GET | `/api/tickets/:id` | Yes | Get ticket + SLA |
| PUT | `/api/tickets/:id` | Yes | Update ticket |
| DELETE | `/api/tickets/:id` | Admin | Delete ticket |
| PUT | `/api/tickets/:id/status` | Agent+ | Update status |
| PUT | `/api/tickets/:id/priority` | Agent+ | Update priority |
| POST | `/api/tickets/:id/assign` | Admin | Assign ticket |
| GET/POST | `/api/tickets/:id/comments` | Yes | Comments |
| GET | `/api/tickets/:id/history` | Yes | History |
| GET | `/api/users` | Admin | List users |
| GET | `/api/agents` | Agent+ | List agents |
| GET | `/api/agents/:id/tickets` | Agent+ | Agent's tickets |
| PUT | `/api/agents/:id/availability` | Agent+ | Update availability |

---

## Default Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@support.com | admin123 |
| Agent | agent@support.com | agent123 |
