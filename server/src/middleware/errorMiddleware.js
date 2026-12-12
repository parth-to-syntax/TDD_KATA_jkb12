export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message =
    err.isOperational && err.message ? err.message : 'Internal server error';

  if (statusCode >= 500) {
    console.error('Unhandled server error:', err);
  }

  res.status(statusCode).json({
    status: 'error',
    message,
  });
}
