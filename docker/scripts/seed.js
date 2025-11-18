const { v4: uuidv4 } = require('uuid');
const neo4jConnection = require('../../src/config/database');

// Generate UUIDs for users
const aliceId = uuidv4();
const bobId = uuidv4();
const charlieId = uuidv4();
const dianaId = uuidv4();
const eveId = uuidv4();

const sampleUsers = [
  {
    id: aliceId,
    email: 'alice@example.com',
    username: 'alice',
    firstName: 'Alice',
    lastName: 'Johnson',
    description: 'Med student who loves coffee and late-night study sessions'
  },
  {
    id: bobId,
    email: 'bob@example.com',
    username: 'bob',
    firstName: 'Bob',
    lastName: 'Smith',
    description: 'Cool dad of two, weekend BBQ master and craft beer enthusiast'
  },
  {
    id: charlieId,
    email: 'charlie@example.com',
    username: 'charlie',
    firstName: 'Charlie',
    lastName: 'Brown',
    description: 'Dog lover with 3 golden retrievers, hiking on weekends'
  },
  {
    id: dianaId,
    email: 'diana@example.com',
    username: 'diana',
    firstName: 'Diana',
    lastName: 'Prince',
    description: 'ER doctor saving lives by day, binge-watching Netflix by night'
  },
  {
    id: eveId,
    email: 'eve@example.com',
    username: 'eve',
    firstName: 'Eve',
    lastName: 'Davis',
    description: 'Yoga instructor and plant mom with 50+ houseplants'
  }
];

const sampleConnections = [
  { from: aliceId, to: bobId, type: 'friend' }, 
  { from: aliceId, to: charlieId, type: 'colleague' }, 
  { from: bobId, to: dianaId, type: 'friend' }, 
  { from: charlieId, to: dianaId, type: 'family' }, 
  { from: dianaId, to: eveId, type: 'friend' }, 
];

async function seed() {
  console.log('Starting database seedeing...');

  try {
    await neo4jConnection.connect();

    const session = neo4jConnection.getSession();

    try {
      // Clear existing data
      await session.run('MATCH (n) DETACH DELETE n');

      // Create users
      console.log('Creating users...');
      for (const user of sampleUsers) {
        await session.run(
          `CREATE (u:User {
            id: $id,
            email: $email,
            username: $username,
            firstName: $firstName,
            lastName: $lastName,
            description: $description,
            createdAt: datetime(),
            updatedAt: datetime()
          })`,
          user
        );
      }

      // Create connections
      console.log('Creating connections...');
      for (const conn of sampleConnections) {
        await session.run(
          `MATCH (u1:User {id: $from}), (u2:User {id: $to})
           CREATE (u1)-[r1:CONNECTED_TO {
             relationshipType: $type,
             createdAt: datetime()
           }]->(u2)
           CREATE (u2)-[r2:CONNECTED_TO {
             relationshipType: $type,
             createdAt: datetime()
           }]->(u1)`,
          conn
        );

        const fromUser = sampleUsers.find(u => u.id === conn.from);
        const toUser = sampleUsers.find(u => u.id === conn.to);
        console.log(`Connected: ${fromUser.username} and ${toUser.username} with relationship (${conn.type})`);
      }

      // Print user IDs for reference
      console.log('User IDs for testing:');
      sampleUsers.forEach(user => {
        console.log(`   • ${user.username}: ${user.id}`);
      });

    } finally {
      await session.close();
    }

  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  } finally {
    await neo4jConnection.close();
  }
}

// Run seed
seed();
