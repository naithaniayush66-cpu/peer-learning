# Architecture

## Runtime boundaries

```text
React 18 + Vite (existing visual system)
        │ same-origin /api/v1, cookie + CSRF header
        ▼
Spring Boot 3.5 REST API
  security → controller → feature service → JPA repository → PostgreSQL
        │ Flyway owns schema versions
        ▼
PostgreSQL
```

The original Express/SQLite service remains runnable with `npm run dev:legacy` during transition. The Spring API is independent under `backend/`; the React API boundary is `client/src/api.js`.

## Feature packages

`auth`, `user`, `peer`, `session`, `teacher`, and `dashboard` keep related entities, repositories, services and controllers together. Shared validation errors and security filters live in `common` and `security`. Controllers translate HTTP input/output; services hold business rules and transactions; repositories own persistence. API responses are maps/DTOs and do not serialize JPA entities.

## Authentication

The API preserves the `peer_session` HTTP-only, SameSite=Lax cookie carrying a signed seven-day JWT. Mutating requests require an `XSRF-TOKEN` cookie mirrored in `X-XSRF-TOKEN`. The client fetch helper obtains the token as needed. BCrypt remains compatible with the old password hashes. Configure a strong secret and Secure cookies over HTTPS. Teacher moderation still uses the existing server-side admin key because the original data model has no user roles; replace that with persisted administrator roles before public multi-admin use.

## Database ownership

PostgreSQL is the new runtime store. Flyway creates and versions the schema; Hibernate runs with `ddl-auto: validate`, never auto-creates or mutates production tables. SQLite export/import is a separate operator action described in `MIGRATION_GUIDE.md`. Original SQLite is retained for rollback.

## Compatibility

The frontend continues using existing route components and payload field names. Spring routes are mounted under `/api/v1`; Vite proxies that prefix to port 8080. Legacy mode uses `/api` and port 3000. New request inbox actions are added at `/api/v1/connections` and do not break the original `POST /connections/:peerId` call.
