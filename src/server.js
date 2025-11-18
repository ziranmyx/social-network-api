const app = require('./app');
const config = require('./config');
const neo4jConnection = require('./config/database');

const PORT = config.port;

// Connect to database and start server
const startServer = async () => {
  try {
    // Connect to Neo4j database
    console.log('Connecting to Neo4j...');
    await neo4jConnection.connect();

    // Start server
    const server = app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });

    // Cleanup resources on shutdown
    process.on('SIGTERM', async () => {
      server.close(async () => {
        await neo4jConnection.close();
        process.exit(0);
      });
    });

    process.on('SIGINT', async () => {
      server.close(async () => {
        await neo4jConnection.close();
        process.exit(0);
      });
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Start the server
startServer();
