---
name: hexagonal-architecture
description: Design backend domains, use cases, ports and adapters when adding business behavior, persistence or integrations. Keep dependencies pointing inward and introduce boundaries only where they solve a real need.
---

# Hexagonal architecture

Organize code around business capabilities. The starter `src/tasks/` is a small
example, not a requirement to preserve its direct repository-to-controller design
as business complexity grows.

- Domain entities, value objects, rules and domain errors must not depend on
  HTTP, an ORM, external SDKs or environment variables.
- Use cases coordinate business operations and own transaction boundaries. Model
  them as Stratify providers in `services/` when dependency injection is needed.
  Keep pure calculations and invariants as ordinary TypeScript functions/types.
- Define outbound ports in the owning domain's `ports/` directory. Use narrow
  contracts expressed in domain terms, not generic CRUD or ORM-specific types.
- Put concrete persistence and external-service implementations in `adapters/`
  or infrastructure directories. Translate infrastructure records and failures
  at that boundary; never expose ORM entities or SDK errors as domain results.
- Controllers are inbound adapters: validate transport data, call a use case,
  and translate its result to HTTP. They do not own transactions or business rules.
- Compose the dependency graph at module boundaries. Read [stratify](../stratify/SKILL.md)
  for contract bindings. A hexagonal adapter is not necessarily a Stratify
  `createAdapter`: use a concrete provider for outbound port implementations.
- When transactions span repositories, inject a transaction abstraction into the
  use case and share its context with participating adapters. Repositories must
  not silently commit independent transactions from inside a use case.

Add files for meaningful responsibilities, not a prescribed directory count.
Prefer a direct dependency for simple internal collaborators; introduce a port
when it isolates an external dependency or a meaningful substitutable boundary.
Test domain invariants independently and verify bindings through integration tests.
