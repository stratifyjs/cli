---
name: node
description: Handle Node.js runtime concerns including ESM imports, asynchronous work, environment configuration, graceful shutdown, streams, logging and stuck or flaky node:test processes.
---

# Node.js runtime

- Follow the application's npm scripts: tsx for development/tests, TypeScript
  compilation for production, and Node for `dist/main.js`. Keep `.js` imports
  in compiled TypeScript source and avoid relying on tsx-only resolution.
- Keep `process.env` behind `ProcessEnvironmentProvider` and validate/convert
  values in `RuntimeConfigProvider` using TypeBox. Inject configuration rather
  than accessing globals from use cases; test with isolated overrides.
- Await async work and handle rejection at its owning boundary. Limit concurrent
  I/O, propagate cancellation and set reasonable timeouts. Use `pipeline` for
  streams and backpressure rather than buffering unbounded inputs.
- Keep server startup and shutdown in `src/main.ts` with application lifecycle
  ownership. Close the app and external clients exactly once; do not use
  `process.exit()` to hide pending work or failed cleanup.
- Log operational failures with structured context and redaction. Do not include
  raw credentials or dump the whole environment.
- For stuck tests, check open Fastify instances, timers, sockets, subprocesses and
  unawaited promises. Register cleanup as soon as resources are acquired; use
  per-test state and bounded waits instead of sleeps or forced test-runner exit.

Use the [Node.js API docs](https://nodejs.org/api/) for the supported runtime.
