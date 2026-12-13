/**
 * Central error handler. Routes pass errors here with next(err);
 * the response stays JSON and never leaks stack traces in production.
 */
export function errorHandler(err, _req, res, _next) {
  const status = err.statusCode || err.status || 500;
  const message =
    status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';

  if (status >= 500) {
    console.error(err);
  }

  res.status(status).json({ error: message });
}

/** Fallback for unmatched routes. */
export function notFoundHandler(_req, res) {
  res.status(404).json({ error: 'Route not found' });
}
