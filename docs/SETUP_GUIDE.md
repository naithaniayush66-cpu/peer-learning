# Local Setup (Windows PowerShell)

## Requirements

- Java 25 and Maven 3.9+
- Node.js 22.13+ and npm 10+
- Docker Desktop with Compose, or PostgreSQL 17

## Start

```powershell
Set-Location E:\peer-learning-app
npm install
Copy-Item .env.example .env
# Edit .env and set a private JWT_SECRET and DATABASE_PASSWORD.
docker compose up -d postgres
npm run dev
```

Open `http://localhost:5173`. Spring API health is `http://localhost:8080/api/v1/health`; Swagger UI is `http://localhost:8080/docs`. The first API startup runs Flyway. The existing SQLite data is not imported automatically; see `MIGRATION_GUIDE.md`.

## Checks

```powershell
npm run build
npm run test:backend
npm run test --workspace client
```

The preserved implementation can be started with `npm run dev:legacy` (Express on 3000 and React on 5173). Ensure the new and legacy app are not both bound to the same configured ports.

## Environment

Copy `.env.example`; do not commit `.env`. New API values: `SERVER_PORT`, `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`, `JWT_SECRET`, `CLIENT_ORIGIN`, `COOKIE_SECURE`, and optional `TEACHER_ADMIN_KEY`. Legacy-only values include `PORT`, `DATABASE_PATH`, and `NODE_ENV`.
