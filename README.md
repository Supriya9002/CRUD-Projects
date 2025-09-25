# Nest.js Backend Assignment

A minimal Nest.js API implementing:
- PostgreSQL with TypeORM
- CRUD endpoints (Items)
- Authentication with JWT (signup/login)
- Authorization (user can operate only on own items)
- Validation and error handling
- Unit tests (Jest) with mocked repositories

## Prerequisites
- Node.js 18+
- PostgreSQL 13+

## Setup
1. Install dependencies:
   npm install

2. Configure environment:
   - Copy .env.example to .env and set values

3. Database:
   - Ensure the Postgres database in .env exists (or use a superuser to allow TypeORM to create DB/tables).
   - By default, TypeORM will run migrations synchronously via synchronize=true (development). For production, disable it.

## Run
- Development:
  npm run start:dev

- Production build:
  npm run build
  npm start

App runs on http://localhost:${PORT or 3000}

## API Overview
- POST /auth/signup { username, password }
- POST /auth/login { username, password } => { access_token }
- GET /users/me (Authorization: Bearer <token>)
- Items (Authorization required):
  - POST /items { title, description? }
  - GET /items
  - GET /items/:id
  - PATCH /items/:id { title?, description? }
  - DELETE /items/:id

## Tests
- Run unit tests:
  npm test

These unit tests mock TypeORM repositories and JWT, so a real DB is not required for test execution.

## Notes
- Uses global ValidationPipe to validate DTOs.
- Uses bcrypt for password hashing.
- JWT payload contains userId and username.

# Nest.js Backend Assignment

A minimal Nest.js API implementing:
- PostgreSQL with TypeORM
- CRUD endpoints (Items)
- Authentication with JWT (signup/login)
- Authorization (user can operate only on own items)
- Validation and error handling
- Unit tests (Jest) with mocked repositories

## Prerequisites
- Node.js 18+
- PostgreSQL 13+

## Setup
1. Install dependencies:
   npm install

2. Configure environment:
   - Copy .env.example to .env and set values

3. Database:
   - Ensure the Postgres database in .env exists (or use a superuser to allow TypeORM to create DB/tables).
   - By default, TypeORM will run migrations synchronously via synchronize=true (development). For production, disable it.

## Run
- Development:
  npm run start:dev

- Production build:
  npm run build
  npm start

App runs on http://localhost:${PORT or 3000}

## API Overview
- POST /auth/signup { username, password }
- POST /auth/login { username, password } => { access_token }
- GET /users/me (Authorization: Bearer <token>)
- Items (Authorization required):
  - POST /items { title, description? }
  - GET /items
  - GET /items/:id
  - PATCH /items/:id { title?, description? }
  - DELETE /items/:id

## Tests
- Run unit tests:
  npm test

These unit tests mock TypeORM repositories and JWT, so a real DB is not required for test execution.

## Notes
- Uses global ValidationPipe to validate DTOs.
- Uses bcrypt for password hashing.
- JWT payload contains userId and username.

---

## Testing with Postman (All APIs + request bodies)

Base URL
- Local: http://localhost:3000

General
- Content-Type: application/json for all requests with a body.
- For protected routes, set header: Authorization: Bearer <access_token>

1) Auth: Signup
- Method: POST
- URL: /auth/signup
- Body (raw JSON):
  {
    "username": "john_doe",
    "password": "passw0rd1"
  }
- Notes:
  - username: 3-30 chars.
  - password: 6-80 chars, must contain at least one letter and one number.

2) Auth: Login
- Method: POST
- URL: /auth/login
- Body (raw JSON):
  {
    "username": "john_doe",
    "password": "passw0rd1"
  }
- Success response (200):
  {
    "access_token": "<JWT_TOKEN>"
  }
- Use this access_token as a Bearer token for the endpoints below.

3) Users: Me (get current user)
- Method: GET
- URL: /users/me
- Headers:
  - Authorization: Bearer <JWT_TOKEN>
- Body: none

4) Items: Create
- Method: POST
- URL: /items
- Headers:
  - Authorization: Bearer <JWT_TOKEN>
- Body (raw JSON):
  {
    "title": "My first item",
    "description": "Optional description up to 500 chars"
  }
- Field rules:
  - title: required, 1-100 chars
  - description: optional, up to 500 chars

5) Items: List all (for current user)
- Method: GET
- URL: /items
- Headers:
  - Authorization: Bearer <JWT_TOKEN>
- Body: none

6) Items: Get by id
- Method: GET
- URL: /items/:id
  Example: /items/9f4c1b2a-1234-5678-9abc-def012345678
- Headers:
  - Authorization: Bearer <JWT_TOKEN>
- Body: none

7) Items: Update
- Method: PATCH
- URL: /items/:id
- Headers:
  - Authorization: Bearer <JWT_TOKEN>
- Body (raw JSON) — any of the fields:
  {
    "title": "Updated title",
    "description": "Updated optional description"
  }

8) Items: Delete
- Method: DELETE
- URL: /items/:id
- Headers:
  - Authorization: Bearer <JWT_TOKEN>
- Body: none

Postman Tips
- Create a Postman collection and set a collection variable baseUrl = http://localhost:3000.
- For authorization, after logging in, save the access_token as a collection variable (token) and set collection-level Authorization type to Bearer Token with value {{token}}.
- Example Postman pre-request script to apply token automatically:
  pm.request.headers.upsert({ key: 'Authorization', value: 'Bearer ' + pm.collectionVariables.get('token') });

Example cURL (optional)
- Signup:
  curl -X POST http://localhost:3000/auth/signup \
    -H 'Content-Type: application/json' \
    -d '{"username":"john_doe","password":"passw0rd1"}'

- Login:
  curl -X POST http://localhost:3000/auth/login \
    -H 'Content-Type: application/json' \
    -d '{"username":"john_doe","password":"passw0rd1"}'

- Create item:
  curl -X POST http://localhost:3000/items \
    -H 'Content-Type: application/json' \
    -H 'Authorization: Bearer <JWT_TOKEN>' \
    -d '{"title":"My first item","description":"Optional description"}'


## Troubleshooting: Database connection (ECONNREFUSED 127.0.0.1:5432)

This error means the app cannot reach PostgreSQL at the host/port specified in your environment (.env).

Checklist:
- Ensure PostgreSQL is running locally and listening on 5432.
- Verify credentials in .env (DB_HOST, DB_PORT, DB_USERNAME, DB_PASSWORD, DB_NAME).
- If you use Docker, ensure the container is up and healthy.
- Confirm you can connect manually, e.g.:
  psql -h localhost -p 5432 -U postgres -d nest_assignment

Quick start with Docker (recommended for local dev):
1) Copy .env.example to .env (or ensure .env exists):
   cp .env.example .env
2) Start Postgres:
   npm run db:up
3) Watch DB status:
   npm run db:ps
   npm run db:logs
4) Start the API:
   npm run start:dev

Defaults used by docker-compose.yml:
- POSTGRES_USER: postgres
- POSTGRES_PASSWORD: postgres
- POSTGRES_DB: nest_assignment
- Port: 5432 on localhost

If you change DB_PORT in .env, docker-compose will expose that port accordingly.

Notes:
- In development, TypeORM synchronize=true will auto-create tables. Disable in production.
- If you already have a local Postgres on 5432, either stop it or change DB_PORT in .env and update your local instance accordingly.
