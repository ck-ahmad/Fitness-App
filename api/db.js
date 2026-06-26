const { Pool } = require('pg');

// Works with Neon / Supabase / Vercel Postgres / any standard Postgres URL.
// Reuse the pool across invocations in serverless (Vercel keeps the module warm).
const pool = global.__forgePool || new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'false' ? false : { rejectUnauthorized: false },
  max: 5,
});
global.__forgePool = pool;

module.exports = pool;
