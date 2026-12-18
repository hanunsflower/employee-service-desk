import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'migrations');
const connectionString = process.env.DEMO_DATABASE_URL;
if (!connectionString) throw new Error('DEMO_DATABASE_URL is required. Refusing to migrate the production database.');

const pool = new pg.Pool({
  connectionString,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: 2,
  connectionTimeoutMillis: 5000,
});

const client = await pool.connect();
try {
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  const files = (await readdir(dir)).filter((file) => file.endsWith('.sql')).sort();
  const applied = await client.query('SELECT name FROM schema_migrations');
  const done = new Set(applied.rows.map((row) => row.name));

  for (const file of files) {
    if (done.has(file)) continue;
    const sql = await readFile(path.join(dir, file), 'utf8');
    try {
      await client.query('BEGIN');
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [file]);
      await client.query('COMMIT');
      console.log(`Applied demo migration: ${file}`);
    } catch (err) {
      await client.query('ROLLBACK');
      console.error(`Demo migration failed (${file}): ${err.message}`);
      process.exitCode = 1;
      break;
    }
  }
  if (!process.exitCode) console.log('Demo database migrations are up to date.');
} finally {
  client.release();
  await pool.end();
}
