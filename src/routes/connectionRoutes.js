const express = require('express');
const router = express.Router();
const connectionController = require('../controllers/connectionController');

// Create and remove connections
router.post('/', connectionController.createConnection.bind(connectionController));
router.delete('/', connectionController.removeConnection.bind(connectionController));

// Search users by degree of connection
router.get('/:userId/degree/:degree', connectionController.searchUsersByDegree.bind(connectionController));

module.exports = router;
