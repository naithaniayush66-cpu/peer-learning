# Project Overview

## Scope and status
Peer Learning is a campus peer-learning app in `E:\peer-learning-app`. It is a JavaScript monorepo with a React/Vite browser client, Express REST API, and SQLite persistence. This document records a read-only audit; the original app and `server/data/peer-learning.sqlite` remain the source of truth during modernization.

## Runtime architecture
- Client: React 18, JavaScript/JSX, Vite 5, React Router 6, Lucide React, custom CSS.
- API: Node 24-compatible Express 4, Zod validation, bcryptjs, JWT cookie sessions, Helmet, CORS, Express Rate Limit.
- Database: SQLite using Node's built-in `node:sqlite`, WAL mode, foreign keys enabled; schema is created imperatively at API startup.
- Workspace scripts use npm workspaces and concurrently. Development Vite proxy forwards `/api` to `localhost:3000`.
- `E:\peer-learning-app` has no `.git` repository. No project-local automated test files were found.

## User-facing routes
Public: `/`, `/login`, `/register`.
Authenticated: `/dashboard`, `/discover`, `/teachers`, `/sessions`, `/teacher`, `/profile`, `/settings` (settings reuses the profile editor).

## Existing flow
The browser's shared `request()` helper sends same-origin `/api` fetches with credentials. AuthProvider restores the HTTP-only cookie through `/auth/me`, and protected routes are gated by auth state. Express routes validate inputs, execute SQL, and return JSON. The project is compact but concentrates routes, validation, authentication, and feature logic in `server/src/index.js`.

## Database inventory
Read-only inspection of the current SQLite database found tables `users` (9 rows), `sessions` (4), `connections` (0), `teacher_applications` (0), `assessment_attempts` (0), and `teacher_reviews` (0). The four sessions and nine users must be retained by any migration. See `DATABASE_ANALYSIS.md`.

## Environment and local tooling observed
Node v24.12.0, Java 25, Maven 3.9.14 are available. `.env.example` defines server, cookie, origin, and teacher moderation settings; actual `.env` values were not read into this audit and must never be documented. No build/test was run as part of the read-only audit.

## Risks and boundaries
- Treat the SQLite database as valuable user data. Export/copy it before migration; never point a migration process at the original for writes.
- Current fallback JWT secret is development-only and production startup enforces a 32-character secret.
- The documented demo credentials are unsuitable for public deployment; seeded users are development fixtures.
- No Git history exists at this path, so create a verified backup before source edits.
- The app has no automated tests, versioned schema history, or documented data import/export tooling.
- The user requested a Spring Boot migration. Keep the React client/design; replace API integration incrementally and retain the old Express app until parity and data validation are proven.
