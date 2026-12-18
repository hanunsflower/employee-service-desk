import pg from 'pg';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';

const connectionString = process.env.DEMO_DATABASE_URL;
const password = randomBytes(32).toString('hex');

if (!connectionString) {
  throw new Error('DEMO_DATABASE_URL is required. Demo seeding never falls back to DATABASE_URL.');
}
if (process.env.DEMO_SEED_ENABLED !== 'true') {
  throw new Error('Set DEMO_SEED_ENABLED=true temporarily before running the isolated demo seed.');
}

const pool = new pg.Pool({
  connectionString,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

async function seed() {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    // This reset is deliberately limited to DEMO_DATABASE_URL.
    await client.query('TRUNCATE request_comments, audit_logs, requests RESTART IDENTITY CASCADE');

    const departments = {};
    for (const name of ['IT', 'Human Resources', 'Facilities']) {
      const result = await client.query(
        'INSERT INTO departments (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name RETURNING id',
        [name]
      );
      departments[name] = result.rows[0].id;
    }

    const categories = {};
    for (const [name, department] of [
      ['Account access', 'IT'], ['Hardware support', 'IT'],
      ['Employee records', 'Human Resources'], ['Workplace maintenance', 'Facilities'],
    ]) {
      const result = await client.query(
        `INSERT INTO categories (name, department_id, is_active)
         VALUES ($1, $2, true)
         ON CONFLICT (name) DO UPDATE SET department_id = EXCLUDED.department_id, is_active = true
         RETURNING id`,
        [name, departments[department]]
      );
      categories[name] = result.rows[0].id;
    }

    for (const [priority, hours] of [['urgent', 4], ['high', 8], ['medium', 24], ['low', 72]]) {
      await client.query(
        `INSERT INTO sla_policies (priority, resolution_hours) VALUES ($1, $2)
         ON CONFLICT (priority) DO UPDATE SET resolution_hours = EXCLUDED.resolution_hours`,
        [priority, hours]
      );
    }

    const hash = await bcrypt.hash(password, 12);
    const users = {};
    for (const [role, name, department] of [
      ['employee', 'Demo Employee', null],
      ['agent', 'Demo IT Support Agent', departments.IT],
      ['admin', 'Demo Workspace Administrator', null],
    ]) {
      const result = await client.query(
        `INSERT INTO users (email, password_hash, full_name, role, status, department_id)
         VALUES ($1, $2, $3, $4, 'approved', $5)
         ON CONFLICT (email) DO UPDATE
         SET password_hash = EXCLUDED.password_hash, full_name = EXCLUDED.full_name,
             role = EXCLUDED.role, status = 'approved', department_id = EXCLUDED.department_id
         RETURNING id`,
        [`${role}@demo.local`, hash, name, role, department]
      );
      users[role] = result.rows[0].id;
    }

    // A pending account gives the demo administrator an approval workflow to explore.
    await client.query(
      `INSERT INTO users (email, password_hash, full_name, role, status)
       VALUES ('review@demo.local', $1, 'Pending Demo Employee', 'employee', 'pending')
       ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash, full_name = EXCLUDED.full_name,
           role = 'employee', status = 'pending', department_id = NULL`,
      [hash]
    );

    const samples = [
      ['Laptop cannot connect to office Wi-Fi', 'The laptop connects to the network but loses access after a few minutes.', 'high', 'open', 'Account access', null],
      ['Request access to shared project folder', 'Please grant access to the quarterly planning folder.', 'medium', 'assigned', 'Account access', users.agent],
      ['Replace damaged keyboard', 'Several keys are no longer responding.', 'low', 'in_progress', 'Hardware support', users.agent],
      ['Update emergency contact details', 'I need to update the emergency contact on my employee record.', 'medium', 'resolved', 'Employee records', users.agent],
    ];

    for (const [title, description, priority, status, category, assignee] of samples) {
      const department = category === 'Employee records' ? departments['Human Resources'] : departments.IT;
      const result = await client.query(
        `INSERT INTO requests
          (requester_id, category_id, department_id, priority, title, description, status, assigned_to, due_at, resolved_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7::varchar, $8, now() + interval '24 hours',
                 CASE WHEN $7::varchar = 'resolved' THEN now() ELSE NULL END)
         RETURNING id`,
        [users.employee, categories[category], department, priority, title, description, status, assignee]
      );
      await client.query(
        `INSERT INTO audit_logs (actor_id, action, entity, entity_id, details)
         VALUES ($1, 'request_created', 'request', $2, $3::jsonb)`,
        [users.employee, result.rows[0].id, JSON.stringify({ demo: true, seeded: true })]
      );
    }

    await client.query('COMMIT');
    console.log('Isolated RelayDesk demo workspaces are ready.');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

try {
  await seed();
} finally {
  await pool.end();
}
