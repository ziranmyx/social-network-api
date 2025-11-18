/**
 * Global error handler
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal server error';

  console.error('Error encountered for api calls:', {
    message: err.message,
    stack: err.stack,
    code: err.code,
    timestamp: new Date().toISOString(),
    url: req.url,
    method: req.method,
  });

  // Database errors
  if (err.code) {
    switch (err.code) {
      case 'Neo.ClientError.Schema.ConstraintValidationFailed':
        statusCode = 409;
        message = 'Failed to insert duplicate entry';
        break;
      case 'Neo.ClientError.Statement.SyntaxError':
        statusCode = 500;
        message = 'Invalid database query';
        break;
      case 'ServiceUnavailable':
        statusCode = 503;
        message = 'Database is unavailable';
        break;
    }
  }

  // Service errors
  res.status(statusCode).json({
    success: false,
    error: {
      message,
      statusCode,
    },
  });
};

/**
 * Return 404 for undefined pathes
 */
const notFoundHandler = (req, res, next) => {
  res.status(404).json({
    success: false,
    error: {
      message: `Path ${req.originalUrl} not found`,
      statusCode: 404,
    },
  });
};

module.exports = { errorHandler, notFoundHandler };
