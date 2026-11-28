const express = require('express');
const cors = require('cors');
const config = require('./config/env.config');
const connectDB = require('./config/db');

// Connect Database
connectDB();

const app = express();

// 1. CORS Configuration (Allows localhost, 127.0.0.1, and local LAN IPs like 192.168.x.x)
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const isAllowed = /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+|10\.\d+\.\d+\.\d+)(:\d+)?$/.test(origin);
    if (isAllowed || origin === config.cors.clientUrl) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 2. CRITICAL: Body Parsers MUST run BEFORE routes so req.body is defined
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. API Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/expenses', require('./routes/expenseRoutes'));
app.use('/api/recurring', require('./routes/recurringRoutes'));

// 4. Liveness Probe / Health Check
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'finflow-backend', timestamp: new Date().toISOString() });
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`[FinFlow Server] Running in ${config.env} mode on port ${config.port}`);
});
