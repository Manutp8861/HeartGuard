const axios = require('axios');
const { v4: uuidv4 } = require('uuid');
const db = require('../db/pool');

const ML_SERVICE_URL = process.env.ML_SERVICE_URL || 'http://localhost:8001';

const fillDefaults = (reading, user) => ({
  age: user.age || 35,
  sex: user.sex ?? 1,
  resting_heart_rate: reading.resting_heart_rate ?? 70,
  max_heart_rate: reading.max_heart_rate ?? 150,
  hrv: reading.hrv ?? 45,
  spo2: reading.spo2 ?? 97,
  sleep_hours: reading.sleep_hours ?? 7,
  sleep_quality: reading.sleep_quality ?? 70,
  daily_steps: reading.daily_steps ?? 6000,
  stress_score: reading.stress_score ?? 30,
});

const runPrediction = async (userId, readingId, reading) => {
  const userResult = await db.query('SELECT * FROM users WHERE id = ?', [userId]);
  if (userResult.rows.length === 0) throw new Error('User not found');
  
  const user = userResult.rows[0];
  const inputData = fillDefaults(reading, user);

  const response = await axios.post(`${ML_SERVICE_URL}/predict`, inputData, {
    timeout: 10000,
  });

  const prediction = response.data;
  const predId = uuidv4();

  await db.query(
    `INSERT INTO predictions 
      (id, user_id, reading_id, risk_level, risk_score, confidence, probabilities, contributing_factors, recommendation, alert_sent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      predId,
      userId,
      readingId || null,
      prediction.risk_level,
      prediction.risk_score,
      prediction.confidence,
      JSON.stringify(prediction.probabilities),
      JSON.stringify(prediction.contributing_factors),
      prediction.recommendation,
      false
    ]
  );

  // Return the saved prediction
  return {
    id: predId,
    user_id: userId,
    reading_id: readingId,
    risk_level: prediction.risk_level,
    risk_score: prediction.risk_score,
    confidence: prediction.confidence,
    probabilities: prediction.probabilities,
    contributing_factors: prediction.contributing_factors,
    recommendation: prediction.recommendation,
    alert_sent: false,
    created_at: new Date().toISOString(),
  };
};

module.exports = { runPrediction, fillDefaults };
