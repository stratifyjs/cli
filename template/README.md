# Stratify App (Tasks)

Generated with `@stratify/cli`.

## Scripts

- `npm run dev` — run with tsx
- `npm run build` — compile TypeScript with the native compiler to `dist/`
- `npm start` — run compiled app
- `npm test` — run integration tests with tsx
- `npm run lint` — check code with Biome
- `npm run typecheck` — type-check source and tests
- `npm run lint:fix` — apply safe lint and formatting fixes
- `npm run format` — format code

## Structure

- `src/main.ts` — app entrypoint
- `src/tasks` — domain components
  - `tasks.module.ts` — module composition
  - `providers/tasks-repository.provider.ts` — fake in-memory repository
  - `controllers/tasks.controller.ts` — routes (GET/POST)
  - `hooks/http.hooks.ts` — trivial HTTP hook
  - `installers/cors.installer.ts` — enables CORS
  - `adapters/version.adapter.ts` — exposes fastify.version
- `test/tasks.integration.test.ts` — integration tests for tasks endpoints
