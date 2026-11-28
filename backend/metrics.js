const client = require('prom-client');

const register = new client.Registry();

client.collectDefaultMetrics({
  app: 'finflow-backend',
  prefix: 'finflow_',
  timeout: 10000,
  register
});

const httpRequestCounter = new client.Counter({
  name: 'finflow_http_requests_total',
  help: 'Total number of HTTP requests processed',
  labelNames: ['method', 'route', 'status_code'],
  registers: [register]
});

const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'finflow_http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10],
  registers: [register]
});

module.exports = {
  register,
  httpRequestCounter,
  httpRequestDurationMicroseconds
};
