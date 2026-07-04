require('dotenv').config();
const express = require('express');
const cors = require('cors');
const rateLimit = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const googleFitRoutes = require('./routes/googleFit');
const predictionsRoutes = require('./routes/predictions');
const healthRoutes = require('./routes/health');

const app = express();
const PORT = process.env.PORT || 4000;
app.set('trust proxy', 1);
// Middleware
app.use(cors({
  origin: '*', // Allow all origins for Lambda
  credentials: false,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// Add explicit CORS headers for API Gateway
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

app.use(express.json());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  message: { error: 'Too many requests, please try again later.' },
});
app.use('/api/', limiter);

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/fit', googleFitRoutes);
app.use('/api/predictions', predictionsRoutes);
app.use('/api/health', healthRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Only start server if not in Lambda
if (process.env.AWS_EXECUTION_ENV) {
  console.log('Running in AWS Lambda');
} else {
  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
    console.log('Google Fit sync: Manual only (click button in dashboard)');
    console.log('Health Connect sync: Automatic (every 15 min from phone app)');
  });
}

module.exports = app;
