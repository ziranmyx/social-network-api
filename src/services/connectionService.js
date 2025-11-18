const connectionDao = require('../dao/connectionDao');
const { NotFoundError, ValidationError } = require('../errors/CustomErrors');

class ConnectionService {
  /**
   * Create a connection between two users
   * @param {string} userId1 - The ID of the first user
   * @param {string} userId2 - The ID of the second user
   * @param {string} relationshipType - The type of relationship (friend, colleague, family, other)
   * @returns {Object} - The connection result with both users and relationship
   */
  async createConnection(userId1, userId2, relationshipType = 'friend') {
    if (!userId1 || !userId2) {
      throw new ValidationError('Both user IDs are required');
    }

    if (userId1 === userId2) {
      throw new ValidationError('Cannot connect user to himself');
    }

    // Validate relationship type
    const validTypes = ['friend', 'colleague', 'family', 'other'];
    if (!validTypes.includes(relationshipType)) {
      throw new ValidationError(`Invalid relationship type. Must be one of: ${validTypes.join(', ')}`);
    }

    const result = await connectionDao.createConnection(userId1, userId2, relationshipType);

    if (!result) {
      throw new NotFoundError('One or both users not found');
    }

    return result;
  }

  /**
   * Remove connection between two users (idempotent)
   * @param {string} userId1 - The ID of the first user
   * @param {string} userId2 - The ID of the second user
   */
  async removeConnection(userId1, userId2) {
    if (!userId1 || !userId2) {
      throw new ValidationError('Both user IDs are required');
    }

    const removed = await connectionDao.removeConnection(userId1, userId2);

    if (removed) {
      console.log(`Connection removed: ${userId1} <-> ${userId2}`);
    } else {
      console.log(`Connection doesn't exist: ${userId1} <-> ${userId2}`);
    }
  }

  /**
   * Search users by degree of connection
   * @param {string} userId - The ID of the user to search from
   * @param {number} degree - The degree of connection (1-3)
   * @param {number} limit - The maximum number of users to return
   * @returns {Object} - Object containing users array, degree, and total count
   */
  async searchByDegree(userId, degree, limit = 50) {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    if (!degree || degree < 1 || degree > 3) {
      throw new ValidationError('Degree must be between 1 and 3');
    }

    const users = await connectionDao.searchByDegree(userId, degree, limit);

    return {
      users,
      degree,
      total: users.length,
    };
  }
}

module.exports = new ConnectionService();
