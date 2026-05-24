/**
 * Fix Database - Add missing created_at column to existing tables
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

const run = async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'heartdb',
  });

  try {
    console.log('Checking and fixing database columns...');

    // Check if health_readings has created_at
    const [healthCols] = await conn.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'health_readings' AND COLUMN_NAME = 'created_at'
    `, [process.env.DB_NAME || 'heartdb']);

    if (healthCols.length === 0) {
      console.log('Adding created_at to health_readings...');
      await conn.query(`
        ALTER TABLE health_readings 
        ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER recorded_at
      `);
      console.log('✅ Added created_at to health_readings');
    } else {
      console.log('✅ health_readings already has created_at');
    }

    // Check if predictions has created_at
    const [predCols] = await conn.query(`
      SELECT COLUMN_NAME 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'predictions' AND COLUMN_NAME = 'created_at'
    `, [process.env.DB_NAME || 'heartdb']);

    if (predCols.length === 0) {
      console.log('Adding created_at to predictions...');
      await conn.query(`
        ALTER TABLE predictions 
        ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP AFTER alert_sent
      `);
      console.log('✅ Added created_at to predictions');
    } else {
      console.log('✅ predictions already has created_at');
    }

    console.log('\n✅ Database fix completed!');
  } catch (err) {
    console.error('❌ Fix failed:', err.message);
    process.exit(1);
  } finally {
    await conn.end();
  }
};

run();
