const neo4j = require('neo4j-driver');
const neo4jConnection = require('../config/database');

class ConnectionDao {
  
  /**
   * Create a bidirectional connection between two users
   * @param {string} userId1 - The ID of the first user
   * @param {string} userId2 - The ID of the second user
   * @param {string} relationshipType - The type of relationship (friend, colleague, family, other)
   * @returns {Object|null} - The connection result with users, or null if any user is not found
   */
  async createConnection(userId1, userId2, relationshipType = 'friend') {
    const session = neo4jConnection.getSession();
    try {
      const result = await session.run(
        `MATCH (u1:User {id: $userId1}), (u2:User {id: $userId2})
         WHERE u1 <> u2
         MERGE (u1)-[r1:CONNECTED_TO]->(u2)
         MERGE (u2)-[r2:CONNECTED_TO]->(u1)
         ON CREATE SET r1.createdAt = datetime(), r1.relationshipType = $relationshipType,
                      r2.createdAt = datetime(), r2.relationshipType = $relationshipType
         RETURN u1, u2, r1`,
        { userId1, userId2, relationshipType }
      );

      if (result.records.length === 0) {
        return null;
      }

      const record = result.records[0];
      return {
        user1: neo4jConnection.toNativeTypes(record.get('u1').properties),
        user2: neo4jConnection.toNativeTypes(record.get('u2').properties),
        relationship: neo4jConnection.toNativeTypes(record.get('r1').properties),
      };
    } finally {
      await session.close();
    }
  }

  /**
   * Remove a connection (bidirectional)
   * @param {string} userId1 - The ID of the first user
   * @param {string} userId2 - The ID of the second user
   * @returns {boolean} - True if connection was removed, false otherwise
   */
  async removeConnection(userId1, userId2) {
    const session = neo4jConnection.getSession();
    try {
      const result = await session.run(
        `MATCH (u1:User {id: $userId1})-[r:CONNECTED_TO]-(u2:User {id: $userId2})
         DELETE r
         RETURN count(r) as deletedCount`,
        { userId1, userId2 }
      );

      const deletedCount = result.records[0].get('deletedCount').toNumber();
      return deletedCount > 0;
    } finally {
      await session.close();
    }
  }

  /**
   * Search users by Nth degree connections
   * @param {string} userId - The ID of the user to search from
   * @param {number} degree - The degree of connection (1-3)
   * @param {number} limit - The maximum number of users to return
   * @returns {Array} - Array of users with given degree
   */
  async searchByDegree(userId, degree, limit = 50) {
    const session = neo4jConnection.getSession();
    try {
      const result = await session.run(
        `MATCH path = (u:User {id: $userId})-[:CONNECTED_TO*${degree}]-(friend:User)
         WHERE friend.id <> $userId
         AND length(path) = $degree
         WITH DISTINCT friend
         RETURN friend
         ORDER BY friend.username
         LIMIT $limit`,
        {
          userId,
          degree: neo4j.int(degree),
          limit: neo4j.int(limit)
        }
      );

      return result.records.map(record => {
        return neo4jConnection.toNativeTypes(record.get('friend').properties);
      });
    } finally {
      await session.close();
    }
  }
}

module.exports = new ConnectionDao();
