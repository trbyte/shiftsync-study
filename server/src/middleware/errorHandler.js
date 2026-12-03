// Logs the real error on the server and returns a generic message to the client.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  console.error(`[error] ${req.method} ${req.originalUrl}:`, err.message);
  if (err.detail) console.error(`        detail: ${err.detail}`);
  res.status(status).json({ error: status === 500 ? 'Internal server error' : err.message });
}

module.exports = errorHandler;
