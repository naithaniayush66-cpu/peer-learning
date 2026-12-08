# Peer Learning: Project Explanation and Learning Journey

## 1. What we set out to build

We approached this as students learning full-stack development while building a campus community where people can find classmates to learn with, share subjects they can teach, and organize study sessions. The reference archive gave us the product idea and visual direction: it was a React/Vite application for student sign-in and a five-step learning profile. It did not contain a backend, a database, or a dashboard, so we treated it as a design and frontend reference and made this application separately.

Our goal was to turn that starting point into a working full-stack product. Students can register and sign in, describe what they are learning, search for peers, send a study request, host a session, join an open session, and see relevant data on a dashboard.

## 2. What the application contains

### Student-facing pages

- **Landing page:** explains the idea and links to registration and sign-in.
- **Registration and sign-in:** creates an account or starts a session.
- **Dashboard:** loads the signed-in student’s session count, connection count, learning subjects, upcoming sessions, and suggested peers from the API.
- **Find a peer:** searches by name, department, subject, or semester; students can send a study request.
- **Study sessions:** lists sessions, searches and filters them, and lets a student host, join, or cancel a session.
- **Profile:** displays and saves study interests, teaching subjects, bio, academic details, availability, and learning preferences.
- **Settings:** currently reuses the profile editor to update study preferences.

The app uses React Router for page navigation. Protected workspace pages redirect to sign-in if there is no valid session. Shared authentication state lives in `client/src/auth.jsx`; reusable layout and controls are in `client/src/components/`.

### API and database

The Express API is in `server/src/index.js`. It validates incoming data, checks authentication, talks to SQLite, and returns JSON. The browser’s shared fetch wrapper is `client/src/api.js`. In development, Vite forwards `/api` requests to the server, which keeps the frontend and backend separate while making their local integration straightforward.

The database connection and initial schema are in `server/src/db.js`. It creates three tables:

| Table | What it stores | Relationships |
| --- | --- | --- |
| `users` | Account, password hash, academic details, bio, subjects, and learning preferences | One student can host sessions and send or receive connections |
| `sessions` | Host, optional learner, topic, title, description, time, duration, format, and status | Host and learner refer to `users` |
| `connections` | A study request from one student to another and its status | Both student IDs refer to `users`; a sender-recipient pair is unique |

SQLite enables foreign keys and stores timestamps. The schema is initialized with `CREATE TABLE IF NOT EXISTS`; it is an initialization script, not a versioned migration system. Development fixtures are in `server/src/seed.js` and can be added with `npm run db:seed`.

### Main API routes

| Method and route | Purpose |
| --- | --- |
| `GET /api/health` | Server health check |
| `POST /api/auth/register` | Validate details, hash the password, create an account, and start a session |
| `POST /api/auth/login` | Check credentials and issue a session cookie |
| `POST /api/auth/logout` | Clear the session cookie |
| `GET /api/auth/me` | Return the current student |
| `GET /api/dashboard` | Return dashboard data for the signed-in student |
| `GET /api/peers?q=&subject=&semester=` | Search peers |
| `POST /api/connections/:peerId` | Send a study request |
| `GET /api/sessions?q=&status=` | List open sessions and the student’s own sessions |
| `POST /api/sessions` | Host a session |
| `POST /api/sessions/:id/join` | Join an open session |
| `DELETE /api/sessions/:id` | Cancel a session hosted by the current student |
| `PATCH /api/profile` | Save profile and study preferences |

The README contains request fields and configuration details for these routes.

## 3. Why we chose this stack

### JavaScript and JSX

we wanted to use Typescript and tsx as it provides typechecking in runtime but we don't have the full knowledge of tpescript so wont be able to implement it in our project , So we decided that the best option after Ts would be Javascript as few of us had some knowledge about Js and jsx(react), so we decided to do it in Js. But we faced some porblems in Js while running and checking the applicantion and we faced  many runtime errors which were difficult to debug.

### React, Vite, and React Router

We kept React and Vite because ... React helped us split the interface into pages and reusable components. Vite gives us a quick development server and a production client build. React Router gives each page a real URL and makes protected routes possible.

### Express and a separate API

The reference had no server to extend. We chose Express because it is a small, familiar way to add REST endpoints in Node.js. Keeping API code in `server/` and browser code in `client/` gives us a clear integration boundary: the client calls `/api/*`, and it does not import database or server modules.

