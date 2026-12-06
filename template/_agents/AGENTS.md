# AGENTS

## Application contract

This is a TypeScript backend built with Stratify over Fastify. Keep the
application modular, with business capabilities organized by domain rather than
by technical layer across the entire project. Apply ports and adapters when a
use case needs to cross an infrastructure boundary; do not create empty layers.

- Keep `src/main.ts` a composition and lifecycle entrypoint, not business logic.
- `src/tasks/` is the starter domain. Extend or replace it with real domains.
- `src/infrastructure/config/` owns environment reading and TypeBox validation.
  Inject typed configuration rather than reading `process.env` throughout the app.
- Use public `@stratify/core` APIs. Preserve strict TypeScript, ESM and `.js`
  import specifiers for compiled TypeScript modules.
- Keep HTTP, database, filesystem and external service details outside domain
  rules. Validate untrusted input and serialize only intended public fields.
- Never commit secrets, weaken tests or change compiler safety to hide failures.

## Skill router

Read the matching `SKILL.md` before implementing a change. Load only relevant
skills, following their references as needed. Paths are relative to this file.

| Task | Skill |
| --- | --- |
| Domain modeling, use cases, ports, persistence or dependency direction | [hexagonal-architecture](.agents/skills/hexagonal-architecture/SKILL.md) |
| Stratify providers, contracts, bindings, modules, overrides or lifecycle | [stratify](.agents/skills/stratify/SKILL.md) |
| Controllers, routes, HTTP schemas, hooks or error mapping | [fastify-stratify](.agents/skills/fastify-stratify/SKILL.md) |
| Fastify plugins, encapsulation, security, logging or serialization | [fastify-best-practices](.agents/skills/fastify-best-practices/SKILL.md) |
| Runtime validation, DTOs, errors or state modeling | [safe-typescript](.agents/skills/safe-typescript/SKILL.md) |
| Difficult compiler errors, inference or advanced types | [typescript-magician](.agents/skills/typescript-magician/SKILL.md) |
| Maintainability review or substantial refactoring | [clean-code-javascript](.agents/skills/clean-code-javascript/SKILL.md) |
| Compiler, dependencies, lint/format configuration or build tooling | [toolchain](.agents/skills/toolchain/SKILL.md) |
| Node.js runtime, environment, asynchronous work, shutdown or flaky tests | [node](.agents/skills/node/SKILL.md) |

## Verification

From the application root, use `npm run dev` for development. Before finishing
code changes, run:

```sh
npm run build
npm run typecheck
npm test
```

If the application defines lint and formatting scripts, also run `npm run lint`
and `npm run format:check`.

Test domain behavior with small deterministic fakes and HTTP behavior with a
real Stratify application and `app.inject()`. Always close applications and
other resources even if assertions fail. Test configuration with provider
overrides, not mutations to the real environment. Report failed or skipped checks.
