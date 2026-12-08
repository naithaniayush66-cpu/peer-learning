import bcrypt from 'bcryptjs';
import { db } from './db.js';
const password = bcrypt.hashSync('study123', 10);
const students = [
    ['Aarav Mehta', 'aarav@campus.edu', 'Computer Science', 5, 'I enjoy breaking down tricky algorithms and building small projects to make ideas stick.', 'both', ['Algorithms', 'Data Structures', 'Web Development'], ['Machine Learning'], 'discussion', 'hybrid'],
    ['Maya Iyer', 'maya@campus.edu', 'Information Science', 4, 'Patient explainer, coffee enthusiast, and always up for a whiteboard session.', 'mentor', ['Database Systems', 'Computer Networks', 'Operating Systems'], ['Cloud Computing'], 'visual', 'in-person'],
    ['Rohan Shah', 'rohan@campus.edu', 'AI & Machine Learning', 6, 'Working through ML fundamentals one notebook at a time. Happy to trade notes.', 'both', ['Machine Learning', 'Linear Algebra'], ['Algorithms', 'Cybersecurity'], 'hands-on', 'online'],
    ['Nisha Rao', 'nisha@campus.edu', 'Computer Science', 3, 'I learn best by talking through a problem. Currently exploring full-stack development.', 'learner', ['Web Development', 'Software Engineering'], ['Data Structures'], 'discussion', 'hybrid'],
    ['Kabir Das', 'kabir@campus.edu', 'Electronics & Communication', 5, 'ECE student with a soft spot for digital logic and a knack for visual explanations.', 'mentor', ['Digital Electronics', 'Linear Algebra'], ['Operating Systems'], 'visual', 'in-person'],
    ['Sana Kapoor', 'sana@campus.edu', 'Computer Science', 7, 'I can help with systems courses and would love a study buddy for cloud computing.', 'both', ['Operating Systems', 'Cybersecurity'], ['Cloud Computing', 'Machine Learning'], 'reading', 'online']
];
const insert = db.prepare(`INSERT OR IGNORE INTO users (name,email,password_hash,university,department,semester,bio,role,interests,teaches,learning_style,study_mode,availability) VALUES (?,?,?,'Northstar University',?,?,?,?,?,?,?,?,?)`);
for (const [name, email, department, semester, bio, role, teaches, interests, style, mode] of students) {
    insert.run(name, email, password, department, semester, bio, role, JSON.stringify(interests), JSON.stringify(teaches), style, mode, JSON.stringify(['Weekday evenings', 'Weekend mornings']));
}
const count = db.prepare('SELECT COUNT(*) as total FROM sessions').get();
if (count.total === 0) {
    const ids = db.prepare('SELECT id FROM users ORDER BY id').all();
    const add = db.prepare('INSERT INTO sessions (host_id,subject,title,description,starts_at,duration,mode,status) VALUES (?,?,?,?,?,?,?,?)');
    const now = Date.now();
    add.run(ids[0].id, 'Algorithms', 'Graph algorithms, without the panic', 'A relaxed walkthrough of BFS, DFS, and when to use each.', new Date(now + 86400000).toISOString(), 60, 'in-person', 'open');
    add.run(ids[1].id, 'Database Systems', 'SQL joins study table', 'Bring one query you are stuck on; we will solve it together.', new Date(now + 2 * 86400000).toISOString(), 45, 'online', 'open');
    add.run(ids[4].id, 'Digital Electronics', 'Boolean algebra practice', 'Work through simplification problems at the engineering library.', new Date(now + 3 * 86400000).toISOString(), 90, 'in-person', 'open');
    add.run(ids[2].id, 'Machine Learning', 'First steps with regression', 'A hands-on session with a tiny dataset and no assumptions.', new Date(now + 4 * 86400000).toISOString(), 60, 'online', 'open');
}
console.log('Development data ready. Demo login: maya@campus.edu / study123');
