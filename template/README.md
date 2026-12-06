# Stratify App (Tasks)

Generated with `@stratify/cli`.

## Scripts

- `npm run dev` — run with tsx
- `npm run build` — compile TypeScript to `dist/`
- `npm start` — run compiled app
- `npm test` — run integration tests with tsx
- `npm run lint` — check code with ESLint

The server listens on `localhost:3000` by default. Set `HOST` to override the
listen address and `PORT` to choose a port (0–65535; use `0` to let the OS
allocate an available port). The actual listening address is logged at startup.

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
