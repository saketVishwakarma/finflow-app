const express = require('express');
const cors = require('cors');
const config = require('./config/env.config');
const connectDB = require('./config/db');
const { register, httpRequestCounter, httpRequestDurationMicroseconds } = require('./metrics');

connectDB();

const app = express();

// 1. CORS Dynamic Origin Validator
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

// 2. Metrics Middleware (Prometheus Tracking)
app.use((req, res, next) => {
  const start = process.hrtime();
  res.on('finish', () => {
    const diff = process.hrtime(start);
    const durationInSeconds = diff[0] + diff[1] / 1e9;
    const route = req.route ? req.route.path : req.path;
    httpRequestCounter.inc({ method: req.method, route, status_code: res.statusCode });
    httpRequestDurationMicroseconds.observe({ method: req.method, route, status_code: res.statusCode }, durationInSeconds);
  });
  next();
});

// 3. Body Parsers BEFORE API Routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 4. API Endpoints
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/expenses', require('./routes/expenseRoutes'));
app.use('/api/recurring', require('./routes/recurringRoutes'));
app.use('/api/groups', require('./routes/groupRoutes'));

// 5. Probes & Telemetry
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'UP', service: 'finflow-backend', timestamp: new Date().toISOString() });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

app.listen(config.port, '0.0.0.0', () => {
  console.log(`[FinFlow Server] Running in ${config.env} mode on port ${config.port}`);
});
