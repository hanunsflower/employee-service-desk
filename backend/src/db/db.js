import pg from 'pg';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error('DATABASE_URL is required. Configure it in the environment before starting the API.');
}

const poolOptions = {
  ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  max: Number(process.env.DB_POOL_MAX || 10),
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
};

const pool = new pg.Pool({ connectionString, ...poolOptions });
const demoPool = process.env.DEMO_DATABASE_URL
  ? new pg.Pool({ connectionString: process.env.DEMO_DATABASE_URL, ...poolOptions, max: 5 })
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
