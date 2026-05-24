const express = require('express');
const db = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { runPrediction } = require('../services/prediction');

const router = express.Router();

// GET /api/predictions/latest
router.get('/latest', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT p.*, h.resting_heart_rate, h.max_heart_rate, h.hrv, h.spo2, 
              h.sleep_hours, h.sleep_quality, h.daily_steps, h.stress_score, h.recorded_at as reading_time
       FROM predictions p
       LEFT JOIN health_readings h ON p.reading_id = h.id
       WHERE p.user_id = ?
       ORDER BY p.created_at DESC
       LIMIT 1`,
      [req.user.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'No predictions yet. Connect Google Fit to get started.' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Latest prediction error:', err);
    res.status(500).json({ error: 'Failed to fetch prediction' });
  }
});

// GET /api/predictions/history
router.get('/history', authMiddleware, async (req, res) => {
  const limit = Math.min(parseInt(req.query.limit) || 30, 100);
  const offset = parseInt(req.query.offset) || 0;

  try {
    const result = await db.query(
      'SELECT * FROM predictions WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [req.user.userId, limit, offset]
    );
    
    const countResult = await db.query(
      'SELECT COUNT(*) as total FROM predictions WHERE user_id = ?',
      [req.user.userId]
    );

    res.json({
      predictions: result.rows,
      total: countResult.rows[0].total,
      limit,
      offset,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch history' });
  }
});

// POST /api/predictions/run
router.post('/run', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT * FROM health_readings WHERE user_id = ? ORDER BY recorded_at DESC LIMIT 1',
      [req.user.userId]
    );

    let reading = result.rows.length > 0 ? result.rows[0] : {};

    if (req.body && Object.keys(req.body).length > 0) {
      reading = { ...reading, ...req.body };
    }

    const prediction = await runPrediction(req.user.userId, reading.id || null, reading);
    res.json(prediction);
  } catch (err) {
    console.error('Run prediction error:', err);
    res.status(500).json({ error: 'Prediction failed: ' + err.message });
  }
});

// GET /api/predictions/stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT 
        AVG(risk_score) as avg_risk,
        MAX(risk_score) as max_risk,
        MIN(risk_score) as min_risk,
        COUNT(*) as total_predictions
      FROM predictions 
      WHERE user_id = ?`,
      [req.user.userId]
    );
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

module.exports = router;
