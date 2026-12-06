---
name: fastify-best-practices
description: Apply Fastify plugin encapsulation, lifecycle, schemas, serialization, secure configuration and logging within Stratify applications. For route wiring use fastify-stratify first.
---

# Fastify mechanics

Use the [Fastify documentation](https://fastify.dev/docs/latest/) for the
installed major version. Use [fastify-stratify](../fastify-stratify/SKILL.md) to
translate generic Fastify examples into the application's composition model.

- Register plugins in installers at the scope that needs them and before
  dependents. Respect encapsulation; do not use global decorations to bypass it.
- Do not mix promise-based hooks with `done` callbacks. Choose the earliest hook
  with the inputs required by the policy, and return immediately after sending
  an early reply. Do not do database work inside schema validators.
- Keep schemas application-controlled, not supplied by HTTP clients. Declare
  body limits, response shapes and relevant content types. Treat schema-based
  serialization as a public data boundary, not as business validation.
- Use compatible Fastify plugins for CORS, authentication and rate limits when
  required. Restrict CORS to intended origins in production; CORS is not access
  control. Avoid permissive credentials and untrusted forwarded headers.
- Log with Fastify's structured logger. Redact tokens, cookies and sensitive
  fields. Do not log raw request bodies or runtime secrets by default.
- Avoid synchronous expensive work on the request loop. Apply timeouts and
  bounds to external I/O; let app shutdown drain and release owned resources.
- Test behavior in the actual module scope and close the app in a test cleanup
  hook on both success and failure.
