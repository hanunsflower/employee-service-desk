# RelayDesk public demo setup

The public Employee, Support agent, and Administrator previews use a separate PostgreSQL database. Keep the existing production `DATABASE_URL` unchanged.

## 1. Configure the demo database

In the cPanel Node.js application's environment variables, add:

- `DEMO_DATABASE_URL`: a PostgreSQL connection string for the isolated demo database only.
- `DEMO_SEED_ENABLED`: set to `true` only while running the seed command.

Use the demo database and demo database user already created for RelayDesk. Do not point `DEMO_DATABASE_URL` at the production database.

## 2. Initialize sample data

From the backend application directory, run:

```bash
npm run migrate:demo
npm run seed:demo
```

The migration and seed scripts require `DEMO_DATABASE_URL` and refuse to fall back to `DATABASE_URL`. The seed creates the three approved demo roles, sample requests, and one pending employee for the administrator approval screen. It resets request/comment/audit sample data only in the isolated demo database.

## 3. Finish configuration

Remove `DEMO_SEED_ENABLED` from the environment after seeding. Keep `DEMO_DATABASE_URL` configured so demo tokens can access the isolated database. Restart the Node.js application.

The normal `DATABASE_URL` remains connected to production. Demo JWTs are marked as demo sessions and all authenticated request/admin data operations route to the demo pool.
