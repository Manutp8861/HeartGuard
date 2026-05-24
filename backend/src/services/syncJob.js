const cron = require('node-cron');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/pool');
const { fetchWearableData } = require('./googleFit');
const { runPrediction } = require('./prediction');

const syncUserData = async (user) => {
  try {
    console.log(`Syncing data for user: ${user.email}`);

    const wearableData = await fetchWearableData(
      user.google_fit_access_token,
      user.google_fit_refresh_token,
      user.google_fit_token_expiry
    );

    if (wearableData.refreshedToken) {
      await db.query(
        'UPDATE users SET google_fit_access_token = $1 WHERE id = $2',
        [wearableData.refreshedToken, user.id]
      );
    }

    const readingId = uuidv4();
    await db.query(
      `INSERT INTO health_readings
         (id, user_id, resting_heart_rate, max_heart_rate, hrv, spo2,
          sleep_hours, sleep_quality, daily_steps, stress_score, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, 'google_fit')`,
      [
        readingId,
        user.id,
        wearableData.resting_heart_rate,
        wearableData.max_heart_rate,
        wearableData.hrv,
        wearableData.spo2,
        wearableData.sleep_hours,
        wearableData.sleep_quality,
        wearableData.daily_steps,
        wearableData.stress_score || null,
      ]
    );

    await runPrediction(user.id, readingId, wearableData);
    console.log(`Sync complete for user: ${user.email}`);
  } catch (err) {
    console.error(`Sync failed for user ${user.email}:`, err.message);
  }
};

const syncAllUsers = async () => {
  try {
    const result = await db.query(
      `SELECT id, email, age, sex, google_fit_access_token,
              google_fit_refresh_token, google_fit_token_expiry
       FROM users
       WHERE google_fit_access_token IS NOT NULL`
    );

    console.log(`Starting sync for ${result.rows.length} connected users...`);
    for (const user of result.rows) {
      await syncUserData(user);
    }
  } catch (err) {
    console.error('Sync job error:', err);
  }
};

const startSyncJob = () => {
  cron.schedule('*/15 * * * *', () => {
    console.log('Running scheduled wearable sync...');
    syncAllUsers();
  });
  console.log('Sync job scheduled (every 15 minutes)');
};

module.exports = { startSyncJob, syncAllUsers, syncUserData };