### SQLite and the database driver change

We first selected `better-sqlite3`, a common SQLite driver for Node. Installing it failed on the development machine: there was no prebuilt binary for the installed Node 24 version, and Windows did not have the required Visual C++ toolset to compile it. We changed to Node’s built-in `node:sqlite` module so we could keep SQLite persistence and run the project in this environment without a native package build.

That choice helped us complete and verify the local app, but it comes with a caveat: Node currently marks `node:sqlite` as experimental. Before a public production deployment, we should move to PostgreSQL or a stable SQLite driver and add versioned migrations. We should make that change deliberately rather than treating the development database as a production database.

### Authentication and validation

- **bcryptjs** hashes passwords; the database never stores a plain-text password.
- **JWT** represents the signed-in session and is stored in an HTTP-only cookie, rather than browser local storage.
- **Zod** checks registration, profile, and session data at the API boundary.
- **Helmet**, a request-size limit, credentialed CORS, and rate limiting on authentication routes add basic security controls.

These controls are a foundation. They do not replace a security review, deployment-specific configuration, or tests against real attack cases.

### Styling decisions

We used the reference’s cobalt blue, yellow, navy, and light paper palette, along with its Bricolage Grotesque and Instrument Sans typography. We kept the recognizable split sign-in treatment and bold, practical forms, then adjusted the layout for the dashboard, peer directory, and session cards. The styling is custom CSS in `client/src/style.css`; it avoids adding a UI framework solely for this project.

## 4. How the main flows work

### Sign-in

1. The form submits to the API through `client/src/api.js`.
2. The server validates the email and password, checks the bcrypt hash, and signs a JWT.
3. The server places the token in the `peer_session` HTTP-only cookie.
4. On app startup, the authentication provider calls `/api/auth/me` to restore the current student.
5. Protected routes render only after authentication state has loaded.

### Peer discovery

The peer directory sends its search text, subject, and semester filters to `/api/peers`. The API filters students and returns public profile details. Selecting “Ask to study” creates a pending connection record. The current interface confirms that the request was sent.

### Study sessions

A host submits a validated session form. The API writes a row to `sessions`. Other students can join an open session; the API makes the booking conditional on the session still being open, to avoid two students taking the same single learner slot. A host can cancel their own session.

### Dashboard

The dashboard requests `/api/dashboard` after the page loads. Counts and lists are calculated from the signed-in student’s profile, connections, and sessions. Suggestions and upcoming sessions are returned by the server; the frontend does not invent example statistics for the dashboard.

## 5. What changed while we were learning

This was an iterative project. Each revision helped us understand a different part of the stack:

1. **We inspected before building.** The archive was a compact sign-in and onboarding frontend, not a full-stack app. That taught us to distinguish a visual reference from an implementation we could extend.
2. **We began with TypeScript because the reference used it.** The owner then clarified that the new app needed JavaScript and JSX. We converted the frontend to `.jsx`, the server to `.js`, updated the Vite entry and scripts, and removed the TypeScript toolchain. This reinforced that compatibility with a reference should not override the owner’s requested language.
3. **The native database driver would not install.** Node 24 had no matching prebuilt `better-sqlite3` binary, and the machine lacked the C++ compiler workload needed to build one. We chose the built-in SQLite module to keep the app runnable, and documented its experimental status.
4. **The restricted environment affected package installation and builds.** The first npm attempt could only use cached packages. After network access was approved, installation succeeded. Some build commands also needed elevated process access because Vite/esbuild could not start a subprocess inside the sandbox. These were environment restrictions rather than application errors.
5. **A local port was already occupied during a restart.** The development server selected a fallback port, and the API could not bind to its usual port. We checked the endpoints and used the running local services for verification. Before another run, check that ports 5173 and 3000 are free, or set new port values consistently.
6. **Our first narrow screenshot was not a reliable phone simulation.** Edge’s headless window dimensions did not match its CSS viewport. We adjusted viewport bounds and inspected the desktop preview, while recognizing that a real device or browser device-emulation mode is needed for dependable mobile visual QA.

We also learned to verify both sides of the integration: a successful client build does not prove that authentication, database writes, and API responses work, so we exercised those routes against the local server too.

## 6. What we verified and what is unfinished

