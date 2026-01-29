# Secure Task Management System (NX Monorepo)

A secure Task Management System built in an **Nx monorepo** using **NestJS + TypeORM (SQLite)** for the backend and **Angular** for the frontend. It implements **JWT authentication**, **RBAC**, **2-level organization hierarchy**, and **audit logging**.

---

## Setup Instructions

### Prerequisites
- Node.js (LTS)
- npm
- Git

### 1) Install dependencies
From repo root:
```bash
npm install
```

### 2) Environment setup
Create file:

`api/.env`
```env
JWT_SECRET=super_secret_change_me
JWT_EXPIRES_IN=1h
DB_TYPE=sqlite
DB_NAME=task.db
```

### 3) Run backend (NestJS)
```bash
npx nx serve api
```

API base URL:
- `http://localhost:3000/api`

### 4) Run frontend (Angular)
In another terminal:
```bash
npx nx serve dashboard
```

UI:
- `http://localhost:4200`

--


### Rationale
- One repo for frontend + backend
- Shared libraries for clean modular structure
- Easier to scale and maintain
- Consistent tooling (lint, test, build)

---

## Data Model Explanation

### Entities
**Organization**
- 2-level hierarchy (Root → Child)
- Supports parent → children
- Users belong to one organization
- Tasks belong to one organization

**User**
- `id`, `email`, `password`, `role`, `organization`
- Roles: `OWNER`, `ADMIN`, `VIEWER`

**Task**
- `id`, `title`, `description`, `category`, `status`, `order`
- belongs to an organization
- has an owner (creator)

**AuditLog**
- `id`, `timestamp`, `userId`, `action`, `resource`, `allowed`
- logs access attempts and actions

---

## ERD / Diagram (text)

```
Organization
  - id
  - name
  - parentId (nullable)

Organization (1) ---- (many) User
Organization (1) ---- (many) Task
User (1) ------------ (many) Task
Organization (1) ---- (many) Organization (children)
```

---

## Access Control Implementation (RBAC + Org Scope)

### Roles & Permissions
RBAC logic is implemented in `libs/auth`.

| Role   | Permissions |
|--------|------------|
| OWNER  | task:read, task:create, task:update, task:delete, audit:read |
| ADMIN  | task:read, task:create, task:update, task:delete, audit:read |
| VIEWER | task:read |

### Decorators/Guards
- `RequirePermissions(...)` decorator (from `libs/auth`)
- `PermissionsGuard` (from `libs/auth`)
- `JwtAuthGuard` (API) verifies JWT and populates `req.user`

### Organization hierarchy scoping
- **Viewer**: can only view tasks in their organization
- **Admin/Owner**: can view tasks in their organization + child org (2-level)
- Viewer is blocked from create/update/delete (permission guard + service enforcement)

### Audit Logging
- Logs all access and task actions (allowed/denied)
- `/api/audit-log` visible only to Owner/Admin

---

## JWT Authentication

- `POST /api/auth/login` returns `accessToken`
- All protected endpoints require:
  `Authorization: Bearer <token>`
- JWT payload includes user identity and role fields used by RBAC.

---

## API Docs (Endpoints + Sample Requests)

### Auth

#### POST `/api/auth/login`
Request:
```json
{
  "email": "owner@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "accessToken": "JWT_TOKEN_HERE"
}
```

---

### Tasks

#### GET `/api/tasks`
Returns tasks scoped by role/org.

#### POST `/api/tasks` (Admin/Owner only)
Request:
```json
{
  "title": "Test",
  "description": "First",
  "category": "Work",
  "status": "Todo",
  "order": 0
}
```

#### PUT `/api/tasks/:id` (Admin/Owner only)
Request:
```json
{
  "status": "Done",
  "order": 1
}
```

#### DELETE `/api/tasks/:id` (Admin/Owner only)
Response:
```json
{ "deleted": true }
```

---

### Audit

#### GET `/api/audit-log` (Owner/Admin only)
Response:
```json
[
  {
    "timestamp": "2026-01-14T10:00:00.000Z",
    "userId": "uuid",
    "action": "TASK_CREATE",
    "resource": "task:uuid",
    "allowed": true
  }
]
```

---

## Frontend (Angular)

### Authentication UI
- Login form calls `/api/auth/login`
- JWT stored in `localStorage`
- HTTP interceptor attaches JWT to all requests

### Task Dashboard
- List tasks
- Create/Delete tasks for Admin/Owner
- Viewer can only read
- Inline error messages (no alert popups)

---

## Testing Strategy

### Backend (Jest)
Recommended coverage:
- login returns token
- viewer cannot create/update/delete tasks (403)
- admin can create/update/delete tasks (200/201)
- viewer cannot access `/audit-log` (403)
- owner/admin can access `/audit-log` (200)

Run:
```bash
npx nx test api
```

### Frontend (Jest/Karma)
Recommended coverage:
- login component renders
- tasks list loads (mock HTTP)
- viewer role hides create/delete actions

Run:
```bash
npx nx test dashboard
```

---

## Future Considerations
- Refresh tokens + token rotation
- CSRF protection (if cookies are introduced)
- RBAC caching for large-scale permission checks
- Pagination for tasks and audit logs
- Migration to PostgreSQL for production
- Rate limiting and security hardening

---

