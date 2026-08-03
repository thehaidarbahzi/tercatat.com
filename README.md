# Tercatat API

A task and financial tracking API built with Node.js, Express, TypeScript, and MySQL.

## Prerequisites

- Node.js >= 20
- pnpm >= 11
- MySQL 8.4 (or Docker)

## Quick Start

### 1. Clone and install

```bash
git clone <repo-url>
cd tercatat.com
pnpm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and set your database credentials, JWT secret, and server port.

### 3. Start MySQL (Docker)

```bash
docker compose up -d
```

The `compose.yaml` in the project root starts a MySQL 8.4 instance.

### 4. Run the server

```bash
pnpm dev
```

Server starts on `http://localhost:3000`.

### 5. API is live

- Root: `GET /`
- API: `GET /api/v1/`

## Project Structure

```
src/
├── app.ts              # Express app setup
├── index.ts            # Entry point
├── config/             # Environment configuration
│   └── index.ts
├── db/                 # Database connection & schema
│   ├── connection.ts
│   └── schema.sql
├── types/              # TypeScript interfaces
│   └── index.ts
├── schemas/            # Zod validation schemas
│   └── index.ts
├── middleware/         # Express middleware
│   ├── auth.ts         # JWT auth + requireAuth
│   ├── errorHandler.ts # Error handling
│   └── validate.ts     # Request body validation
├── utils/              # Utilities
│   ├── pagination.ts
│   ├── jwt.ts
│   ├── logger.ts
│   └── email.ts         # SMTP email sending
├── services/           # Business logic (DB queries)
│   ├── user.service.ts
│   ├── magicToken.service.ts  # Magic token lifecycle
│   ├── task.service.ts
│   ├── finance.service.ts
│   └── log.service.ts
├── controllers/        # HTTP request handlers
│   ├── auth.controller.ts
│   ├── task.controller.ts
│   ├── finance.controller.ts
│   └── log.controller.ts
├── routes/             # API route definitions
│   ├── auth.routes.ts
│   ├── task.routes.ts
│   ├── finance.routes.ts
│   ├── log.routes.ts
│   └── index.ts
└── openapi.yaml        # OpenAPI 3.0 specification
```

## API Overview

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/request-magic-link` | Request a magic login link (sent to email) |
| POST | `/api/v1/auth/magic-login` | Exchange magic token for JWT |
| GET | `/api/v1/users/me` | Get authenticated user profile |

### Tasks

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/tasks` | List tasks (supports `?status=`, `?dueDate=`, pagination) |
| POST | `/api/v1/tasks` | Create a new task |
| GET | `/api/v1/tasks/:id` | Get a specific task |
| PATCH | `/api/v1/tasks/:id` | Update a task |
| DELETE | `/api/v1/tasks/:id` | Delete a task |

### Finances

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/finances` | List financial transactions |
| POST | `/api/v1/finances` | Create a transaction |
| GET | `/api/v1/finances/summary` | Get income/expense/balance summary |
| GET | `/api/v1/finances/:id` | Get a specific transaction |
| PATCH | `/api/v1/finances/:id` | Update a transaction |
| DELETE | `/api/v1/finances/:id` | Delete a transaction |

### Activity Logs

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/logs` | List agency/activity logs |

## Authentication Flow

1. **Request a magic link**: Send the user's email to get a time-limited magic link (valid 15 min, single-use):
   ```bash
   curl -X POST http://localhost:3000/api/v1/auth/request-magic-link \
     -H "Content-Type: application/json" \
     -d '{"email": "user@example.com"}'
   ```
   Response (dev mode, when SMTP not configured):
   ```json
   {
     "message": "If the email exists, a magic link has been sent.",
     "magic_link": "http://localhost:3000/auth/callback?token=abc123"
   }
   ```
   In production (SMTP configured), the link is emailed and `magic_link` is `null`.

2. **Exchange token for JWT**: Use the token from the magic link:
   ```bash
   curl -X POST http://localhost:3000/api/v1/auth/magic-login \
     -H "Content-Type: application/json" \
     -d '{"token": "abc123"}'
   ```

3. **Use the JWT** on protected endpoints:
   ```bash
   curl http://localhost:3000/api/v1/tasks \
     -H "Authorization: Bearer <your-jwt-token>"
   ```

## Pagination

All list endpoints accept `page` and `limit` query parameters:

- `page` — current page (default: 1)
- `limit` — items per page (default: 20, max: 100)

Response format:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | 3000 | Server port |
| `DB_HOST` | localhost | Database host |
| `DB_PORT` | 3306 | Database port |
| `DB_USER` | user | Database user |
| `DB_PASSWORD` | — | Database password |
| `DB_NAME` | tercatat_db | Database name |
| `JWT_SECRET` | `dev-secret-change-me` | JWT signing secret |
| `JWT_EXPIRES_IN` | 24h | JWT expiration |
| `DEFAULT_PAGE_SIZE` | 20 | Default items per page |
| `MAX_PAGE_SIZE` | 100 | Maximum items per page |
| `MAGIC_TOKEN_EXPIRY` | 900 | Magic token expiry in seconds (15 min) |
| `APP_URL` | `http://localhost:3000` | App URL for magic link construction |
| `SMTP_HOST` | (empty) | SMTP host (leave empty for dev mode) |
| `SMTP_PORT` | 587 | SMTP port |
| `SMTP_SECURE` | false | Use TLS for SMTP |
| `SMTP_USER` | (empty) | SMTP username |
| `SMTP_PASS` | (empty) | SMTP password |
| `EMAIL_FROM` | `noreply@tercatat.com` | Sender email address |

## Development

```bash
pnpm dev          # Start with tsx (hot reload not included)
pnpm typecheck    # Type check with TypeScript
```

## OpenAPI

The full API specification is available in [`openapi.yaml`](openapi.yaml). You can import it into tools like [Swagger UI](https://petstore.swagger.io/) or [Redoc](https://redoc.ly/).

## License

ISC
