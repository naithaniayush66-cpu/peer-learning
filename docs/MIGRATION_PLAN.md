# Migration Plan

## Phase 1 — Audit and preservation (current)
Inventory routes, feature flows, styling, schema, dependencies, configuration, existing SQLite rows, tests, and repository state. Preserve the original code/database. No Git repository exists at the selected root, so make a timestamped backup before source modifications.

## Phase 2 — Architecture and compatibility contracts
Create a separate Spring Boot Maven backend under `backend/`; organize by feature with controller/service/repository/entity/dto/mapper, central validation/error handling, Spring Security, Actuator, OpenAPI, and Flyway. Keep the React/Vite client and its CSS/UI recognizable. Publish an API contract mapping every old endpoint to its `/api/v1` equivalent and use a shared client adapter during transition.

## Phase 3 — Spring backend foundation
Implement health, user/auth, profile, dashboard, peers/connections, sessions, teacher applications/assessments/discovery/moderation. Use service-layer business rules, DTOs rather than entities, BCrypt, signed HTTP-only session/JWT cookie consistent with the browser flow, strict CORS, request validation, authorization, transactions, and pagination where needed. Preserve teacher attempt limits and atomic session booking.

## Phase 4 — Database and data migration
Create Flyway PostgreSQL schema and a repeatable, explicit export/import tool. Back up the SQLite database including WAL-consistent data; import into a fresh isolated PostgreSQL instance, preserve IDs/relationships/timestamps/password hashes, and validate counts and references. Do not write to or delete the original DB. Defer actual import until PostgreSQL and a verified backup are available.

## Phase 5 — React integration
Centralize API base URL via environment config. Replace route calls through one compatibility client, preserve cookies and route behavior, and add accessible loading/error/empty states where missing. Keep design tokens/layout and navigation intact.

## Phase 6 — Feature parity, security, QA, documentation
Map all original features to backend and frontend paths. Add backend unit/integration tests and React Testing Library coverage; run clean builds and feature workflow checks against a disposable DB. Document deployment, migrations, rollback, and local setup.

## Priority additions (after parity)
1. Connection inbox with accept/reject/withdraw: closes a visible broken loop and gives peer requests useful outcomes.
2. Rule-based peer matching using shared learning/teaching subjects, availability, and format with transparent match reasons: directly improves discovery.
3. Session attendance and reminders: builds on existing scheduling and makes peer sessions more reliable.

Do not begin data-changing migration or remove Express/SQLite until the Spring implementation passes parity checks and the target database contains validated imported data. Keep the old server and original SQLite backup as rollback path. See `RECOMMENDED_FEATURES.md`.
