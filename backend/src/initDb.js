/**
 * Initializes the MySQL database and tables from database/schema.sql
 * using credentials in backend/.env. Works on Windows PowerShell without
 * requiring the `mysql` CLI binary to be on PATH.
 *
 * Usage: npm.cmd run db:init
 */
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const config = require('./config');

async function main() {
  const schemaPath = path.resolve(__dirname, '..', '..', 'database', 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  let conn;
  try {
    conn = await mysql.createConnection({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
      multipleStatements: true,
      charset: 'utf8mb4',
    });

    await conn.query(sql);
    console.log(`Database '${config.db.database}' and all tables initialized successfully.`);
  } catch (err) {
    console.error('Failed to initialize database:', err.message);
    process.exitCode = 1;
  } finally {
    if (conn) await conn.end();
  }
}

main();
