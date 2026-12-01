import pg from 'pg';

// We use the URL-encoded password to prevent the '#' and '?' from breaking the connection string
const encodedPassword = "%5E%5B%3DeJ5%3F%23_-O%7B%28%2B%23s";
const dbUser = "reyhanah_sdapp";
const dbName = "reyhanah_servicedesk";

// Build the connection string directly
const localConnectionString = `postgres://${dbUser}:${encodedPassword}@localhost:5432/${dbName}`;

const pool = new pg.Pool({
  // Use the cPanel environment variable if it's actually valid, otherwise use our hardcoded string
  connectionString: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('@') 
    ? process.env.DATABASE_URL 
    : localConnectionString,
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
});

pool.on('error', (err) => {
  console.error('Unexpected database error:', err.message);
});

export default pool;