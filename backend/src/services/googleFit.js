/**
 * Google Fit API Service
 * Fetches heart rate, sleep, steps, and activity data
 * using the user's OAuth2 access token.
 */

const axios = require('axios');

const GOOGLE_FIT_BASE = 'https://www.googleapis.com/fitness/v1/users/me';

// Data source IDs
const DATA_SOURCES = {
  HEART_RATE: 'derived:com.google.heart_rate.bpm:com.google.android.gms:merge_heart_rate_bpm',
  STEPS: 'derived:com.google.step_count.delta:com.google.android.gms:estimated_steps',
  SLEEP: 'derived:com.google.sleep.segment:com.google.android.gms:merged',
  ACTIVITY: 'derived:com.google.activity.segment:com.google.android.gms:merge_activity_segments',
};

const ACTIVITY_TYPES = {
  72: 'sleep',
  73: 'light_sleep',
  74: 'deep_sleep',
  75: 'rem_sleep',
};

/**
 * Get time range for last 24 hours in nanoseconds
 */
const getLast24HoursNano = () => {
  const now = Date.now();
  const yesterday = now - 24 * 60 * 60 * 1000;
  return {
    startTimeNs: (yesterday * 1e6).toString(),
    endTimeNs: (now * 1e6).toString(),
    startTimeMs: yesterday,
    endTimeMs: now,
  };
};

/**
 * Refresh Google OAuth2 access token
 */
const refreshAccessToken = async (refreshToken) => {
  const response = await axios.post('https://oauth2.googleapis.com/token', {
    client_id: process.env.GOOGLE_CLIENT_ID,
    client_secret: process.env.GOOGLE_CLIENT_SECRET,
    refresh_token: refreshToken,
    grant_type: 'refresh_token',
  });
  return response.data;
};

/**
 * Fetch aggregate data from Google Fit
 */
const fetchAggregate = async (accessToken, dataTypeName, startTimeMs, endTimeMs) => {
  const response = await axios.post(
    `${GOOGLE_FIT_BASE}/dataset:aggregate`,
    {
      aggregateBy: [{ dataTypeName }],
      bucketByTime: { durationMillis: (endTimeMs - startTimeMs).toString() },
      startTimeMillis: startTimeMs.toString(),
      endTimeMillis: endTimeMs.toString(),
    },
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  return response.data;
};

/**
 * Extract heart rate stats from Google Fit response
 */
const extractHeartRate = (data) => {
  let restingHR = null;
  let maxHR = null;
  const hrValues = [];

  for (const bucket of data.bucket || []) {
    for (const dataset of bucket.dataset || []) {
      for (const point of dataset.point || []) {
        for (const val of point.value || []) {
          if (val.fpVal) hrValues.push(val.fpVal);
        }
      }
    }
  }

  if (hrValues.length > 0) {
    hrValues.sort((a, b) => a - b);
    // Resting HR = average of lowest 10%
    const lowestCount = Math.max(1, Math.floor(hrValues.length * 0.1));
    const lowest = hrValues.slice(0, lowestCount);
    restingHR = lowest.reduce((a, b) => a + b, 0) / lowest.length;
    maxHR = Math.max(...hrValues);
  }

  return { restingHR, maxHR };
};

/**
 * Extract step count from Google Fit response
 */
const extractSteps = (data) => {
  let totalSteps = 0;
  for (const bucket of data.bucket || []) {
    for (const dataset of bucket.dataset || []) {
      for (const point of dataset.point || []) {
        for (const val of point.value || []) {
          // intVal can be 0 so check explicitly for number type
          if (typeof val.intVal === 'number') totalSteps += val.intVal;
          else if (typeof val.fpVal === 'number') totalSteps += Math.round(val.fpVal);
        }
      }
    }
  }
  return totalSteps > 0 ? totalSteps : null;
};

/**
 * Extract sleep data from Google Fit response
 */
const extractSleep = (data) => {
  let totalSleepMs = 0;
  let deepSleepMs = 0;

  for (const bucket of data.bucket || []) {
    for (const dataset of bucket.dataset || []) {
      for (const point of dataset.point || []) {
        const startNs = parseInt(point.startTimeNanos || '0');
        const endNs = parseInt(point.endTimeNanos || '0');
        const durationMs = (endNs - startNs) / 1e6;
        const activityType = point.value?.[0]?.intVal;

        if ([72, 73, 74, 75].includes(activityType)) {
          totalSleepMs += durationMs;
          if (activityType === 74) deepSleepMs += durationMs; // deep sleep
        }
      }
    }
  }

  const sleepHours = totalSleepMs / (1000 * 60 * 60);
  const deepSleepRatio = totalSleepMs > 0 ? deepSleepMs / totalSleepMs : 0;
  // Sleep quality: based on duration (7-9h = 100) and deep sleep ratio
  const durationScore = Math.min(100, (sleepHours / 8) * 80);
  const deepScore = deepSleepRatio * 20;
  const sleepQuality = Math.min(100, durationScore + deepScore);

  return { sleepHours: Math.round(sleepHours * 10) / 10, sleepQuality: Math.round(sleepQuality) };
};

/**
 * Main function: fetch all wearable data for a user
 */
const fetchWearableData = async (accessToken, refreshToken, tokenExpiry) => {
  let token = accessToken;

  // Refresh token if expired
  if (Date.now() > tokenExpiry - 60000) {
    const refreshed = await refreshAccessToken(refreshToken);
    token = refreshed.access_token;
  }

  const { startTimeMs, endTimeMs } = getLast24HoursNano();

  const [hrData, stepsData, sleepData] = await Promise.all([
    fetchAggregate(token, 'com.google.heart_rate.bpm', startTimeMs, endTimeMs),
    fetchAggregate(token, 'com.google.step_count.delta', startTimeMs, endTimeMs),
    fetchAggregate(token, 'com.google.sleep.segment', startTimeMs, endTimeMs),
  ]);

  const { restingHR, maxHR } = extractHeartRate(hrData);
  const dailySteps = extractSteps(stepsData);
  const { sleepHours, sleepQuality } = extractSleep(sleepData);

  console.log('Google Fit raw data:', {
    steps: dailySteps,
    restingHR,
    maxHR,
    sleepHours,
    sleepQuality,
  });

  // HRV and SpO2 require smartband — use defaults if not available
  // These will be populated when user has a compatible band synced to Google Fit
  const hrv = null;   // Will be null if no band
  const spo2 = null;  // Will be null if no band

  return {
    resting_heart_rate: restingHR ? Math.round(restingHR) : null,
    max_heart_rate: maxHR ? Math.round(maxHR) : null,
    hrv,
    spo2,
    sleep_hours: sleepHours > 0 ? sleepHours : null,
    sleep_quality: sleepQuality > 0 ? sleepQuality : null,
    daily_steps: dailySteps,
    refreshedToken: token !== accessToken ? token : null,
  };
};

module.exports = { fetchWearableData, refreshAccessToken };
