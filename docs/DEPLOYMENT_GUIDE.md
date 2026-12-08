# Deployment Guide

The new API and React frontend deploy independently behind a deliberate same-origin reverse proxy. Route `/api/v1/**`, `/actuator/health/**`, and `/docs` to Spring Boot; route the remaining paths to the static React build. Enable HTTPS and cookie `Secure`, set exact allowed `CLIENT_ORIGIN`, and use a managed PostgreSQL database with TLS, backups, restricted credentials, and tested restores.

Required secret configuration: `JWT_SECRET` (at least 32 bytes), database URL/user/password, exact `CLIENT_ORIGIN`, `COOKIE_SECURE=true`; set `TEACHER_ADMIN_KEY` only if retaining the shared-key moderation workflow. Never put server secrets in `VITE_*` variables. Configure Flyway migrations as part of controlled release, monitor Actuator health, and take a database backup before schema releases.

Keep the old Express deployment and SQLite backup available until data import, feature parity, authentication, and rollback have been accepted. Do not run two systems writing the same logical records. Before public launch, replace shared-key administrator access with explicit persisted roles, move the current in-process login throttle to a shared store if horizontally scaled, and complete database-backed authorization/integration tests.
