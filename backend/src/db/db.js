import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required. Configure it in the environment before starting the API.');
}

const demoConnectionString = process.env.DEMO_DATABASE_URL;

function databaseIdentity(value) {
  if (!value) return null;
  try {
    const url = new URL(value);
    return `${url.hostname.toLowerCase()}:${url.port || '5432'}${url.pathname}`;
  } catch {
    return value;
  }
}

// Refuse to start demo access if it points at the production database.
// A separate username on the same database is not sufficient isolation.
if (
  demoConnectionString &&
  databaseIdentity(demoConnectionString) === databaseIdentity(connectionString)
) {
  throw new Error('DEMO_DATABASE_URL must point to a different PostgreSQL database from DATABASE_URL.');
}

const poolOptions = {
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: Number(process.env.DB_POOL_MAX || 10),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
};

const pool = new pg.Pool({ connectionString, ...poolOptions });
const demoPool = demoConnectionString
  ? new pg.Pool({ connectionString: demoConnectionString, ...poolOptions, max: 5 })
  : null;

for (const [name, target] of [['production', pool], ['demo', demoPool]]) {
  target?.on('error', (err) => console.error(`Unexpected ${name} database error:`, err.message));
}

export function getPool(isDemo = false) {
  if (!isDemo) return pool;
  if (!demoPool) {
    const error = new Error('Public demo workspaces are not configured yet.');
    error.status = 503;
    throw error;
  }
  return demoPool;
}

export default pool;
