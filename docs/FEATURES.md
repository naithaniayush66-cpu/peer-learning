# Features

## Preserved from the audited app

Public landing and auth; cookie session restore/logout; profile/preferences; dashboard; searchable peers with subject/semester filters; study requests; host/browse/join/cancel sessions; teacher application; three fixed-topic objective assessments with a three-attempt cap; teacher discovery; server-key manual moderation; health checks.

## Added

- **Study request inbox:** received requests can be accepted or declined; sent requests and established connections are shown. This closes a workflow that previously stopped after request creation.
- **Transparent peer suggestions:** dashboard orders peers by shared learning interests they can teach. The score is a simple overlap count, not an AI claim.
- **Spring API and PostgreSQL:** versioned Flyway schema, layered REST service, validation, cookie JWT, CSRF check, Swagger, Actuator.

## Not yet implemented

Profile request states are shown, but request withdrawal is absent. Session attendance remains one learner per session. No password reset, email verification, message board, resource upload, notification delivery, privacy controls, or review UI/API. Do not treat proposed items in `RECOMMENDED_FEATURES.md` as completed.
