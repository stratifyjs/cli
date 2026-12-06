---
name: fastify-stratify
description: Implement HTTP controllers, routes, TypeBox schemas, hooks and error mapping using Stratify. Use for HTTP boundary changes rather than pure domain logic.
---

# Fastify through Stratify

Read [stratify](../stratify/SKILL.md) for composition conventions. Use
[fastify-best-practices](../fastify-best-practices/SKILL.md) for Fastify mechanics.

- Use `createController` and `builder.addRoute` with async handlers. Inject use
  cases in `deps`; keep request/reply objects within the HTTP boundary.
- Define TypeBox `params`, `querystring`, `body` and status-specific `response`
  schemas where applicable. Derive transport types from schemas; do not cast
  incoming requests to handwritten interfaces to bypass inference.
- Keep schemas near their owning domain/boundary. Map domain values into public
  DTOs explicitly, especially when records contain internal or secret fields.
- Express request lifecycle policies through `createHooks` and the owning
  module's `hooks` array. Authenticate before parsing a body when possible;
  authorize operations against the actual resource and acting identity.
- Use installers to register Fastify plugins and scoped error handlers. Root
  application handlers belong at root scope, not in an unrelated sibling module.
- Translate known domain errors into deliberate HTTP statuses and safe public
  messages. Propagate unknown failures to a sanitized 500 handler; never send
  stack traces, raw database failures or secrets to clients.
- Exercise valid and invalid requests, status codes, error bodies, serialization
  and authorization in `app.inject()` integration tests.
