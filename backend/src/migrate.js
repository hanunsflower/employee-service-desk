import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');

// ==========================================
// ⚠️ CHANGE THESE 3 VALUES TO MATCH YOUR CPANEL DB
// ==========================================
const DB_USER = "YOUR_CPANEL_DB_USER";     // e.g., "reyhanah_admin"
const DB_HOST = "localhost";               // usually "localhost" on cPanel
const DB_NAME = "YOUR_CPANEL_DB_NAME";     // e.g., "reyhanah_servicedesk"
// ==========================================

// Your URL-encoded password
const ENCODED_PASSWORD = "%5E%5B%3DeJ5%3F%23_-O%7B%28%2B%23s";

// Build the connection string
const connectionString = `postgres://${DB_USER}:${ENCODED_PASSWORD}@${DB_HOST}:5432/${DB_NAME}`;

// Create a fresh pool JUST for migrations
const pool = new pg.Pool({
  connectionString: connectionString,
  ssl: false 
});

const client = await pool.connect();
try {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name       TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )`);

  const files = (await readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
  const applied = await client.query('SELECT name FROM schema_migrations');
  const done = new Set(applied.rows.map((r) => r.name));

  for (const file of files) {
    if (done.has(file)) continue;

    const sql = await readFile(path.join(dir, file), 'utf8');
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`Applied ${file}`);
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(`Failed ${file}: ${err.message}`);
      process.exitCode = 1;
      break;
    }
  }
  console.log('Migrations up to date');
} finally {
  client.release();
  await pool.end();
}