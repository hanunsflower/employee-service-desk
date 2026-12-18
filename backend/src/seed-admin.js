import bcrypt from 'bcryptjs';
import pool from './db/db.js';

if (process.env.NODE_ENV === 'production') {
  throw new Error('The demo seed script is disabled in production.');
}

const password = process.env.DEMO_SEED_PASSWORD;
if (!password || password.length < 12) {
  throw new Error('Set DEMO_SEED_PASSWORD to a unique password of at least 12 characters.');
}

const hash = await bcrypt.hash(password, 12);
const users = [
  ['admin@demo.local', 'Demo Admin', 'admin', null],
  ['agent@demo.local', 'Demo IT Agent', 'agent', 'IT'],
  ['employee@demo.local', 'Demo Employee', 'employee', null],
];

try {
  for (const [email, name, role, department] of users) {
    await pool.query(
      `INSERT INTO users (email, password_hash, full_name, role, status, department_id)
       VALUES ($1, $2, $3, $4, 'approved',
               (SELECT id FROM departments WHERE name = $5))
       ON CONFLICT (email) DO UPDATE
       SET password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role,
           status = 'approved',
           department_id = EXCLUDED.department_id`,
      [email, hash, name, role, department]
    );
  }
  console.log('Local demo accounts are ready.');
} finally {
  await pool.end();
}
