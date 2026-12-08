# Existing Features

Inventory is derived from client routes/components, Express routes, README, and database schema. “Implemented” means present in the audited source, not independently verified in this audit.

| Feature | Existing behavior | UI/API/data |
|---|---|---|
| Public landing | Product explanation, responsive hero, sign-in/register links | `Public.jsx`, custom CSS |
| Registration | Name, email, password, university; creates account and session | `/api/auth/register`; bcrypt hash in `users` |
| Login/logout/session restore | Login, cookie session, current-user restore, logout | `/api/auth/login`, `/logout`, `/me`; AuthProvider |
| Dashboard | Upcoming count, accepted connections, interests count, upcoming sessions, suggested peers, open-session activity | `/api/dashboard`; dashboard page |
| Peer discovery | Search text, subject and semester filters; peer cards; send pending request | `/api/peers`, `/api/connections/:peerId`; `users`, `connections` |
| Profile/preferences | View/edit academic details, bio, role, learning and teaching subjects, study style, format, availability | `/api/profile`; `users` |
| Settings route | Opens profile editor in edit mode | `/settings` -> Profile; no separate privacy/notification settings |
| Study sessions | Search/filter, host, join one learner slot, cancel own hosted session | `/api/sessions`, POST, join, DELETE; `sessions` |
| Teacher application | Submit/update profile, teaching topics/experience, skills, language, mode, availability, intro, LinkedIn URL | `/api/teacher/application`; `teacher_applications` |
| Teacher assessment | Fixed banks for Data Structures, Algorithms, Database Systems; max 3 attempts/topic; objective server scoring/history | questions and assessment endpoints; `assessment_attempts` |
| Teacher discovery | Topic filter; approved/provisional teachers, assessment/identity context, rating summary | `/api/teachers`; teacher tables |
| Manual moderation | List applications and change status/identity verification using server-side admin key | Admin GET/PATCH routes; no dedicated admin UI |
| Health | API status JSON | `/api/health` |

## Incomplete or absent behavior
- Connection requests are recorded but cannot be accepted/rejected, withdrawn, or listed in an inbox.
- `teacher_reviews` exists but there is no review API or UI in the inspected route inventory.
- Study sessions support one learner only; no attendees collection, capacity, scheduling invite, or reminders.
- Assessment practical/teaching demonstration is explicitly manual/not implemented. The score thresholds are recommendation labels, not complete qualification.
- No password reset, email verification, direct messaging, file upload/resources, notifications, group rooms, profile images, or privacy controls.
- The activity dashboard exposes counts and lists; weekly chart data is returned but no obvious chart integration is documented.
- No frontend automated tests or end-to-end tests were found.

## Preservation rule
Every feature above must be mapped to a Spring endpoint/service/repository and remain reachable from the existing React UI. The manual moderation endpoints must remain server-only and require a real role/permission model; do not expose the admin secret in browser code.
