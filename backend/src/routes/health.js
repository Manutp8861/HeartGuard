const express = require('express');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { runPrediction } = require('../services/prediction');

const router = express.Router();

// GET /api/health/readings
router.get('/readings', authMiddleware, async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 7, 30);

  try {
    const result = await db.query(
      'SELECT * FROM health_readings WHERE user_id = ? ORDER BY recorded_at DESC LIMIT ?',
      [req.user.userId, limit]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch readings' });
  }
});

// GET /api/health/summary
router.get('/summary', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        AVG(resting_heart_rate) as avg_resting_hr,
        AVG(max_heart_rate) as avg_max_hr,
        AVG(hrv) as avg_hrv,
        AVG(spo2) as avg_spo2,
        AVG(sleep_hours) as avg_sleep,
        AVG(daily_steps) as avg_steps,
        COUNT(*) as total_readings
      FROM health_readings 
      WHERE user_id = ? AND created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)`,
      [req.user.userId]
    );
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch summary' });
  }
});

// POST /api/health/sync-healthconnect
// Receives health data from Android Health Connect app
router.post('/sync-healthconnect', authMiddleware, async (req, res) => {
  try {
    const { heartRate, steps, sleepHours, spo2, hrv } = req.body;
    const userId = req.user.userId;

    // Get user info for prediction
    const userResult = await db.query('SELECT * FROM users WHERE id = ?', [userId]);

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];

    // Insert health reading
    const readingId = uuidv4();
    await db.query(
      `INSERT INTO health_readings 
        (id, user_id, resting_heart_rate, max_heart_rate, hrv, spo2, sleep_hours, sleep_quality, daily_steps, stress_score, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        readingId,
        userId,
        heartRate || null,
        heartRate ? Math.round(heartRate * 1.2) : null,
        hrv || null,
        spo2 || null,
        sleepHours || null,
        sleepHours ? (sleepHours >= 7 ? 85 : 60) : null,
        steps || null,
        null,
        'health_connect'
      ]
    );

    // Run prediction
    const wearableData = {
      resting_heart_rate: heartRate,
      max_heart_rate: heartRate ? Math.round(heartRate * 1.2) : null,
      hrv: hrv,
      spo2: spo2,
      sleep_hours: sleepHours,
      sleep_quality: sleepHours ? (sleepHours >= 7 ? 85 : 60) : null,
      daily_steps: steps,
      stress_score: null,
    };

    await runPrediction(userId, readingId, wearableData);

    console.log(`✓ Health Connect sync successful for user ${userId}`);
    res.json({
      success: true,
      message: 'Health data synced successfully',
      readingId: readingId,
    });
  } catch (err) {
    console.error('Health Connect sync error:', err);
    res.status(500).json({ error: 'Failed to sync health data' });
  }
});

module.exports = router;
