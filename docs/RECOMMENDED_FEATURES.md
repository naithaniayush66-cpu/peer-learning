# Recommended Features

Features are prioritized after the existing behavior is preserved. Complexity is relative to the current MVP.

| Priority | Feature | Problem/value | Implementation and impact | Complexity |
|---|---|---|---|---|
| P1 | Connection request inbox | Current request sender can create a pending record but neither side can resolve it. | Add list/accept/reject/withdraw APIs; connection status lifecycle and indexes; inbox/received/sent UI. | Medium |
| P1 | Authorization and validation hardening | Admin moderation currently relies on a shared secret header plus any authenticated account; teacher-related ownership and field constraints need explicit policy tests. | Spring roles/authorities, DTO validation, resource ownership checks, secure cookie/CSRF strategy, endpoint tests. | Medium |
| P1 | Migration/backup observability | Schema is created at startup without history and SQLite is experimental in this runtime. | PostgreSQL + Flyway, repeatable export/import, backup and restore instructions, Actuator health. | High |
| P2 | Transparent peer matching | Search is useful but dashboard suggestions are currently the first users by ID, not a match. | Rule-based weighted overlap of teaches/interests, study mode and availability; return reasons and never imply AI. | Medium |
| P2 | Session attendance and reminders | One learner slot is limiting and there are no reminders or attendee history. | Attendance relation, capacity/waitlist policy, notification table and scheduled reminders; retain current host/join UI. | High |
| P2 | Question/doubt board | No persistent question-answer flow exists. | Subject-tagged questions, answers, helpful votes, accepted answer, search and paginated API/UI. | High |
| P3 | Resource library | Students cannot share and bookmark study materials. | Link-first resources/bookmarks with ownership and moderation; defer uploads until storage/validation policy is selected. | Medium-high |
| P3 | Learning goals and activity summaries | Dashboard provides counts but no authored learning progress. | User goals and session outcomes; summarize recorded activities without fabricated scores/rankings. | Medium |

## Implementation status

The request inbox and transparent overlap-based peer suggestions have been implemented in the current migration branch. Spring validation, cookie/CSRF protections, and per-process authentication throttling are also present. Persisted admin roles, multi-instance rate limiting, database-backed integration coverage, and explicit account privacy controls remain open before public deployment. Other features above remain recommendations, not implemented work.

File uploads, direct messages, AI matching, and public leaderboards are not recommended for this migration's initial scope because they add security/operational cost without addressing the current core gap as directly.
