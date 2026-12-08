# Testing Guide

## Automated checks

```powershell
npm run test:backend
npm run test --workspace client
npm run build
```

Backend JUnit/Mockito tests cover user registration password hashing, duplicate email rejection, server-side assessment scoring, and the attempt limit. React Testing Library covers the incoming-request acceptance interaction. These are focused tests, not full integration coverage.

## PostgreSQL smoke workflow

Start Compose and `npm run dev`, then use two accounts to verify registration/login/logout and session restoration, profile update, peer search, request → inbox → accept/decline, create/join/cancel session, teacher application/questions/assessment/history, teacher filtering, and dashboard refresh. Inspect HTTP status and JSON through browser devtools or `/docs`. Confirm CSRF rejects a state-changing request without its token and that unauthenticated protected calls return 401.

## Current coverage limits

There is no disposable PostgreSQL integration-test configuration or automated browser end-to-end suite yet. The live SQLite database is not a test fixture and must not be used by new backend tests. Add repository/controller integration tests against an isolated ephemeral PostgreSQL database before production release.
