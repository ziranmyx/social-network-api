const userService = require('../services/userService');

class UserController {

  /**
   * Create a new user
   * POST /api/users
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Error handler
   */
  async createUser(req, res, next) {
    try {
      const userData = req.body;
      const user = await userService.createUser(userData);

      res.status(201).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user by ID
   * GET /api/users/:id
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Error handler
   */
  async getUserById(req, res, next) {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(id);

      res.status(200).json({
        success: true,
        data: user,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user
   * PUT /api/users/:id
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Error handler
   */
  async updateUser(req, res, next) {
    try {
      const { id } = req.params;
      const updateData = req.body;
      const user = await userService.updateUser(id, updateData);

      res.status(200).json({
        success: true,
        data: user
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete user
   * DELETE /api/users/:id
   * @param {Object} req - Request object
   * @param {Object} res - Response object
   * @param {Function} next - Error handler
   */
  async deleteUser(req, res, next) {
    try {
      const { id } = req.params;
      await userService.deleteUser(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new UserController();
