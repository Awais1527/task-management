# Task Management REST API

A simple task management API built with Node.js, Express.js, and PostgreSQL.

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** PostgreSQL
- **Auth:** JWT (Bearer token)

## Prerequisites

- Node.js 18+
- PostgreSQL 14+ (running locally)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy the example env file and update your credentials:

```bash
copy .env.example .env
```

Edit `.env` and set:
- `DB_PASSWORD` — your PostgreSQL password
- `JWT_SECRET` — a long random string used to sign tokens

### 3. Run migrations and seed data

```bash
npm run db:setup
```

Or run them separately:

```bash
npm run db:migrate
npm run db:seed
```

Seed users (password for both):

- `alice@example.com` / `password123`
- `bob@example.com` / `password123`

### 4. Start the server

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

The API runs at `http://localhost:3000`.

## Authentication

Project and task routes require a JWT.

1. Create a user (or use a seed user):

```bash
POST /api/users
{ "name": "Jane", "email": "jane@example.com", "password": "secret123" }
```

2. Log in:

```bash
POST /api/auth/login
{ "email": "jane@example.com", "password": "secret123" }
```

3. Send the token on protected requests:

```
Authorization: Bearer <token>
```

## API Endpoints

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/login` | No | Login and receive JWT |

### Users

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/users` | No | Create a user |
| GET | `/api/users/:id` | No | Get user by ID |

### Projects

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/projects` | Yes | Create a project |
| GET | `/api/projects/:id` | Yes | Get project with owner details |
| GET | `/api/projects/:id/summary` | Yes | Get project with task counts by status |

### Tasks

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/tasks` | Yes | Create a task |
| PATCH | `/api/tasks/:id/status` | Yes | Update task status |
| GET | `/api/tasks?project_id=&status=&assigned_to=` | Yes | Filter tasks (all filters optional) |
| GET | `/api/tasks/overdue` | Yes | Get overdue tasks with assignee and project name |

## Assumptions

- PostgreSQL is installed and running on the default port (5432).
- The `postgres` superuser is used for local development.
- Task status values: `todo`, `in_progress`, `done`.
- Task priority values: `low`, `medium`, `high`.
- Overdue tasks are those with a `due_date` before today and status not equal to `done`.
- Deleting a user cascades to their owned projects; deleting a project cascades to its tasks.
- Assignee on a task is optional (`assigned_to` can be null).
- JWT protects all project and task routes; user create/get and login remain public.
- Users store a `password_hash` (bcrypt); passwords are never returned by the API.

## Project Structure

```
src/
├── config/       # Database connection
├── controllers/  # Request handlers
├── db/           # Migrations and seed scripts
├── middleware/   # Auth + error handling
├── routes/       # Express routes
├── services/     # Business logic and queries
└── index.js      # App entry point
```
