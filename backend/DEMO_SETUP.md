# RelayDesk public demo setup

RelayDesk's public Employee, Support Agent, and Administrator previews run against a dedicated PostgreSQL database. They do not use the live workspace database.

## 1. Configure the demo database

In the backend application's environment variables, keep the existing production `DATABASE_URL` unchanged and add:

- `DEMO_DATABASE_URL`: connection string for the separate demo PostgreSQL database.
- `DATABASE_SSL`: keep the value required by your PostgreSQL host (often `true` for hosted PostgreSQL).

The backend refuses to start if `DEMO_DATABASE_URL` identifies the same host, port, and database name as `DATABASE_URL`. A different database user on the production database is not sufficient isolation.

## 2. Create the demo schema

From the `backend` directory, with the demo connection string available in the shell environment, run:

```bash
npm run migrate:demo
```

This applies the schema migrations to `DEMO_DATABASE_URL` only. The script refuses to fall back to `DATABASE_URL`.

## 3. Seed the demo workspaces

Temporarily enable the seed guard and run:

```bash
DEMO_SEED_ENABLED=true npm run seed:demo
```

On shells where inline environment assignment is unsupported, set `DEMO_SEED_ENABLED=true` in the environment before running the command, then remove it afterward.

The seed creates the three approved demo roles, a pending employee for the admin approval workflow, sample requests, categories, departments, and SLA policies. It truncates demo request comments, audit logs, and requests before reseeding, so rerunning it resets demo activity. It never reads or writes the production database.

After seeding, remove `DEMO_SEED_ENABLED` from the application environment. Keep `DEMO_DATABASE_URL` configured so the API can serve demo sessions.

## 4. How demo access works

The login page calls `POST /api/auth/demo` with one of `employee`, `agent`, or `admin`. The API signs a short-lived demo token. Auth middleware detects the signed `demo` claim and attaches the demo database pool to that request. All role views and request operations then use that database.

Normal sign-in and registration continue using `DATABASE_URL`. Demo actions are shared among visitors, but isolated from production records.

## Important

- Never set `DEMO_DATABASE_URL` to the production database.
- Do not run the demo seed script against production.
- Do not commit database connection strings or passwords.
