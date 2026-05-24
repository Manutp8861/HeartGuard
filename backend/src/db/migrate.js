/**
 * MySQL Migration — creates all tables for HeartGuard
 * Run once: node src/db/migrate.js
 */

const mysql = require('mysql2/promise');
require('dotenv').config();

const run = async () => {
  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  try {
    // Create database if not exists
    await conn.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'heartdb'}\``);
    await conn.query(`USE \`${process.env.DB_NAME || 'heartdb'}\``);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS users (
        id          CHAR(36) PRIMARY KEY DEFAULT (UUID()),
        email       VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255),
        name        VARCHAR(255) NOT NULL,
        age         INT,
        sex         INT DEFAULT 1,
        google_fit_access_token  TEXT,
        google_fit_refresh_token TEXT,
        google_fit_token_expiry  BIGINT,
        alert_email VARCHAR(255),
        created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS health_readings (
        id                  CHAR(36) PRIMARY KEY DEFAULT (UUID()),
        user_id             CHAR(36) NOT NULL,
        resting_heart_rate  FLOAT,
        max_heart_rate      FLOAT,
        hrv                 FLOAT,
        spo2                FLOAT,
        sleep_hours         FLOAT,
        sleep_quality       FLOAT,
        daily_steps         INT,
        stress_score        FLOAT,
        source              VARCHAR(50) DEFAULT 'google_fit',
        recorded_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    await conn.query(`
      CREATE TABLE IF NOT EXISTS predictions (
        id                   CHAR(36) PRIMARY KEY DEFAULT (UUID()),
        user_id              CHAR(36) NOT NULL,
        reading_id           CHAR(36),
        risk_level           VARCHAR(20) NOT NULL,
        risk_score           INT NOT NULL,
        confidence           FLOAT,
        probabilities        JSON,
        contributing_factors JSON,
        recommendation       TEXT,
        alert_sent           TINYINT(1) DEFAULT 0,
        created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (reading_id) REFERENCES health_readings(id) ON DELETE SET NULL,
        INDEX idx_user_id (user_id),
        INDEX idx_created_at (created_at)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    `);

    console.log('✅ Migration completed. All tables created in database:', process.env.DB_NAME || 'heartdb');
  } catch (err) {
    console.error('❌ Migration failed:', err.message);
    process.exit(1);
  } finally {
    await conn.end();
  }
};

run();
