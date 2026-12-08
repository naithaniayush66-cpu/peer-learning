# Architecture Decision (Audit Baseline)

- Retain the React 18 JavaScript client and custom UI/CSS.
- Introduce a separate Java Spring Boot backend; keep the current Express implementation available until parity is demonstrated.
- Use Maven, Spring Web, Data JPA, Security, Validation, Actuator, Flyway, PostgreSQL, JUnit/Mockito, and OpenAPI because they serve the requested migration and current relational feature set.
- Prefer feature packages (`auth`, `user`, `profile`, `peer`, `session`, `teacher`, `dashboard`) with controller/service/repository/entity/dto/mapper layers. Centralize exceptions and security configuration.
- Keep request/response contracts documented and migrate frontend service calls in lockstep.
- Use an explicit offline SQLite export/import for data. Never let Hibernate create/update production schema; Flyway owns schema versioning.
- Do not add WebSocket, file storage, AI, or a new UI framework until a real product flow needs them.
