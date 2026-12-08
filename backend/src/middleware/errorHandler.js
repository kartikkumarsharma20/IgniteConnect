const ApiError = require('../utils/ApiError');

/**
 * Central Express error handler returning standard IgniteHub error format.
 */
function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let errorDetail = err.error || null;

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const fields = Object.keys(err.keyValue || {}).join(', ');
    message = fields ? `Duplicate value for ${fields}` : 'Duplicate record';
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'File size exceeds the 10MB limit';
  } else if (!(err instanceof ApiError)) {
    if (process.env.NODE_ENV !== 'production') {
      errorDetail = err.message;
    }
    if (statusCode === 500) {
      message = 'Internal server error';
    }
  }

  return res.status(statusCode).json({
    success: false,
    message,
    error: errorDetail,
  });
}

module.exports = errorHandler;
