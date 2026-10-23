# FIT AAJ API

Express 5 and Mongoose API for FIT AAJ. It uses MongoDB for user accounts and fitness records, hashes passwords with bcrypt, and returns a signed bearer token from registration and login.

## Run locally

See [the repository local setup](../LOCAL_SETUP.md) for MongoDB, environment variables, Vite proxy, and Docker Compose instructions.

The API requires:

- `MONGODB_URI` — MongoDB connection URI
- `JWT_SECRET` — random secret with at least 32 characters
- `PORT` — optional, defaults to `8080`
- `CORS_ORIGIN` — optional comma-separated allowlist

## Routes

Public:

- `GET /health` — API/database readiness
- `POST /api/auth/register` — `{ name, email, password }`
- `POST /api/auth/login` — `{ email, password }`

All remaining routes require `Authorization: Bearer <token>`:

- `POST /api/dashboard`; `GET /api/dashboard/:userId`
- `POST /api/exercises`; `GET /api/exercises/user/:userId`; `GET /api/exercises/user/:userId/date/:date`; `DELETE /api/exercises/:id`
- `POST /api/diet`; `GET /api/diet/user/:userId`; `GET /api/diet/user/:userId/date/:date`; `DELETE /api/diet/:id`
- `POST /api/goals`; `GET /api/goals/user/:userId`; `PUT /api/goals/:id/toggle`; `DELETE /api/goals/:id`

The authenticated account owns each requested user ID and record; cross-account access is rejected.

## Tests

```powershell
npm install
npm test
```
