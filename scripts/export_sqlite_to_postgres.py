"""Export SQLite rows as PostgreSQL SQL without writing to the source database.
Usage: python scripts/export_sqlite_to_postgres.py SOURCE.sqlite OUTPUT.sql
The output includes password hashes. Keep it outside this repository and remove
it securely after import. Source must be a consistent copy or SQLite snapshot.
"""
import datetime as dt
import json
import sys
import sqlite3
from pathlib import Path

TABLES = {
"users": "id:int email:str password_hash:str name:str university:str department:str semester:int bio:str role:str interests:json teaches:json learning_style:str study_mode:str availability:json created_at:time",
"sessions": "id:int host_id:int learner_id:int subject:str title:str description:str starts_at:time duration:int mode:str status:str created_at:time",
"connections": "id:int from_user:int to_user:int status:str created_at:time",
"teacher_applications": "id:int user_id:int full_name:str college_email:str department:str academic_year:str topics:json skills:str language:str teaching_mode:str availability:json intro:str linkedin_url:str status:str verification_status:str created_at:time updated_at:time",
"assessment_attempts": "id:int user_id:int topic:str answers:json objective_score:int score:int status:str feedback:str created_at:time",
"teacher_reviews": "id:int session_id:int reviewer_id:int teacher_id:int rating:int clarity:int knowledge:int engagement:int helpfulness:int feedback:str recommend:bool created_at:time"}

def lit(v, kind):
    if v is None: return "NULL"
    if kind == "int": return str(int(v))
    if kind == "bool": return "TRUE" if v else "FALSE"
    if kind == "time":
        try:
            d = dt.datetime.fromisoformat(str(v).replace("Z", "+00:00"))
            v = (d if d.tzinfo else d.replace(tzinfo=dt.timezone.utc)).isoformat()
        except ValueError: pass
    if kind == "json": return "'" + str(v).replace("'", "''") + "'::jsonb"
    return "'" + str(v).replace("'", "''") + "'"

def main():
    if len(sys.argv) != 3: raise SystemExit("Usage: python scripts/export_sqlite_to_postgres.py SOURCE.sqlite OUTPUT.sql")
    src, dest = map(Path, sys.argv[1:])
    if not src.is_file() or src.resolve() == dest.resolve(): raise SystemExit("Source must exist; output must be a different file.")
    db = sqlite3.connect(src.resolve().as_uri() + "?mode=ro", uri=True)
    counts = {}
    try:
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open("w", encoding="utf-8") as out:
            out.write("-- Sensitive export: contains password hashes. Generated read-only.\nBEGIN;\n")
            for table, spec in TABLES.items():
                fields = [(pair.rsplit(":", 1)[0], pair.rsplit(":", 1)[1]) for pair in spec.split()]
                cols = ",".join('"'+name+'"' for name, _ in fields)
                rows = db.execute(f'SELECT {cols} FROM "{table}" ORDER BY id').fetchall(); counts[table] = len(rows)
                for row in rows:
                    vals = ",".join(lit(value, fields[i][1]) for i, value in enumerate(row))
                    out.write(f'INSERT INTO "{table}" ({cols}) VALUES ({vals});\n')
            for table in TABLES:
                out.write(f"SELECT setval(pg_get_serial_sequence('public.{table}','id'), COALESCE((SELECT MAX(id) FROM {table}), 1), EXISTS(SELECT 1 FROM {table}));\n")
            out.write("COMMIT;\n")
    finally: db.close()
    print(json.dumps({"counts":counts,"output":str(dest.resolve()),"containsPasswordHashes":True},indent=2))

if __name__ == "__main__": main()
