# SQLite to PostgreSQL Migration

The migration is deliberate and one-way for the destination. The exporter opens its SQLite input in read-only mode and creates SQL containing account password hashes; keep the SQL outside the project and restrict access.

## Prepare and export

1. Stop the legacy app to avoid new writes during the final snapshot.
2. Make a second backup of the SQLite database. With the app stopped, use Python's SQLite backup API or copy the database plus WAL state as one consistent snapshot. Never edit the source database.
3. Ensure PostgreSQL is a fresh target with Flyway V1 applied. The Compose service creates the local database; start the Spring API once so Flyway installs the schema, then stop it.
4. From the repository root, export the SQLite snapshot to a private path outside the repository:

```powershell
$snapshot = 'E:\peer-learning-app-backup-20261122\peer-learning.sqlite'
$export = 'E:\peer-learning-app-backup-20261122\migration.sql'
python scripts/export_sqlite_to_postgres.py $snapshot $export
```

5. Inspect the printed source counts and SQL file location. The generated script preserves IDs, password hashes, timestamps, JSON arrays, and foreign-key values.

## Import and verify

For the local Compose database, after installing the schema:

```powershell
$container = docker compose ps -q postgres
docker cp $export "${container}:/tmp/migration.sql"
docker compose exec -T postgres psql -U peerlearning -d peerlearning -v ON_ERROR_STOP=1 -f /tmp/migration.sql
docker compose exec postgres rm -f /tmp/migration.sql
```

Compare all six table counts with the exported summary, check that every foreign key resolves, sign in with an existing account, and inspect profile, session, peer, and teacher history. In this audited database the expected counts were 9 users, 4 sessions, and 0 rows in each of the other four tables; re-check immediately before migration because source data may change.

Do not run the script against a populated target. Keep the original database and backup unchanged until verification and acceptance. Rollback is to stop Spring and resume the old Express app against the preserved SQLite file; do not dual-write.
