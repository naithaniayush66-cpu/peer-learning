# Peer Learning

A campus peer-learning app for finding study partners, sharing strengths, and organizing peer-led sessions. This project builds on the visual language of the `peer-learning.zip` reference while adding a separate API and persistent database.

For the original project history, see [PROJECT_JOURNEY.md](./PROJECT_JOURNEY.md). Modernization audit and architecture documents are in [`docs/`](./docs/).

## Preview

Run `docker compose up -d postgres` and `npm run dev`; open `http://localhost:5173`. Spring API health is at `http://localhost:8080/api/v1/health`, with OpenAPI UI at `http://localhost:8080/docs`. The old Express health endpoint remains available in legacy mode.

## Features

- Responsive landing page and student registration/sign-in
- Secure password hashing, rate-limited authentication, and signed HTTP-only session cookies
- Student profile and study preferences with persisted edits
- Searchable peer directory with subject and semester filters
- Peer study requests
- Incoming/outgoing peer request inbox with accept and decline actions
- Host, browse, join, and cancel study sessions
- Teacher applications with topic experience, availability, language, teaching mode, and optional LinkedIn profile link
- Fixed topic assessment question bank with server-side scoring, three-attempt limits, and assessment history
- Manual administrator workflow for application decisions and identity verification; a LinkedIn URL never implies verification
- Teacher discovery for provisionally approved or verified applicants, with topic filtering and transparent match context
- Dashboard statistics and student-specific upcoming sessions
- Flyway-managed PostgreSQL schema; development fixtures remain isolated to the legacy SQLite service
- API validation, consistent JSON errors, security headers, and configurable origins

## Stack and architecture

- **Client:** React 18, JavaScript, Vite, React Router, Lucide icons, and custom responsive CSS.
- **Current server:** Java 25, Spring Boot 3.5, Spring Web, Security, Data JPA, Validation, Actuator, Flyway, PostgreSQL, BCrypt, JWT HTTP-only cookies, and double-submit CSRF protection.
- **Legacy server (retained for rollback):** Node.js, Express, Zod, bcryptjs, JWT cookies, and SQLite through Node's built-in `node:sqlite`; run with `npm run dev:legacy`.
- **Data:** PostgreSQL schema is Flyway-managed under `backend/src/main/resources/db/migration`. The original SQLite file is retained unchanged; migration is explicit.
- **Teacher extension:** PostgreSQL stores `teacher_applications`, `assessment_attempts`, and `teacher_reviews`. Assessment items are predefined; practical work and teaching demonstrations still need human review.
- **Integration boundary:** React calls `/api/v1/*` by default; Vite proxies it to Spring Boot. Legacy mode calls `/api/*` and proxies to Express. In production, serve the client behind a same-origin reverse proxy. No client module imports backend code.

## Folder structure

```text
client/
  src/App.jsx                 Routes and access control
  src/auth.jsx                Authentication state and API calls
  src/api.js                  Shared HTTP client
  src/main.jsx                 React entry point
  src/components/              App shell and shared JSX UI
  src/pages/                   JSX pages for landing, auth, dashboard, discovery, sessions, profile
  src/style.css                Design tokens, layouts, responsive styling
server/
  src/index.js                Express routes, validation, middleware
  src/db.js                   SQLite schema and connection
  src/seed.js                 Development-only seed data
  data/                       Local SQLite database (ignored by Git)
backend/
  src/main/java/com/peerlearning/ Feature-based Spring API modules
  src/main/resources/db/migration/ Flyway PostgreSQL migrations
scripts/
  export_sqlite_to_postgres.py Read-only legacy data export
docs/                           Audit, architecture, setup and operations docs
.env.example                  Configuration template
```

## Requirements and setup

Prerequisites: Java 25, Maven 3.9+, Node.js 22.13+, npm 10+, and Docker Desktop (or PostgreSQL 17). In PowerShell:

```powershell
npm install
Copy-Item .env.example .env
docker compose up -d postgres
npm run dev
```

On macOS/Linux, replace `Copy-Item .env.example .env` with `cp .env.example .env`.

