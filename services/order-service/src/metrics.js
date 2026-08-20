const client = require('prom-client');

const register = new client.Registry();

client.collectDefaultMetrics({ register });

const httpRequestDurationMicroseconds = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'code'],
  buckets: [0.1, 0.3, 0.5, 0.7, 1, 3, 5, 10]
});

const totalHttpRequests = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'code']
});

const totalOrdersCreated = new client.Counter({
  name: 'orders_created_total',
  help: 'Total number of orders created successfully'
});

register.registerMetric(httpRequestDurationMicroseconds);
register.registerMetric(totalHttpRequests);
register.registerMetric(totalOrdersCreated);

const metricsMiddleware = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = req.baseUrl + (req.route ? req.route.path : req.path);
    httpRequestDurationMicroseconds.labels(req.method, route, res.statusCode).observe(duration);
    totalHttpRequests.labels(req.method, route, res.statusCode).inc();
  });
  next();
};

module.exports = {
  register,
  metricsMiddleware,
  totalOrdersCreated
};
