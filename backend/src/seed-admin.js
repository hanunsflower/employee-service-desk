import bcrypt from 'bcryptjs';
import pool from './db/db.js';

const password = 'demo1234';
const hash = await bcrypt.hash(password, 10);

const users = [
  ['admin@demo.com', 'Demo Admin', 'admin', null],
  ['agent@demo.com', 'Demo IT Agent', 'agent', 'IT'],
  ['employee@demo.com', 'Demo Employee', 'employee', null],
];

for (const [email, name, role, department] of users) {
  await pool.query(
    `INSERT INTO users (email, password_hash, full_name, role, status, department_id)
     VALUES ($1, $2, $3, $4, 'approved',
             (SELECT id FROM departments WHERE name = $5))
     ON CONFLICT (email) DO UPDATE
     SET password_hash = EXCLUDED.password_hash, role = EXCLUDED.role,
         status = 'approved', department_id = EXCLUDED.department_id`,
    [email, hash, name, role, department]
  );
}

console.log('Demo users ready (password: demo1234)');
await pool.end();