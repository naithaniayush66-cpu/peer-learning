# Database Analysis

## Current store
SQLite file: `server/data/peer-learning.sqlite`; Node built-in `node:sqlite` `DatabaseSync`. Startup switches on WAL and foreign keys, then runs `CREATE TABLE IF NOT EXISTS`. Original file and its WAL sidecars are ignored by Git and must be backed up together or exported using SQLite's online backup mechanism.

## Observed tables and live row counts

| Table | Rows | Key constraints/relationships |
|---|---:|---|
| users | 9 | integer PK; case-insensitive unique email; password hash; profile arrays stored as JSON text |
| sessions | 4 | host FK cascade; nullable learner FK set null; status; timestamps |
| connections | 0 | sender/recipient FKs cascade; unique ordered pair |
| teacher_applications | 0 | unique user FK cascade; topic/availability JSON text; status strings |
| assessment_attempts | 0 | user FK cascade; answers JSON text; score/status |
| teacher_reviews | 0 | session/reviewer/teacher FKs cascade; rating 1..5; unique session+reviewer |

All six tables are present. `users.interests`, `teaches`, `availability`, teacher `topics`, teacher `availability`, and assessment `answers` are serialized JSON, without database-level JSON validation. `teacher_reviews` has only the overall rating constrained to 1..5; subratings are not bounded.

## Data handling decision
The destination will be PostgreSQL with Flyway-managed schema. This is a deliberate migration from SQLite, not an ORM auto-migration. Export from a consistent SQLite snapshot to a neutral JSON/CSV bundle, import into a separate PostgreSQL database, preserve primary IDs and timestamps, translate JSON text to JSONB/normalized columns as designed, and compare counts, IDs, foreign-key orphans, and representative records. Keep the original SQLite file untouched and usable for rollback. Do not run import until a separate target DB and backup exist.

## Schema recommendations
- Preserve all six entities and existing relationships; keep `users` first for import ordering.
- Use identity/bigint keys, unique normalized email, explicit enums/check constraints, timezone-aware session timestamps, indexes for peer search, session time/status, connection status/participant, and teacher status/topic.
- Normalize queryable topics/availability and teacher assessment scores rather than storing arrays that require application parsing; JSONB remains suitable for flexible captured answer payloads if versioned.
- Enforce no self-connections and no duplicate reciprocal pending relationships through service rules and suitable constraints.
- Add explicit schema version history through Flyway. Define rollback as restore/forward-fix, not unsafe data deletion.

## Known data-design issues
- `connections` uniqueness permits A->B and B->A as separate rows.
- Session `learner_id` models a one-to-one booking without attendee history/capacity.
- Status and role values are text without database checks.
- Deleting users cascades session history for hosts; review retention requirements before carrying forward.
- SQLite date comparison mixes ISO `T...Z` values with SQLite `datetime()` formatted values; verify all time-zone comparisons in migration.
- Database currently has nine user rows and four session rows; all other feature tables are empty. Recheck source counts immediately before export because the DB may have changed since audit.