The client runs at `http://localhost:5173`; Spring Boot runs at `http://localhost:8080`. Flyway creates PostgreSQL tables at first startup. Set a private random `JWT_SECRET` in `.env` before sharing or deploying. The SQLite data is not copied automatically.

### Demo account

Legacy-only demo data includes `maya@campus.edu` with password `study123`. It is available with `npm run dev:legacy` after running `npm run db:seed --workspace server`; it is not in PostgreSQL unless deliberately imported from the legacy DB.

### Teacher onboarding

Teacher onboarding is at `/teacher`; teacher discovery is at `/teachers`. The initial predefined bank covers Data Structures, Algorithms, and Database Systems. The MVP quiz scores objective questions, while practical work and teaching explanations need human review before verified status. LinkedIn is never scraped or authenticated, and adding a profile URL does not verify identity. Set `TEACHER_ADMIN_KEY` on the server to enable the manual review endpoints; pass it in the `x-admin-key` header. Never put this key in frontend code.

### Build and run

```bash
npm run build
npm run test:backend
npm run test --workspace client
npm start
npm run preview --workspace client
```

`npm run dev` starts Spring Boot and Vite. `npm run dev:legacy` starts the retained Express/SQLite application and configures Vite to use its legacy API. Seed data is for the legacy database only.

## Environment variables

| Name | Default | Purpose |
| --- | --- | --- |
| `SERVER_PORT` | `8080` | Spring Boot listen port |
| `PORT` | `3000` | Legacy Express listen port |
| `CLIENT_ORIGIN` | `http://localhost:5173` | Allowed browser origin for credentialed CORS |
| `JWT_SECRET` | Development-only fallback | Signing key for session cookies; configure a strong secret outside local development |
| `DATABASE_URL` | Local PostgreSQL JDBC URL | Spring datasource URL |
| `DATABASE_USERNAME` / `DATABASE_PASSWORD` | Local Compose credentials | PostgreSQL credentials |
| `COOKIE_SECURE` | `false` | Set `true` behind HTTPS |
| `DATABASE_PATH` | `./data/peer-learning.sqlite` | SQLite file path, relative to the server package |
| `NODE_ENV` | unset | Set to `production` to use secure cookies |
| `TEACHER_ADMIN_KEY` | unset | Private server key for manual teacher moderation routes |
| `TEACHER_VERIFIED_THRESHOLD` | `80` | Objective score threshold for administrator review eligibility |
| `TEACHER_PROVISIONAL_THRESHOLD` | `60` | Objective score threshold for provisional recommendation |

## Legacy Express API overview

All routes return JSON. Authenticated endpoints expect the `peer_session` HTTP-only cookie issued by the auth API. Validation errors return `400` with an `error` string and optional `fields`; auth failures use `401`; conflicts use `409`.

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Health check |
| POST | `/api/auth/register` | No | Create student account and session |
| POST | `/api/auth/login` | No | Authenticate and issue session cookie |
| POST | `/api/auth/logout` | No | Clear session cookie |
| GET | `/api/auth/me` | Yes | Return current account |
| GET | `/api/dashboard` | Yes | Summary, suggested peers, activity, upcoming sessions |
| GET | `/api/peers?q=&subject=&semester=` | Yes | Search peer directory |
| POST | `/api/connections/:peerId` | Yes | Send peer study request |
| GET | `/api/sessions?q=&status=` | Yes | List discoverable and personal sessions |
| POST | `/api/sessions` | Yes | Host a session |
| POST | `/api/sessions/:id/join` | Yes | Join an open session |
| DELETE | `/api/sessions/:id` | Yes | Cancel a session you host |
| PATCH | `/api/profile` | Yes | Update profile and learning preferences |
| POST / GET | `/api/teacher/application` | Yes | Submit or view teacher application and attempt history |
| GET | `/api/teacher/questions?topic=` | Yes | Retrieve a supported fixed topic question bank (3 attempts maximum) |
| POST | `/api/teacher/assessment` | Yes | Score objective answers server-side and save attempt |
| GET | `/api/teachers?topic=` | Yes | Discover provisionally approved or verified peer teachers |
| GET | `/api/teacher/admin/applications` | Yes + admin key | List applications for manual moderation |
| PATCH | `/api/teacher/admin/applications/:id` | Yes + admin key | Set application status and optional manual identity verification |

