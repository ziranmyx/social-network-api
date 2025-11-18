# Social Network API

A REST API for managing users and their social connections using Neo4j & Nodejs.

## Project structure

```
src/
├── config/         # Database configuration
├── dao/            # Database interaction
├── services/       # Business logics
├── controllers/    # HTTP handlers
├── routes/         # API routes
├── errors/         # Error handling
└── docker/         # Local docker configuration
```

## Quick Start with Docker

1. Navigate to the project docker directory:
```bash
cd social-network-api/docker
```

2. Start the services:
```bash
docker-compose up -d
```

3. Seed the database with sample data:
```bash
docker exec social-network-api npm run seed
```

4. The API will be available at `http://localhost:3000/api`


5. Stop the services and remove all resources:
```bash
docker-compose down -v
```

6. Check service logs:
```bash
docker logs  social-network-api  
```


## Sample Data

The seed script creates 5 users with the following connections:

```
Connected: alice and bob with relationship (friend)
Connected: alice and charlie with relationship (colleague)
Connected: bob and diana with relationship (friend)
Connected: charlie and diana with relationship (family)
Connected: diana and eve with relationship (friend)
User IDs for testing:
   • alice: f73719a1-8cc2-45b3-8d79-151450a633bc
   • bob: f077b038-ba9a-47f2-ba7c-b3681e7f77e8
   • charlie: 1fc97d98-f66b-4b61-a540-a881f30d2f93
   • diana: c576e4da-7167-4dea-baf9-c295a49e4eb5
   • eve: a8be6c31-9527-4fec-9416-c7b6e315fb91
```

## APIs

### Healthcheck

```http
GET /api/health
```

### Users

#### Create User
```http
POST /api/users
Content-Type: application/json

{
  "email": "ava@example.com",
  "username": "avama",
  "firstName": "Ava",
  "lastName": "Ma",
  "description": "Software engineer"
}
```

#### Get User by ID
```http
GET /api/users/:id
```

#### Update User
```http
PUT /api/users/:id
Content-Type: application/json

{
  "firstName": "Ava_update",
  "lastName": "Ma_update"
  "description": "Updated description"
}
```

#### Delete User
```http
DELETE /api/users/:id
```

### Connections

#### Create Connection
```http
POST /api/connections
Content-Type: application/json

{
  "userId1": "user-1",
  "userId2": "user-2",
  "relationshipType": "friend"
}
```
**Note:** `relationshipType` defaults to "friend". Valid values: `friend`, `colleague`, `family`, `other`

#### Remove Connection
```http
DELETE /api/connections
Content-Type: application/json

{
  "userId1": "user-1",
  "userId2": "user-2"
}
```

#### Search Users by Connection Degree
```http
GET /api/connections/:userId/degree/:degree?limit=50
```
Returns list of users at with N degrees relationship from the given user (1-3)