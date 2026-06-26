// Runs db/schema.sql against DATABASE_URL. Usage: node db/migrate.js
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'false' ? false : { rejectUnauthorized: false },
});

(async () => {
  const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  try {
    await pool.query(sql);
    console.log('✔ schema applied');
  } catch (e) {
    console.error('✗ migration failed:', e.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
})();