Session creation accepts `subject`, `title`, `description`, `startsAt` (ISO datetime), `duration` (15–240 minutes), and `mode` (`online`, `in-person`, `hybrid`). Profile updates accept `name`, `university`, `department`, `semester`, `bio`, `role`, `interests`, `teaches`, `learningStyle`, `studyMode`, and `availability`.

## Authentication and security

Passwords are hashed with BCrypt. Spring signs a seven-day JWT in an HTTP-only, SameSite=Lax cookie and requires the double-submit CSRF header for mutations; authentication is rate-limited in-process. The legacy API retains Express Helmet, rate limits, request bounds, and Zod validation. In production use HTTPS, a strong `JWT_SECRET`, `COOKIE_SECURE=true`, and the exact `CLIENT_ORIGIN`.

## Integration notes

React and Spring are separate deployment units. The client API boundary is `client/src/api.js`; current calls use `/api/v1` and Vite proxies to Spring Boot on port 8080. Legacy mode uses `/api` to reach Express on port 3000. In production, put both behind a same-origin reverse proxy and configure the exact frontend origin. PostgreSQL is owned by Spring; SQLite stays with the legacy service until import validation and rollback acceptance.

## Quality checks

```bash
npm run build
```

The build compiles/packages Spring, checks legacy server syntax, and bundles React. Backend unit tests cover password hashing, duplicate registration, assessment scoring, and attempt limits; a React Testing Library test covers accepting a peer request. Database-backed workflow verification requires PostgreSQL.

## Limitations

- The SQLite import is explicit and must be run against a fresh PostgreSQL database after verifying a backup; no automatic import runs at app startup.
- Session join is a single learner slot; group capacity and attendee management are not implemented.
- Password reset and email verification are not included.
- The legacy Express service and SQLite database remain as a rollback source until migration and parity are accepted.
- Profile photos and direct messaging are not included.

## Modernization documents

- [Project overview](./docs/PROJECT_OVERVIEW.md) · [Existing features](./docs/EXISTING_FEATURES.md) · [Existing API](./docs/EXISTING_API_DOCUMENTATION.md)
- [Database analysis](./docs/DATABASE_ANALYSIS.md) · [UI inventory](./docs/UI_COMPONENT_INVENTORY.md) · [Migration plan](./docs/MIGRATION_PLAN.md) · [Recommended features](./docs/RECOMMENDED_FEATURES.md)
- [Architecture](./docs/ARCHITECTURE.md) · [API documentation](./docs/API_DOCUMENTATION.md) · [Database schema](./docs/DATABASE_SCHEMA.md) · [Setup](./docs/SETUP_GUIDE.md) · [Migration](./docs/MIGRATION_GUIDE.md)
- [Features](./docs/FEATURES.md) · [Testing](./docs/TESTING_GUIDE.md) · [Deployment](./docs/DEPLOYMENT_GUIDE.md)

## Netlify deployment

Netlify builds the React client from client/dist; the Spring Boot API and PostgreSQL database need a separate HTTPS host. See [DEPLOYMENT.md](./DEPLOYMENT.md) for the Netlify build settings, API environment variables, cookie/CORS configuration, and verification workflow. Set the public VITE_API_BASE_URL in Netlify to the deployed API base ending in /api/v1. Never put server credentials in frontend variables.

## GitHub repository

Source code: https://github.com/naithaniayush66-cpu/peer-learning (public, main branch).

## GitHub Pages preview

Live preview: https://naithaniayush66-cpu.github.io/peer-learning/

The repository deploys a static frontend preview to GitHub Pages on pushes to main. The preview supports client-side navigation, but account, database, and API features require a separately hosted Spring API and PostgreSQL database. Configure the public VITE_API_BASE_URL at build time when an API host is available.
