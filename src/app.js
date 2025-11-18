const express = require('express');
const routes = require('./routes');
const { errorHandler, notFoundHandler } = require('./errors/errorHandler');

const app = express();

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Mount API routes
app.use('/api', routes);

// 404 Path handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

module.exports = app;
