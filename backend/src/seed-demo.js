import pg from 'pg';
import bcrypt from 'bcryptjs';

const connectionString = process.env.DATABASE_URL;
const password = process.env.DEMO_SEED_PASSWORD;

if (process.env.NODE_ENV !== 'production') {
  throw new Error('This script is intended only for the production hosting environment.');
}
if (process.env.DEMO_SEED_ENABLED !== 'true') {
  throw new Error('Set DEMO_SEED_ENABLED=true temporarily before running this script.');
}
if (!connectionString) throw new Error('DATABASE_URL is required.');
if (!password || password.length < 16) {
  throw new Error('DEMO_SEED_PASSWORD must contain at least 16 characters.');
}

const pool = new pg.Pool({
  connectionString,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

try {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const department = await client.query("SELECT id FROM departments WHERE lower(name) = 'it' LIMIT 1");
    if (!department.rowCount) throw new Error('An IT department is required before creating the demo agent.');
    const hash = await bcrypt.hash(password, 12);
    const accounts = [
      ['employee@demo.local', 'RelayDesk Demo Employee', 'employee', null],
      ['agent@demo.local', 'RelayDesk Demo Agent', 'agent', department.rows[0].id],
      ['admin@demo.local', 'RelayDesk Demo Administrator', 'admin', null],
    ];
    for (const [email, fullName, role, departmentId] of accounts) {
      await client.query(
        `INSERT INTO users (email, password_hash, full_name, role, status, department_id)
         VALUES ($1, $2, $3, $4, 'approved', $5)
         ON CONFLICT (email) DO UPDATE
         SET password_hash = EXCLUDED.password_hash,
             full_name = EXCLUDED.full_name,
             role = EXCLUDED.role,
             status = 'approved',
             department_id = EXCLUDED.department_id`,
        [email, hash, fullName, role, departmentId]
      );
    }
    await client.query('COMMIT');
    console.log('RelayDesk demo accounts created or refreshed.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
