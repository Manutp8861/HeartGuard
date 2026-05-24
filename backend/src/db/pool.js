const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'heartdb',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  timezone: '+00:00',
});

// Wrap pool to match the query(sql, params) interface used throughout the app
// mysql2 returns [rows, fields], we normalize to { rows }
const db = {
  query: async (sql, params = []) => {
    // Convert PostgreSQL $1,$2 placeholders to MySQL ?
    const mysqlSql = sql.replace(/\$\d+/g, '?');
    const [rows] = await pool.execute(mysqlSql, params);
    return { rows: Array.isArray(rows) ? rows : [rows] };
  },
  // For INSERT that needs insertId
  execute: async (sql, params = []) => {
    const mysqlSql = sql.replace(/\$\d+/g, '?');
    const [result] = await pool.execute(mysqlSql, params);
    return result;
  },
};

module.exports = db;
