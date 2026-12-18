import pg from 'pg';
import bcrypt from 'bcryptjs';

const connectionString = process.env.DATABASE_URL;
const adminEmail = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
const adminPassword = process.env.SEED_ADMIN_PASSWORD;
const adminName = process.env.SEED_ADMIN_NAME?.trim() || 'Workspace Administrator';

if (!connectionString) throw new Error('DATABASE_URL is required.');
if (!adminEmail || !adminPassword) {
  throw new Error('SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be configured.');
}
if (adminPassword.length < 12) {
  throw new Error('SEED_ADMIN_PASSWORD must contain at least 12 characters.');
}

const pool = new pg.Pool({
  connectionString,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

async function seed() {
  const client = await pool.connect();
  try {
    const passwordHash = await bcrypt.hash(adminPassword, 12);
    const result = await client.query(
      `INSERT INTO users (email, password_hash, full_name, role, status)
       VALUES ($1, $2, $3, 'admin', 'approved')
       ON CONFLICT (email) DO NOTHING
       RETURNING id, email`,
      [adminEmail, passwordHash, adminName]
    );

    if (result.rowCount) console.log('Production administrator created.');
    else console.log('An account with the configured administrator email already exists; no changes made.');
  } catch (err) {
    console.error('Administrator seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
