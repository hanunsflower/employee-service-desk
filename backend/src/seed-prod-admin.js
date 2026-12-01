import pg from 'pg';
import bcrypt from 'bcryptjs';

// ==========================================
// ⚠️ CHANGE THESE 3 VALUES TO MATCH YOUR CPANEL DB
// ==========================================
const DB_USER = "reyhanah_sdapp";     // <-- Replace this
const DB_HOST = "localhost";                     // Leave this as is
const DB_NAME = "reyhanah_servicedesk";       // <-- Replace this
// ==========================================

// Your URL-encoded password
const ENCODED_PASSWORD = "%5E%5B%3DeJ5%3F%23_-O%7B%28%2B%23s";

const connectionString = `postgres://${DB_USER}:${ENCODED_PASSWORD}@${DB_HOST}:5432/${DB_NAME}`;

const pool = new pg.Pool({
  connectionString: connectionString,
  ssl: false 
});

async function seed() {
  const client = await pool.connect();
  try {
    // 1. Create Admin
    const adminHash = await bcrypt.hash('demo1234', 10);
    await client.query(
      `INSERT INTO users (email, password_hash, full_name, role, status)
       VALUES ($1, $2, $3, 'admin', 'approved')
       ON CONFLICT (email) DO NOTHING`,
      ['admin@demo.com', adminHash, 'System Admin']
    );

    // 2. Create IT Agent
    const agentHash = await bcrypt.hash('demo1234', 10);
    await client.query(
      `INSERT INTO users (email, password_hash, full_name, role, status, department_id)
       VALUES ($1, $2, $3, 'agent', 'approved', (SELECT id FROM departments WHERE name = 'IT'))
       ON CONFLICT (email) DO NOTHING`,
      ['agent@demo.com', agentHash, 'IT Support Agent']
    );

    // 3. Create Employee
    const employeeHash = await bcrypt.hash('demo1234', 10);
    await client.query(
      `INSERT INTO users (email, password_hash, full_name, role, status)
       VALUES ($1, $2, $3, 'employee', 'approved')
       ON CONFLICT (email) DO NOTHING`,
      ['employee@demo.com', employeeHash, 'Demo Employee']
    );

    console.log('Seeded demo admin, agent, and employee accounts (password: demo1234)');
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();