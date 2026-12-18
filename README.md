# RelayDesk — Employee Service Desk

RelayDesk is an internal workplace support portal for managing IT, HR and Facilities requests. It gives employees a clear view of their requests, gives support agents a department-specific work queue, and gives administrators visibility into service health and team workload.

## What it does

### Employee workspace
- Register and wait for administrator approval.
- Submit categorized support requests with priority and a clear description.
- Track request status, assignee and a live SLA countdown.
- Search and filter personal requests.
- Comment on a request, confirm a resolution, or reopen an issue.

### Agent workspace
- Work from a queue restricted to the agent's department.
- Search and filter requests by priority.
- Claim requests with database row locking to prevent duplicate claims.
- Move assigned requests through work and resolution.
- View the request conversation and audit history.

### Administrator workspace
- Review pending employee registrations.
- View all requests across departments.
- Monitor request lifecycle counts, breached SLAs and agent workload.
- Export filtered request results to CSV for reporting.
- Reassign requests within the correct department.

## Engineering highlights

- Role-based access control for employees, agents and administrators.
- Department-level authorization enforced by the API, not just the frontend.
- PostgreSQL transactions for request creation, claiming, status changes and reassignment.
- Race-safe request claiming using `SELECT ... FOR UPDATE`.
- Configurable SLA policies with a fixed deadline stored on each request.
- Audit events for request creation, claiming, reassignment, status changes and comments.
- Password hashing with bcrypt and signed JWT authentication.
- Separate frontend and backend applications, Docker support and automated API tests.

## Technology

| Layer | Stack |
| --- | --- |
| Frontend | React 19, Vite, React Router, CSS Modules, Lucide |
| Backend | Node.js, Express 5 |
| Database | PostgreSQL 16 |
| Authentication | JWT, bcryptjs |
| Deployment | Docker, Docker Compose, Nginx |

## Run locally with Docker

1. Install Docker Desktop or Docker Engine with the Compose plugin.
2. Create the backend environment file:

   ```bash
   cp backend/.env.example backend/.env
   ```

3. Set a unique `JWT_SECRET` in `backend/.env`. For the Docker Compose setup, the API's database URL is supplied internally by Compose.
4. Start the stack:

   ```bash
   docker compose up --build
   ```

5. Open the application and API health check:

   - Frontend: http://localhost:5174
   - API health: http://localhost:3100/health

The Compose setup publishes PostgreSQL on port `5434`, the API on `3100`, and the frontend on `5174`.

## Run services without Docker

Create `backend/.env` from `backend/.env.example`, then configure `DATABASE_URL`, `JWT_SECRET`, and any deployment-specific settings.

Backend:

```bash
cd backend
npm ci
npm run migrate
npm run dev
```

Frontend (in another terminal):

```bash
cd frontend
npm ci
VITE_API_URL=http://localhost:3000 npm run dev
```

## Demo accounts for local development

The demo seed script is intentionally disabled when `NODE_ENV=production`. Set a unique local-only password before running it. For local Vite development only, copy `frontend/.env.example` to `frontend/.env.local`, set `VITE_ENABLE_DEMO_AUTH=true`, and set `VITE_DEMO_PASSWORD` to the same local-only password used for `DEMO_SEED_PASSWORD` when running the demo seed script. This shows the demo sign-in shortcuts:

```bash
cd backend
DEMO_SEED_PASSWORD='use-a-unique-local-password' npm run seed:dev
```

The script creates local demo users for the employee, agent and administrator roles. Do not use demo credentials or demo accounts in a production environment.

## Continuous integration

The GitHub Actions workflow in `.github/workflows/ci.yml` provisions PostgreSQL, applies migrations, runs backend integration tests, and builds the frontend on pushes and pull requests.

## Tests

The backend test suite uses a separate test database and API port. Configure `backend/.env.test` for a disposable test database, start the test API in one terminal, and run the tests in another:

```bash
cd backend
npm run migrate:test
npm run start:test
```

```bash
cd backend
npm test
```

Never point the test environment at a production database.

## Request lifecycle

```text
open → assigned → in_progress → resolved → closed
```

Employees may cancel requests while they are still open. A resolved request may be reopened by its requester. Invalid transitions are rejected by the API.

## Security and configuration

- Keep real `.env` files out of version control.
- Configure database credentials and JWT secrets through environment variables.
- Use a unique, high-entropy JWT secret in each environment.
- Rotate any credential that has ever been committed to a public repository; deleting it from the latest commit does not remove it from Git history.
- Configure `CORS_ORIGIN` to the exact frontend origin(s) used by the deployment.
- Use HTTPS for production traffic and keep production seed credentials out of source control.

## Project structure

```text
backend/
  migrations/       PostgreSQL schema and reference data
  src/
    db/             Database connection pool
    middleware/     Authentication and role checks
    modules/        Auth, admin and request modules
    server.js       Express application
  tests/            API integration tests
frontend/
  src/
    components/     Shared navigation and route guards
    pages/          Employee, agent and admin screens
    api.js          Frontend API client
docs/               Requirements, decisions and work log
docker-compose.yml  Local multi-service environment
```

## Product direction

RelayDesk is designed as a focused internal service-management system. Its core priorities are clear ownership, accountable request handling, department boundaries and SLA visibility.
