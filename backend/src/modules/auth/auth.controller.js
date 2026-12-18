import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import pool, { getPool } from '../../db/db.js';

export async function register(req, res) {
  const { email, password, fullName } = req.body ?? {};

  if (!email || !password || !fullName) {
    return res.status(400).json({ error: 'email, password and fullName are required' });
  }
  if (!/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters' });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 10);

    // Self-registration always creates a pending employee (Decision 1)
    const result = await pool.query(
      `INSERT INTO users (email, password_hash, full_name, role, status)
       VALUES ($1, $2, $3, 'employee', 'pending')
       RETURNING id, email, full_name, role, status`,
      [email.toLowerCase(), passwordHash, fullName.trim()]
    );

    res.status(201).json({
      message: 'Registered. Please wait for Admin approval.',
      user: result.rows[0],
    });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'Email already registered' });
    }
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

export async function login(req, res) {
  const { email, password } = req.body ?? {};

  if (!email || !password) {
    return res.status(400).json({ error: 'email and password are required' });
  }

  try {
    const result = await pool.query(
      'SELECT id, password_hash, role, status, department_id FROM users WHERE email = $1',
      [email.toLowerCase()]
    );
    const user = result.rows[0];

    const passwordOk = user && (await bcrypt.compare(password, user.password_hash));
    if (!passwordOk) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }
    if (user.status !== 'approved') {
      return res.status(403).json({ error: 'Your account is not approved yet' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, departmentId: user.department_id },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }
    );
    res.json({ token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
}

// Public role previews authenticate only against the isolated demo database.
// No demo identity is ever looked up in the production database.
export async function demoLogin(req, res) {
  const { role } = req.body ?? {};
  if (!['employee', 'agent', 'admin'].includes(role)) {
    return res.status(400).json({ error: 'Choose a valid demo workspace' });
  }

  let demoDb;
  try {
    demoDb = getPool(true);
    const result = await demoDb.query(
      'SELECT id, role, status, department_id FROM users WHERE email = $1 AND role = $2',
      [`${role}@demo.local`, role]
    );
    const user = result.rows[0];
    if (!user || user.status !== 'approved') {
      return res.status(503).json({ error: 'Demo workspaces are not initialized yet. Please try again later.' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, departmentId: user.department_id, demo: true },
      process.env.JWT_SECRET,
      { expiresIn: '2h' }
    );
    return res.json({ token, demo: true, role: user.role });
  } catch (err) {
    if (err.status === 503) return res.status(503).json({ error: err.message });
    console.error('Demo login failed:', err.message);
    return res.status(503).json({ error: 'Demo workspaces are not ready yet.' });
  }
}