The client and server production build completed successfully. Local checks exercised registration, sign-in and rejected credentials, dashboard data, peer search and requests, profile updates, session creation, joining, cancellation, and logout. The frontend returned HTTP 200 and the API health route returned `{"status":"ok"}`. `npm audit` reported no known package vulnerabilities at the time of the check.

There is no automated unit or end-to-end test suite yet. Manual checks are useful while learning, but they should be converted into repeatable automated tests before deployment.

Current functional limits:

- Study requests can be sent, but recipients cannot yet accept or reject them in an inbox.
- Each study session supports one learner; group capacity and attendee management are not implemented.
- Password reset, email verification, direct messaging, and profile photos are not implemented.
- Settings currently reuses the profile editor rather than having a separate notification, privacy, or account settings system.
- The database setup creates tables at startup, but there is no migration history or rollback process.

## 7. Before deploying: work we still need to do

Treat this as a pre-deployment checklist, not a claim that the current local app is ready for public traffic.

### Database and runtime

- [ ] Replace experimental `node:sqlite` with PostgreSQL or a stable, supported database driver.
- [ ] Add versioned schema migrations, rollback guidance, and a documented backup/restore procedure.
- [ ] Set a production database URL and verify connection pooling, backups, restore drills, and data retention.
- [ ] Pin and verify a supported Node.js LTS runtime in the deployment environment.
- [ ] Run the app from a clean install in CI using the lockfile.

### Secrets, authentication, and privacy

- [ ] Generate a unique, high-entropy `JWT_SECRET` of at least 32 characters and store it in the hosting provider’s secret manager.
- [ ] Set `NODE_ENV=production`, use HTTPS, and confirm the cookie’s `Secure`, `HttpOnly`, and `SameSite` behavior behind the production proxy.
- [ ] Set `CLIENT_ORIGIN` to the exact production site origin; do not use a wildcard with credentialed requests.
- [ ] Review CSRF protections for every cookie-authenticated state-changing route.
- [ ] Decide how email ownership will be verified and how users reset passwords.
- [ ] Define what profile information is visible to other students, get appropriate consent, and document retention and account deletion.
- [ ] Remove development credentials and never ship seeded passwords or demo accounts to production.
- [ ] Review rate limits, password policy, session expiry/revocation, logging, and responses for account enumeration or sensitive data leaks.

### Product behavior and correctness

- [ ] Build the inbox workflow for accepting, declining, and withdrawing peer requests.
- [ ] Decide session capacity, wait-listing, cancellation rules, time zones, and attendee notifications.
- [ ] Add robust date/time handling and test daylight-saving boundaries for the campus region.
- [ ] Add pagination and database-backed search as user and session counts grow.
- [ ] Confirm that the UI shows useful loading, empty, validation, API error, and session-expired states on every route.
- [ ] Test keyboard navigation, focus behavior, screen-reader labels, contrast, reduced motion, and real mobile/tablet breakpoints.

### Testing, operations, and delivery

- [ ] Add automated API tests for validation, authorization, duplicate requests, session capacity races, and error handling.
- [ ] Add frontend tests for registration, login/logout, route protection, profile saving, search, and session actions.
- [ ] Run end-to-end tests against a disposable test database and verify the whole student journey.
- [ ] Re-run the production build, dependency audit, and security review in CI before every release.
- [ ] Configure structured logs, error reporting, uptime/health monitoring, alerts, and a process restart policy.
- [ ] Configure a reverse proxy so the frontend and `/api` use a deliberate origin, or document the separate-origin CORS setup.
- [ ] Add production-specific environment configuration and verify no secret is committed.
- [ ] Prepare deployment, rollback, incident, and database restore instructions.

## 8. Running the project while continuing to learn

From the `peer-learning-app` directory:

```bash
npm install
```

Copy `.env.example` to `.env`, then seed the local database and start both workspaces:

```powershell
Copy-Item .env.example .env
npm run db:seed
npm run dev
```

Open `http://localhost:5173`. The API is at `http://localhost:3000`; check `http://localhost:3000/api/health` to confirm it is running. The local demo account is `maya@campus.edu` with password `study123`. Seed credentials are for development only.

We learned that building the first working version is one milestone. Understanding why the pieces were chosen, testing the way they communicate, and making a plan for the unfinished deployment work are part of building the project responsibly too.
