const express = require('express');
const axios = require('axios');
const db = require('../db/pool');
const authMiddleware = require('../middleware/auth');
const { syncUserData } = require('../services/syncJob');

const router = express.Router();

const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token';

const SCOPES = [
  'https://www.googleapis.com/auth/fitness.heart_rate.read',
  'https://www.googleapis.com/auth/fitness.sleep.read',
  'https://www.googleapis.com/auth/fitness.activity.read',
  'https://www.googleapis.com/auth/fitness.body.read',
].join(' ');

// GET /api/fit/connect
router.get('/connect', authMiddleware, (req, res) => {
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:4000/api/fit/callback',
    response_type: 'code',
    scope: SCOPES,
    access_type: 'offline',
    prompt: 'consent',
    state: req.user.userId,
  });

  res.json({ authUrl: `${GOOGLE_AUTH_URL}?${params.toString()}` });
});

// GET /api/fit/callback
router.get('/callback', async (req, res) => {
  const { code, state: userId, error } = req.query;

  if (error) {
    return res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard?fit_error=access_denied`);
  }

  try {
    const tokenResponse = await axios.post(GOOGLE_TOKEN_URL, {
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI || 'http://localhost:4000/api/fit/callback',
      grant_type: 'authorization_code',
    });

    const { access_token, refresh_token, expires_in } = tokenResponse.data;
    const tokenExpiry = Date.now() + expires_in * 1000;

    await db.query(
      `UPDATE users SET
         google_fit_access_token = $1,
         google_fit_refresh_token = $2,
         google_fit_token_expiry = $3
       WHERE id = $4`,
      [access_token, refresh_token, tokenExpiry, userId]
    );

    const userResult = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
    if (userResult.rows.length > 0) {
      syncUserData(userResult.rows[0]).catch(console.error);
    }

    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard?fit_connected=true`);
  } catch (err) {
    console.error('OAuth callback error:', err.message);
    res.redirect(`${process.env.FRONTEND_URL || 'http://localhost:5173'}/dashboard?fit_error=callback_failed`);
  }
});

// POST /api/fit/disconnect
router.post('/disconnect', authMiddleware, async (req, res) => {
  try {
    await db.query(
      `UPDATE users SET
         google_fit_access_token = NULL,
         google_fit_refresh_token = NULL,
         google_fit_token_expiry = NULL
       WHERE id = $1`,
      [req.user.userId]
    );
    res.json({ message: 'Google Fit disconnected' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to disconnect' });
  }
});

// POST /api/fit/sync
router.post('/sync', authMiddleware, async (req, res) => {
  try {
    const userResult = await db.query('SELECT * FROM users WHERE id = $1', [req.user.userId]);
    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const user = userResult.rows[0];
    if (!user.google_fit_access_token) {
      return res.status(400).json({ error: 'Google Fit not connected' });
    }

    await syncUserData(user);
    res.json({ message: 'Sync completed' });
  } catch (err) {
    console.error('Manual sync error:', err);
    res.status(500).json({ error: 'Sync failed' });
  }
});

module.exports = router;
