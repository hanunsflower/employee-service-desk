import bcrypt from 'bcryptjs';
import pool from '../src/db/db.js';

export { pool };

export const BASE = process.env.API_URL || 'http://localhost:3101';

export async function api(method, path, { token, body } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

export async function login(email, password = 'password123') {
  const { data } = await api('POST', '/api/auth/login', { body: { email, password } });
  return data?.token;
}

// Creates an approved user straight in the database (agents and admins
// cannot self-register) and returns their id, email and a login token.
export async function createUser({ role = 'employee', department = null, label = 'user' } = {}) {
  const email = `${label}-${Date.now()}-${Math.floor(Math.random() * 100000)}@test.com`.toLowerCase();
  const hash = await bcrypt.hash('password123', 4);
  const { rows } = await pool.query(
    `INSERT INTO users (email, password_hash, full_name, role, status, department_id)
     VALUES ($1, $2, $3, $4, 'approved',
             (SELECT id FROM departments WHERE name = $5))
     RETURNING id`,
    [email, hash, `Test ${label}`, role, department]
  );
  return { id: rows[0].id, email, token: await login(email) };
}

// Employee raises a request through the API. Category 1 = Laptop issue (IT),
// category 4 = Leave question (HR), from the seed migration.
export async function createRequest(token, overrides = {}) {
  return api('POST', '/api/requests', {
    token,
    body: {
      categoryId: 1,
      priority: 'urgent',
      title: 'Laptop will not boot',
      description: 'Black screen after update',
      ...overrides,
    },
  });
}