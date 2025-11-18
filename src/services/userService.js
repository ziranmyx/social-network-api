const userDao = require('../dao/userDao');
const { NotFoundError, ValidationError, ConflictError } = require('../errors/CustomErrors');

class UserService {
  /**
   * Create a new user
   * @param {Object} userData - The user data to create
   * @returns {Object} - The created user object
   */
  async createUser(userData) {
    // Validate required fields
    const { email, username, firstName, lastName } = userData;

    if (!email || !username || !firstName || !lastName) {
      throw new ValidationError('Email, username, first name, and last name are required');
    }

    // Check duplicated email and user name
    const existingEmail = await userDao.findByEmail(email);
    if (existingEmail) {
      throw new ConflictError('Email already exists');
    }

    const existingUsername = await userDao.findByUsername(username);
    if (existingUsername) {
      throw new ConflictError('Username already exists');
    }

    // Create user
    const user = await userDao.createUser(userData);
    return user;
  }

  /**
   * Get user by ID
   * @param {string} userId - The ID of the user to retrieve
   * @returns {Object} - The user object
   */
  async getUserById(userId) {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    const user = await userDao.findById(userId);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  /**
   * Get user by username
   * @param {string} username - The username of the user to retrieve
   * @returns {Object} - The user object
   */
  async getUserByUsername(username) {
    if (!username) {
      throw new ValidationError('Username is required');
    }

    const user = await userDao.findByUsername(username);
    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }

  /**
   * Update user
   * @param {string} userId - The ID of the user to update
   * @param {Object} updateData - The data to update
   * @returns {Object} - The updated user object
   */
  async updateUser(userId, updateData) {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    const existingUser = await userDao.findById(userId);
    if (!existingUser) {
      throw new NotFoundError('User not found');
    }

    const updatedUser = await userDao.updateUser(userId, updateData);
    return updatedUser;
  }

  /**
   * Delete user
   * @param {string} userId - The ID of the user to delete
   */
  async deleteUser(userId) {
    if (!userId) {
      throw new ValidationError('User ID is required');
    }

    const deleted = await userDao.deleteUser(userId);

    if (deleted) {
      console.log(`User deleted: ${userId}`);
    } else {
      console.log(`User doesn't exist: ${userId}`);
    }
  }
}

module.exports = new UserService();
