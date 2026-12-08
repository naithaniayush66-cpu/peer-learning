import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { db, publicUser } from './db.js';
const app = express();
const port = Number(process.env.PORT || 3000);
const secret = process.env.JWT_SECRET || 'development-only-change-this-secret-before-deploying';
if (process.env.NODE_ENV === 'production' && (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32)) {
    throw new Error('Set JWT_SECRET to at least 32 characters in production.');
}
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '30kb' }));
app.use(cookieParser());
app.use('/api/auth', rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false }));
const userById = db.prepare('SELECT * FROM users WHERE id = ?');
function auth(req, res, next) {
    const token = req.cookies?.peer_session;
    if (!token)
        return res.status(401).json({ error: 'Please sign in to continue.' });
    try {
        req.userId = Number(jwt.verify(token, secret).sub);
        next();
    }
    catch {
        res.clearCookie('peer_session');
        return res.status(401).json({ error: 'Your session expired. Please sign in again.' });
    }
}
function issue(res, userId) {
    const token = jwt.sign({}, secret, { subject: String(userId), expiresIn: '7d' });
    res.cookie('peer_session', token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', maxAge: 7 * 86400000, path: '/' });
}
const emailSchema = z.string().trim().email().max(200);
const registerSchema = z.object({ email: emailSchema, password: z.string().min(8).max(100), name: z.string().trim().min(2).max(80), university: z.string().trim().min(2).max(120) });
const sessionSchema = z.object({ subject: z.string().trim().min(2).max(100), title: z.string().trim().min(3).max(120), description: z.string().max(600).default(''), startsAt: z.string().datetime(), duration: z.number().int().min(15).max(240), mode: z.enum(['online', 'in-person', 'hybrid']) });
const profileSchema = z.object({ name: z.string().trim().min(2).max(80), university: z.string().trim().max(120), department: z.string().trim().max(100), semester: z.number().int().min(1).max(12), bio: z.string().max(500), role: z.enum(['learner', 'mentor', 'both']), interests: z.array(z.string().max(60)).max(12), teaches: z.array(z.string().max(60)).max(12), learningStyle: z.enum(['visual', 'reading', 'hands-on', 'discussion']), studyMode: z.enum(['online', 'in-person', 'hybrid']), availability: z.array(z.string().max(60)).max(8) });
const asUser = (id) => publicUser(userById.get(id));
app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));
app.post('/api/auth/register', (req, res) => {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: 'Check your details and try again.', fields: parsed.error.flatten().fieldErrors });
    const { email, password, name, university } = parsed.data;
    try {
        const result = db.prepare('INSERT INTO users (email,password_hash,name,university) VALUES (?,?,?,?)').run(email.toLowerCase(), bcrypt.hashSync(password, 12), name, university);
        issue(res, Number(result.lastInsertRowid));
        return res.status(201).json({ user: asUser(Number(result.lastInsertRowid)) });
    }
    catch {
        return res.status(409).json({ error: 'An account with this email already exists.' });
    }
});
app.post('/api/auth/login', (req, res) => {
    const parsed = z.object({ email: emailSchema, password: z.string().min(1).max(100) }).safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: 'Enter a valid email and password.' });
    const found = db.prepare('SELECT * FROM users WHERE email = ? COLLATE NOCASE').get(parsed.data.email);
    if (!found || !bcrypt.compareSync(parsed.data.password, found.password_hash))
        return res.status(401).json({ error: 'Email or password is incorrect.' });
    issue(res, found.id);
    return res.json({ user: publicUser(found) });
});
app.post('/api/auth/logout', (_req, res) => { res.clearCookie('peer_session', { path: '/' }); res.json({ ok: true }); });
app.get('/api/auth/me', auth, (req, res) => res.json({ user: asUser(req.userId) }));
app.get('/api/dashboard', auth, (req, res) => {
    const id = req.userId;
    const user = asUser(id);
    const sessionCount = db.prepare("SELECT COUNT(*) AS n FROM sessions WHERE (host_id = ? OR learner_id = ?) AND starts_at >= datetime('now') AND status != 'cancelled'").get(id, id);
    const connections = db.prepare("SELECT COUNT(*) AS n FROM connections WHERE (from_user = ? OR to_user = ?) AND status = 'accepted'").get(id, id);
    const peers = db.prepare('SELECT id,email,password_hash,name,university,department,semester,bio,role,interests,teaches,learning_style,study_mode,availability FROM users WHERE id != ? ORDER BY id LIMIT 3').all(id);
    const upcoming = db.prepare(`SELECT s.*, u.name AS host_name FROM sessions s JOIN users u ON s.host_id=u.id WHERE (s.host_id=? OR s.learner_id=?) AND s.starts_at >= datetime('now') AND s.status != 'cancelled' ORDER BY s.starts_at LIMIT 4`).all(id, id);
    const activity = db.prepare(`SELECT s.id,s.title,s.subject,s.starts_at,s.mode,u.name AS host_name FROM sessions s JOIN users u ON u.id=s.host_id WHERE s.status='open' AND s.host_id != ? ORDER BY s.starts_at LIMIT 4`).all(id);
    const sessionsByDay = db.prepare(`SELECT strftime('%w', starts_at) AS day, COUNT(*) AS count FROM sessions WHERE (host_id=? OR learner_id=?) AND starts_at >= datetime('now','-28 days') GROUP BY day`).all(id, id);
    return res.json({ user, stats: { upcoming: sessionCount.n, connections: connections.n, subjects: user.interests.length, hours: 0 }, suggestedPeers: peers.map(publicUser), upcomingSessions: upcoming, activity, weekly: sessionsByDay });
});
app.get('/api/peers', auth, (req, res) => {
    const q = String(req.query.q || '').trim().toLowerCase();
    const subject = String(req.query.subject || '').trim().toLowerCase();
    const semester = Number(req.query.semester || 0);
    const base = db.prepare('SELECT * FROM users WHERE id != ? ORDER BY name').all(req.userId);
    const peers = base.filter((p) => {
        const full = [p.name, p.department, p.university, ...JSON.parse(p.interests), ...JSON.parse(p.teaches)].join(' ').toLowerCase();
        return (!q || full.includes(q)) && (!subject || [...JSON.parse(p.interests), ...JSON.parse(p.teaches)].some((s) => s.toLowerCase() === subject)) && (!semester || p.semester === semester);
    }).map((p) => ({ ...publicUser(p), match: JSON.parse(p.teaches).filter((s) => asUser(req.userId).interests.includes(s)).length }));
    res.json({ peers, total: peers.length });
});
app.post('/api/connections/:peerId', auth, (req, res) => {
    const peerId = Number(req.params.peerId);
    if (!Number.isInteger(peerId) || peerId === req.userId || !userById.get(peerId))
        return res.status(404).json({ error: 'Student not found.' });
    try {
        db.prepare("INSERT INTO connections (from_user,to_user,status) VALUES (?,?, 'pending')").run(req.userId, peerId);
    }
    catch {
        return res.status(409).json({ error: 'You have already sent a study request.' });
    }
    res.status(201).json({ ok: true });
});
app.get('/api/sessions', auth, (req, res) => {
    const status = String(req.query.status || '');
    const q = String(req.query.q || '').trim();
    const rows = db.prepare(`SELECT s.*, h.name AS host_name, l.name AS learner_name FROM sessions s JOIN users h ON h.id=s.host_id LEFT JOIN users l ON l.id=s.learner_id WHERE (s.host_id=? OR s.learner_id=? OR s.status='open') AND (?='' OR s.status=?) AND (s.title LIKE ? OR s.subject LIKE ?) ORDER BY s.starts_at LIMIT 100`).all(req.userId, req.userId, status, status, `%${q}%`, `%${q}%`);
    res.json({ sessions: rows });
});
app.post('/api/sessions', auth, (req, res) => {
    const parsed = sessionSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: 'Check the session details.', fields: parsed.error.flatten().fieldErrors });
    const s = parsed.data;
    const result = db.prepare('INSERT INTO sessions (host_id,subject,title,description,starts_at,duration,mode) VALUES (?,?,?,?,?,?,?)').run(req.userId, s.subject, s.title, s.description, s.startsAt, s.duration, s.mode);
    res.status(201).json({ id: Number(result.lastInsertRowid) });
});
app.post('/api/sessions/:id/join', auth, (req, res) => {
    const id = Number(req.params.id);
    const row = db.prepare("SELECT id,host_id,status FROM sessions WHERE id=?").get(id);
    if (!row || row.status !== 'open')
        return res.status(404).json({ error: 'This session is no longer open.' });
    if (row.host_id === req.userId)
        return res.status(400).json({ error: 'You are already hosting this session.' });
    const result = db.prepare("UPDATE sessions SET learner_id=?,status='booked' WHERE id=? AND status='open' AND learner_id IS NULL").run(req.userId, id);
    if (!result.changes)
        return res.status(409).json({ error: 'Someone just took this session. Please choose another.' });
    res.json({ ok: true });
});
app.delete('/api/sessions/:id', auth, (req, res) => {
    const result = db.prepare("UPDATE sessions SET status='cancelled' WHERE id=? AND host_id=? AND status != 'cancelled'").run(Number(req.params.id), req.userId);
    if (!result.changes)
        return res.status(404).json({ error: 'Session not found or you do not own it.' });
    res.json({ ok: true });
});
app.patch('/api/profile', auth, (req, res) => {
    const parsed = profileSchema.safeParse(req.body);
    if (!parsed.success)
        return res.status(400).json({ error: 'Check the profile details.', fields: parsed.error.flatten().fieldErrors });
    const p = parsed.data;
    db.prepare('UPDATE users SET name=?,university=?,department=?,semester=?,bio=?,role=?,interests=?,teaches=?,learning_style=?,study_mode=?,availability=? WHERE id=?').run(p.name, p.university, p.department, p.semester, p.bio, p.role, JSON.stringify(p.interests), JSON.stringify(p.teaches), p.learningStyle, p.studyMode, JSON.stringify(p.availability), req.userId);
    res.json({ user: asUser(req.userId) });
});
const teacherSchema = z.object({ fullName: z.string().trim().min(2).max(80), collegeEmail: emailSchema, department: z.string().trim().min(2).max(100), academicYear: z.string().trim().min(1).max(30), topics: z.array(z.object({ name: z.string().trim().min(2).max(60), experience: z.enum(['Beginner','Intermediate','Advanced']) })).min(1).max(12), skills: z.string().max(500), language: z.string().trim().min(2).max(60), teachingMode: z.enum(['online','in-person','hybrid']), availability: z.array(z.string().max(80)).max(14), intro: z.string().trim().min(20).max(600), linkedinUrl: z.union([z.literal(''), z.string().url().refine(v => /^https?:\/\/(www\.)?linkedin\.com\/in\/[\w%-]+\/?$/i.test(v), 'Enter a LinkedIn profile URL.')]) });
const questionBank = {
  'Data Structures': [{ q: 'Which structure uses FIFO order?', options: ['Stack', 'Queue', 'Tree', 'Heap'], answer: 1 }, { q: 'Average lookup time in a hash table is usually:', options: ['O(1)', 'O(n)', 'O(log n)', 'O(n²)'], answer: 0 }, { q: 'Which traversal visits a binary search tree in sorted order?', options: ['Preorder', 'Postorder', 'Inorder', 'Level order'], answer: 2 }],
  'Algorithms': [{ q: 'What is the time complexity of binary search on a sorted array?', options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(1)'], answer: 1 }, { q: 'Which algorithm finds shortest paths with non-negative edge weights?', options: ['Kruskal', 'Dijkstra', 'DFS', 'Topological sort'], answer: 1 }, { q: 'Merge sort has which worst-case complexity?', options: ['O(n²)', 'O(log n)', 'O(n log n)', 'O(n)'], answer: 2 }],
  'Database Systems': [{ q: 'Which SQL clause filters groups after aggregation?', options: ['WHERE', 'HAVING', 'ORDER BY', 'LIMIT'], answer: 1 }, { q: 'A primary key must be:', options: ['Nullable', 'Unique and non-null', 'Text only', 'A foreign key'], answer: 1 }, { q: 'Which normal form removes partial dependency on a composite key?', options: ['1NF', '2NF', '3NF', 'BCNF'], answer: 1 }]
};
const verifiedThreshold = Number(process.env.TEACHER_VERIFIED_THRESHOLD || 80);
const provisionalThreshold = Number(process.env.TEACHER_PROVISIONAL_THRESHOLD || 60);
app.post('/api/teacher/application', auth, (req, res) => {
    const parsed = teacherSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Check the application details.', fields: parsed.error.flatten().fieldErrors });
    const a = parsed.data;
    db.prepare(`INSERT INTO teacher_applications (user_id,full_name,college_email,department,academic_year,topics,skills,language,teaching_mode,availability,intro,linkedin_url,status,verification_status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?, 'Assessment Required',?) ON CONFLICT(user_id) DO UPDATE SET full_name=excluded.full_name,college_email=excluded.college_email,department=excluded.department,academic_year=excluded.academic_year,topics=excluded.topics,skills=excluded.skills,language=excluded.language,teaching_mode=excluded.teaching_mode,availability=excluded.availability,intro=excluded.intro,linkedin_url=excluded.linkedin_url,status=CASE WHEN teacher_applications.status='Verified Teacher' THEN teacher_applications.status ELSE 'Assessment Required' END,verification_status=CASE WHEN excluded.linkedin_url='' THEN 'Not Verified' ELSE 'Verification Pending' END,updated_at=CURRENT_TIMESTAMP`).run(req.userId,a.fullName,a.collegeEmail,a.department,a.academicYear,JSON.stringify(a.topics),a.skills,a.language,a.teachingMode,JSON.stringify(a.availability),a.intro,a.linkedinUrl,a.linkedinUrl ? 'Verification Pending' : 'Not Verified');
    res.status(201).json({ application: db.prepare('SELECT * FROM teacher_applications WHERE user_id=?').get(req.userId) });
});
app.get('/api/teacher/application', auth, (req,res) => {
    const application=db.prepare('SELECT * FROM teacher_applications WHERE user_id=?').get(req.userId);
    const attempts=db.prepare('SELECT id,topic,objective_score,score,status,feedback,created_at FROM assessment_attempts WHERE user_id=? ORDER BY id DESC').all(req.userId);
    res.json({application: application ? {...application,topics:JSON.parse(application.topics),availability:JSON.parse(application.availability)} : null,attempts});
});
app.get('/api/teacher/questions', auth, (req,res) => {
    const topic=String(req.query.topic||''); const bank=questionBank[topic];
    if(!bank) return res.status(404).json({error:'There is no question bank for this topic yet.'});
    const attempts=db.prepare('SELECT COUNT(*) n FROM assessment_attempts WHERE user_id=? AND topic=?').get(req.userId,topic).n;
    if(attempts>=3) return res.status(429).json({error:'You have reached the three-attempt limit for this topic.'});
    res.json({topic,attempts,limit:3,questions:bank.map(({q,options})=>({q,options}))});
});
app.post('/api/teacher/assessment', auth, (req,res) => {
    const parsed=z.object({topic:z.string(),answers:z.array(z.number().int().min(0).max(3)).length(3)}).safeParse(req.body);
    if(!parsed.success) return res.status(400).json({error:'Submit answers to all three questions.'});
    const bank=questionBank[parsed.data.topic]; if(!bank) return res.status(404).json({error:'No assessment available for this topic.'});
    const attempts=db.prepare('SELECT COUNT(*) n FROM assessment_attempts WHERE user_id=? AND topic=?').get(req.userId,parsed.data.topic).n;
    if(attempts>=3) return res.status(429).json({error:'You have reached the three-attempt limit for this topic.'});
    const correct=bank.reduce((n,x,i)=>n+(x.answer===parsed.data.answers[i]?1:0),0); const objectiveScore=Math.round(correct/bank.length*100);
    const result=db.prepare("INSERT INTO assessment_attempts(user_id,topic,answers,objective_score,status,feedback) VALUES(?,?,?,?,'Pending Review','Objective quiz complete. A teaching explanation and practical work still require human assessment.')").run(req.userId,parsed.data.topic,JSON.stringify(parsed.data.answers),objectiveScore);
    const appRow=db.prepare('SELECT topics,status FROM teacher_applications WHERE user_id=?').get(req.userId);
    if(appRow){ const topics=JSON.parse(appRow.topics); const best=db.prepare('SELECT MAX(objective_score) score FROM assessment_attempts WHERE user_id=? AND topic=?').get(req.userId,parsed.data.topic).score;
      const updated=topics.map(t=>t.name===parsed.data.topic?{...t,assessmentScore:best}:t); const threshold=best>=provisionalThreshold?'Provisionally Approved':'Assessment Required';
      db.prepare("UPDATE teacher_applications SET topics=?,status=CASE WHEN status='Verified Teacher' THEN status ELSE ? END,updated_at=CURRENT_TIMESTAMP WHERE user_id=?").run(JSON.stringify(updated),threshold,req.userId); }
    const recommendation=objectiveScore>=verifiedThreshold?'Eligible for administrator review; a teaching demonstration is still required.':objectiveScore>=provisionalThreshold?'Provisional teacher recommendation. Complete a teaching demonstration for further review.':'Review the topic and try again; the question bank allows up to three attempts.';
    res.status(201).json({attemptId:Number(result.lastInsertRowid),objectiveScore,correct,total:bank.length,feedback:recommendation,status:'Pending Review'});
});
app.get('/api/teachers', auth, (req,res) => {
    const topic=String(req.query.topic||'').toLowerCase(); const rows=db.prepare("SELECT a.*,u.id,u.name,u.university,u.bio,u.semester,u.study_mode,u.learning_style,(SELECT AVG(r.rating) FROM teacher_reviews r WHERE r.teacher_id=u.id) rating,(SELECT COUNT(*) FROM teacher_reviews r WHERE r.teacher_id=u.id) review_count,(SELECT MAX(x.objective_score) FROM assessment_attempts x WHERE x.user_id=u.id) assessment_score FROM teacher_applications a JOIN users u ON u.id=a.user_id WHERE a.status IN ('Verified Teacher','Provisionally Approved') AND a.user_id != ?").all(req.userId);
    const teachers=rows.map(x=>({...x,topics:JSON.parse(x.topics),availability:JSON.parse(x.availability)})).filter(x=>!topic||x.topics.some(t=>t.name.toLowerCase().includes(topic))).map(x=>({...x,matchReason:x.topics.some(t=>t.name.toLowerCase().includes(topic))?'Specializes in your selected topic':'Peer teacher with a completed application'}));
    res.json({teachers});
});
app.get('/api/teacher/admin/applications', auth, (req,res)=>{
    if(!process.env.TEACHER_ADMIN_KEY||req.get('x-admin-key')!==process.env.TEACHER_ADMIN_KEY) return res.status(403).json({error:'Administrator access required.'});
    res.json({applications:db.prepare('SELECT a.*,u.email FROM teacher_applications a JOIN users u ON u.id=a.user_id ORDER BY a.created_at DESC').all()});
});
app.patch('/api/teacher/admin/applications/:id', auth, (req,res)=>{
    if(!process.env.TEACHER_ADMIN_KEY||req.get('x-admin-key')!==process.env.TEACHER_ADMIN_KEY) return res.status(403).json({error:'Administrator access required.'});
    const p=z.object({status:z.enum(['Pending','Assessment Required','Provisionally Approved','Verified Teacher','Rejected']),identityVerified:z.boolean().optional()}).safeParse(req.body); if(!p.success) return res.status(400).json({error:'Invalid application update.'});
    const row=db.prepare('SELECT user_id FROM teacher_applications WHERE id=?').get(Number(req.params.id)); if(!row) return res.status(404).json({error:'Application not found.'});
    db.prepare("UPDATE teacher_applications SET status=?,verification_status=CASE WHEN ? THEN 'Identity Verified' ELSE verification_status END,updated_at=CURRENT_TIMESTAMP WHERE id=?").run(p.data.status,p.data.identityVerified?1:0,Number(req.params.id));
    if(p.data.status==='Verified Teacher') db.prepare("UPDATE users SET role='mentor' WHERE id=?").run(row.user_id);
    res.json({ok:true});
});
app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
});
app.listen(port, () => console.log(`Peer Learning API listening on http://localhost:${port}`));
