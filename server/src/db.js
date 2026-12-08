import { DatabaseSync } from 'node:sqlite';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mkdirSync } from 'node:fs';
import dotenv from 'dotenv';
const serverDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
dotenv.config({ path: resolve(serverDir, '../.env') });
const file = resolve(serverDir, process.env.DATABASE_PATH || './data/peer-learning.sqlite');
mkdirSync(dirname(file), { recursive: true });
export const db = new DatabaseSync(file);
db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL, name TEXT NOT NULL, university TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '', semester INTEGER NOT NULL DEFAULT 1,
  bio TEXT NOT NULL DEFAULT '', role TEXT NOT NULL DEFAULT 'both',
  interests TEXT NOT NULL DEFAULT '[]', teaches TEXT NOT NULL DEFAULT '[]',
  learning_style TEXT NOT NULL DEFAULT 'hands-on', study_mode TEXT NOT NULL DEFAULT 'hybrid',
  availability TEXT NOT NULL DEFAULT '[]', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT, host_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  learner_id INTEGER REFERENCES users(id) ON DELETE SET NULL, subject TEXT NOT NULL,
  title TEXT NOT NULL, description TEXT NOT NULL DEFAULT '', starts_at TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 60, mode TEXT NOT NULL DEFAULT 'online', status TEXT NOT NULL DEFAULT 'open',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS connections (
  id INTEGER PRIMARY KEY AUTOINCREMENT, from_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  to_user INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(from_user, to_user)
);
CREATE TABLE IF NOT EXISTS teacher_applications (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL, college_email TEXT NOT NULL, department TEXT NOT NULL, academic_year TEXT NOT NULL,
  topics TEXT NOT NULL DEFAULT '[]', skills TEXT NOT NULL DEFAULT '', language TEXT NOT NULL DEFAULT '',
  teaching_mode TEXT NOT NULL DEFAULT 'online', availability TEXT NOT NULL DEFAULT '[]', intro TEXT NOT NULL DEFAULT '',
  linkedin_url TEXT NOT NULL DEFAULT '', status TEXT NOT NULL DEFAULT 'Pending', verification_status TEXT NOT NULL DEFAULT 'Not Verified',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS assessment_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic TEXT NOT NULL, answers TEXT NOT NULL, objective_score INTEGER NOT NULL, score INTEGER,
  status TEXT NOT NULL DEFAULT 'Pending Review', feedback TEXT NOT NULL DEFAULT '', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS teacher_reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT, session_id INTEGER NOT NULL REFERENCES sessions(id) ON DELETE CASCADE,
  reviewer_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, teacher_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), clarity INTEGER NOT NULL, knowledge INTEGER NOT NULL,
  engagement INTEGER NOT NULL, helpfulness INTEGER NOT NULL, feedback TEXT NOT NULL DEFAULT '', recommend INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(session_id,reviewer_id)
);
`);
export function publicUser(user) {
    const { password_hash: _password, ...safe } = user;
    return { ...safe, interests: JSON.parse(user.interests), teaches: JSON.parse(user.teaches), availability: JSON.parse(user.availability) };
}
