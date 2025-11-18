const connectionService = require('../services/connectionService');

class ConnectionController {
  
  /**
   * Create a connection between two users
   * POST /api/connections
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Error handler
   */
  async createConnection(req, res, next) {
    try {
      const { userId1, userId2, relationshipType } = req.body;
      const result = await connectionService.createConnection(userId1, userId2, relationshipType);

      res.status(201).json({
        success: true,
        data: result,
        message: 'Connection created successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Remove connection between two users
   * DELETE /api/connections
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Error handler
   */
  async removeConnection(req, res, next) {
    try {
      const { userId1, userId2 } = req.body;
      await connectionService.removeConnection(userId1, userId2);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search users by degree of connection
   * GET /api/connections/:userId/degree/:degree
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Error handler
   */
  async searchUsersByDegree(req, res, next) {
    try {
      const { userId, degree } = req.params;
      const limit = parseInt(req.query.limit) || 50;

      const result = await connectionService.searchByDegree(userId, parseInt(degree), limit);

      res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ConnectionController();
