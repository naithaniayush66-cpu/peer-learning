# Existing API Documentation

Base path: `/api`; all responses are JSON. Authenticated routes use the `peer_session` HTTP-only cookie. Validation errors commonly return `{error, fields?}`; authentication errors use 401, conflicts 409. This table records source behavior; Spring migration should retain client-visible contracts or update the shared client in the same change.

| Method | Path | Auth | Request/query | Response/action |
|---|---|---:|---|---|
| GET | `/health` | No | — | `{status:"ok"}` |
| POST | `/auth/register` | No | `email,password,name,university` | 201 `{user}` and cookie |
| POST | `/auth/login` | No | `email,password` | `{user}` and cookie |
| POST | `/auth/logout` | No | — | `{ok:true}`, clear cookie |
| GET | `/auth/me` | Yes | — | `{user}` |
| GET | `/dashboard` | Yes | — | `user,stats,suggestedPeers,upcomingSessions,activity,weekly` |
| GET | `/peers` | Yes | `q,subject,semester` | `{peers,total}` |
| POST | `/connections/:peerId` | Yes | path ID | 201 `{ok:true}`; creates pending request |
| GET | `/sessions` | Yes | `q,status` | `{sessions}`; own or open rows, max 100 |
| POST | `/sessions` | Yes | `subject,title,description,startsAt,duration,mode` | 201 `{id}` |
| POST | `/sessions/:id/join` | Yes | path ID | `{ok:true}`; atomic conditional booking |
| DELETE | `/sessions/:id` | Yes | path ID | `{ok:true}`; host cancellation |
| PATCH | `/profile` | Yes | profile fields | `{user}` |
| POST | `/teacher/application` | Yes | teacher application fields | 201 `{application}` |
| GET | `/teacher/application` | Yes | — | `{application,attempts}` |
| GET | `/teacher/questions` | Yes | `topic` | `{topic,attempts,limit,questions}` (answer key withheld) |
| POST | `/teacher/assessment` | Yes | `topic,answers[3]` | score, attempt ID, feedback, status |
| GET | `/teachers` | Yes | `topic` | `{teachers}` |
| GET | `/teacher/admin/applications` | Yes + admin key | `x-admin-key` header | `{applications}` |
| PATCH | `/teacher/admin/applications/:id` | Yes + admin key | `status,identityVerified?` | `{ok:true}` |

## Contract notes
- Teacher status is represented by free-text constants in the current schema; standardize as enums in Java while preserving values during import.
- `GET /dashboard` currently returns `hours: 0`, while `weekly` is grouped by weekday number rather than calendar date. Do not present these as measured learning outcomes without correcting semantics.
- Teacher review table has no API consumer in the inspected server routes.
- CORS is credentialed and restricted to one configured client origin; Vite proxies same-origin API calls in development.
- Current route behavior and field details are in `server/src/index.js`; no generated OpenAPI specification exists.
