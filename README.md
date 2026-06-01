# autoscript-be

## Tech stack

- **NestJS 11** (Express)
- **Prisma 7** with the `@prisma/adapter-pg` driver adapter
- **PostgreSQL**
- **JWT** auth (`@nestjs/jwt`) + `bcrypt`
- **class-validator** / **class-transformer** for DTO validation
- **pnpm** package manager

## Prerequisites

- Node.js 20+
- pnpm (`npm install -g pnpm`)
- A running PostgreSQL instance

## Environment variables

Create a `.env` file in the project root:

```bash
# Required
DATABASE_URL="postgresql://USER:PASSWORD@localhost:5432/autoscript_db?schema=public"
JWT_SECRET="change-me"
JWT_EXPIRES_IN="1d"
PORT="3000"
```

## How to run

```bash
# 1. Install dependencies
pnpm install

# 2. Generate the Prisma client
npx prisma generate

# 3. Apply database migrations
npx prisma migrate dev

# 4. Seed initial users + sample jobs
npx prisma db seed

# 5. Start the API
pnpm start:dev
```

The server listens on `http://localhost:3000` (or `PORT`).

## Seed accounts

| Role     | Email                  | Password   |
| -------- | ---------------------- | ---------- |
| ADMIN    | `admin@autoscript.io`  | `admin123` |
| REPORTER | `court@autoscript.io`  | `court123` |
| EDITOR   | `editor@autoscript.io` | `court123` |

The seed also creates 20 sample jobs across various statuses.

## Roles

`ADMIN`, `REPORTER`, `EDITOR`.

## Endpoints

### App & Health

| Method | Path      | Auth   | Description                         |
| ------ | --------- | ------ | ----------------------------------- |
| GET    | `/health` | Public | Service health (200 up / 503 down). |

### Auth

| Method | Path            | Auth   | Description                                                          |
| ------ | --------------- | ------ | -------------------------------------------------------------------- |
| POST   | `/auth/sign-in` | Public | Sign in with `{ email, password }`; returns `accessToken` + profile. |
| GET    | `/auth/me`      | Bearer | Current user's profile.                                              |

### Jobs

| Method | Path                    | Auth  | Description                                                                                                    |
| ------ | ----------------------- | ----- | -------------------------------------------------------------------------------------------------------------- |
| POST   | `/jobs`                 | ADMIN | Create a job. Body: `{ caseName, duration, location?, city? }`.                                                |
| GET    | `/jobs?page=1&limit=10` | ADMIN | List jobs (paginated, newest first).                                                                           |
| POST   | `/jobs/:jobId/assign`   | ADMIN | Assign a user. Body: `{ role: REPORTER\|EDITOR, userId }`. Reporter assignment also moves status → `ASSIGNED`. |
| PATCH  | `/jobs/:jobId`          | ADMIN | Partial update. Body: any of `{ caseName, duration, location, city, status }`.                                 |

### Reporters & Editors (assignment lookups)

| Method | Path                          | Auth  | Description                                                             |
| ------ | ----------------------------- | ----- | ----------------------------------------------------------------------- |
| GET    | `/reporter?location=PHYSICAL` | ADMIN | Available reporters. Optional `location` filter (`PHYSICAL`\|`REMOTE`). |
| GET    | `/editor?location=REMOTE`     | ADMIN | Available editors. Optional `location` filter (`PHYSICAL`\|`REMOTE`).   |

### Assignments (current user)

| Method | Path                        | Auth   | Description                                                                              |
| ------ | --------------------------- | ------ | ---------------------------------------------------------------------------------------- |
| GET    | `/assignment`               | Bearer | Jobs where the current user is the reporter or editor.                                   |
| POST   | `/assignment/:jobId/finish` | Bearer | Finish the caller's work: REPORTER → `TRANSCRIBED`, EDITOR → `REVIEWED`.                 |
| GET    | `/overview`                 | Bearer | Earnings overview from completed jobs: `{ role, completedCount, totalPayout, tasks[] }`. |

**Payout rules** (computed over `COMPLETED` jobs): reporters earn **2000 IDR × duration (minutes)** per job; editors earn a **flat 50000 IDR** per job.

## API collection

A Postman collection is available at [`postman/autoscript-be.postman_collection.json`](postman/autoscript-be.postman_collection.json). Import it, set the `baseUrl` variable, and run **Auth → Sign In** first to capture the access token automatically.
