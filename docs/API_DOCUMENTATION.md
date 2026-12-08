# Spring REST API (v1)

Base URL: `/api/v1`. JSON requests/responses; protected endpoints use the `peer_session` HTTP-only cookie. State-changing requests also require the `XSRF-TOKEN` cookie mirrored as `X-XSRF-TOKEN`. Request bodies are validated; common failures are `{ "error": "..." }`, validation errors may include `fields`.

| Method | Route | Auth | Purpose |
|---|---|---:|---|
| GET | `/health` | No | Health response |
| GET | `/auth/csrf` | No | Issue a CSRF token cookie and return its value |
| POST | `/auth/register` | No + CSRF | Register and issue session cookie |
| POST | `/auth/login` | No + CSRF | Authenticate and issue session cookie |
| POST | `/auth/logout` | Yes + CSRF | Clear session cookie |
| GET | `/auth/me` | Yes | Current profile |
| GET | `/dashboard` | Yes | Stats, ranked peers, upcoming sessions, open activity |
| GET | `/peers?q=&subject=&semester=` | Yes | Filter peers and match overlap |
| POST | `/connections/{peerId}` | Yes + CSRF | Create a pending study request |
| GET | `/connections` | Yes | Sent and received requests/accepted connections |
| PATCH | `/connections/{id}` | Recipient + CSRF | `{ "action": "accept" | "reject" }` |
| PATCH | `/profile` | Yes + CSRF | Save study profile/preferences |
| GET | `/sessions?q=&status=` | Yes | List visible sessions |
| POST | `/sessions` | Yes + CSRF | Host session (`startsAt` ISO-8601, duration 15–240) |
| POST | `/sessions/{id}/join` | Yes + CSRF | Atomically book the single learner seat |
| DELETE | `/sessions/{id}` | Host + CSRF | Cancel hosted session |
| POST / GET | `/teacher/application` | Yes + CSRF for POST | Submit/view teaching profile and attempts |
| GET | `/teacher/questions?topic=` | Yes | Supported assessment questions, no answer key |
| POST | `/teacher/assessment` | Yes + CSRF | Server-score answers; max three attempts/topic |
| GET | `/teachers?topic=` | Yes | Discover provisional/verified peer teachers |
| GET | `/teacher/admin/applications` | Auth + admin key | Manual moderation list |
| PATCH | `/teacher/admin/applications/{id}` | Auth + admin key + CSRF | Set status / mark identity verification |

Swagger UI is exposed at `/docs`; machine-readable OpenAPI at `/v3/api-docs`.

## Compatibility and behavior

Existing React calls map to these v1 routes through `client/src/api.js`. Current status strings and JSON key names preserve the old page contract (including snake_case user/session fields). The admin moderation header remains server-only and is never included in browser code. Manual moderation still needs a persisted administrator role before a multi-admin public deployment.
