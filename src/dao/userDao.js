const { v4: uuidv4 } = require('uuid');
const neo4j = require('neo4j-driver');
const neo4jConnection = require('../config/database');

class UserDao {
  /**
   * Create a new user
   * @param {Object} userData - The user data to create
   * @returns {Object} - The created user object
   */
  async createUser(userData) {
    const session = neo4jConnection.getSession();
    try {
      const { email, username, firstName, lastName, description } = userData;
      const id = uuidv4();

      const result = await session.run(
        `CREATE (u:User {
          id: $id,
          email: $email,
          username: $username,
          firstName: $firstName,
          lastName: $lastName,
          description: $description,
          createdAt: datetime(),
          updatedAt: datetime()
        })
        RETURN u`,
        { id, email, username, firstName, lastName, description }
      );

      const user = result.records[0].get('u').properties;
      return neo4jConnection.toNativeTypes(user);
    } finally {
      await session.close();
    }
  }

  /**
   * Find user by ID
   * @param {string} userId - The ID of the user to find
   * @returns {Object|null} - The user object or null if not found
   */
  async findById(userId) {
    const session = neo4jConnection.getSession();
    try {
      const result = await session.run(
        'MATCH (u:User {id: $userId}) RETURN u',
        { userId }
      );

      if (result.records.length === 0) {
        return null;
      }

      const user = result.records[0].get('u').properties;
      return neo4jConnection.toNativeTypes(user);
    } finally {
      await session.close();
    }
  }

  /**
   * Find user by email
   * @param {string} email - The email of the user to find
   * @returns {Object|null} - The user object or null if not found
   */
  async findByEmail(email) {
    const session = neo4jConnection.getSession();
    try {
      const result = await session.run(
        'MATCH (u:User {id: $email}) RETURN u',
        { email }
      );

      if (result.records.length === 0) {
        return null;
      }

      const user = result.records[0].get('u').properties;
      return neo4jConnection.toNativeTypes(user);
    } finally {
      await session.close();
    }
  }

  /**
   * Find user by username
   * @param {string} username - The username of the user to find
   * @returns {Object|null} - The user object or null if not found
   */
  async findByUsername(username) {
    const session = neo4jConnection.getSession();
    try {
      const result = await session.run(
        'MATCH (u:User {id: $username}) RETURN u',
        { username }
      );

      if (result.records.length === 0) {
        return null;
      }

      const user = result.records[0].get('u').properties;
      return neo4jConnection.toNativeTypes(user);
    } finally {
      await session.close();
    }
  }

  /**
   * Update user
   * @param {string} userId - The ID of the user to update
   * @param {Object} updateData - The data to update
   * @returns {Object|null} - The updated user object or null if not found
   */
  async updateUser(userId, updateData) {
    const session = neo4jConnection.getSession();
    try {
      const allowedFields = ['firstName', 'lastName', 'description'];
      const updates = {};

      for (const field of allowedFields) {
        if (updateData[field] !== undefined) {
          updates[field] = updateData[field];
        }
      }

      if (Object.keys(updates).length === 0) {
        return await this.findById(userId);
      }

      const setClause = Object.keys(updates)
        .map(key => `u.${key} = $${key}`)
        .join(', ');

      const result = await session.run(
        `MATCH (u:User {id: $userId})
         SET ${setClause}, u.updatedAt = datetime()
         RETURN u`,
        { userId, ...updates }
      );

      if (result.records.length === 0) {
        return null;
      }

      const user = result.records[0].get('u').properties;
      return neo4jConnection.toNativeTypes(user);
    } finally {
      await session.close();
    }
  }

  /**
   * Delete user
   * @param {string} userId - The ID of the user to delete
   * @returns {boolean} - True if user was deleted, false otherwise
   */
  async deleteUser(userId) {
    const session = neo4jConnection.getSession();
    try {
      const result = await session.run(
        `MATCH (u:User {id: $userId})
         DETACH DELETE u
         RETURN count(u) as deletedCount`,
        { userId }
      );

      const deletedCount = result.records[0].get('deletedCount').toNumber();
      return deletedCount > 0;
    } finally {
      await session.close();
    }
  }
}

module.exports = new UserDao();
