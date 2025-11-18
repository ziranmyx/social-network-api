const express = require('express');
const router = express.Router();
const userRoutes = require('./userRoutes');
const connectionRoutes = require('./connectionRoutes');

// Mount routes
router.use('/users', userRoutes);
router.use('/connections', connectionRoutes);

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Social Network API is running',
  });
});

module.exports = router;
