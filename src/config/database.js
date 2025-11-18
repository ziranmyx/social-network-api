const neo4j = require('neo4j-driver');
require('dotenv').config();

class Neo4jConnection {
  constructor() {
    this.driver = null;
  }

  async connect() {
    try {
      const uri = process.env.NEO4J_URI || 'bolt://localhost:7687';
      const username = process.env.NEO4J_USERNAME || 'neo4j';
      const password = process.env.NEO4J_PASSWORD || 'password123';

      this.driver = neo4j.driver(
        uri,
        neo4j.auth.basic(username, password)
      );

      // Verify connectivity
      await this.driver.verifyConnectivity();
      console.log('Connected to Neo4j successfully');

      // Create constraints and indexes
      await this.createConstraintsAndIndexes();
    } catch (error) {
      console.error('Failed to connect to Neo4j:', error);
      throw error;
    }
  }

  async createConstraintsAndIndexes() {
    const session = this.getSession();
    try {
      // Create unique constraint on User.id
      await session.run(
        'CREATE CONSTRAINT unique_user_id IF NOT EXISTS FOR (u:User) REQUIRE u.id IS UNIQUE'
      );

      // Create unique constraint on User.email
      await session.run(
        'CREATE CONSTRAINT unique_user_email IF NOT EXISTS FOR (u:User) REQUIRE u.email IS UNIQUE'
      );

      // Create unique constraint on User.username
      await session.run(
        'CREATE CONSTRAINT unique_user_username IF NOT EXISTS FOR (u:User) REQUIRE u.username IS UNIQUE'
      );

      // Create index on User.createdAt for sorting
      await session.run(
        'CREATE INDEX user_created_at IF NOT EXISTS FOR (u:User) ON (u.createdAt)'
      );

      console.log('Constraints and indexes werecreated successfully');
    } catch (error) {
      console.error('Error creating constraints and indexes:', error);
    } finally {
      await session.close();
    }
  }

  getSession(database = 'neo4j') {
    if (!this.driver) {
      throw new Error('Neo4j driver is not initialized.');
    }
    return this.driver.session({ database });
  }

  async close() {
    if (this.driver) {
      await this.driver.close();
      console.log('Neo4j connection closed');
    }
  }

  // Helper method to convert Neo4j types to JavaScript types
  toNativeTypes(obj) {
    // Convert Neo4j DateTime to Unix timestamp (milliseconds)
    if (neo4j.isDateTime(obj) || neo4j.isDate(obj) || neo4j.isLocalDateTime(obj)) {
      return obj.toStandardDate().getTime();
    }

    // Convert Neo4j Integer to JavaScript number
    if (neo4j.isInt(obj)) {
      return obj.toNumber();
    }

    if (Array.isArray(obj)) {
      return obj.map(item => this.toNativeTypes(item));
    }

    if (obj !== null && typeof obj === 'object') {
      const newObj = {};
      for (const key in obj) {
        newObj[key] = this.toNativeTypes(obj[key]);
      }
      return newObj;
    }

    return obj;
  }
}

const neo4jConnection = new Neo4jConnection();
module.exports = neo4jConnection;
