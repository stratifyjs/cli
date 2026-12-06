---
name: stratify
description: Compose Stratify applications with providers, contracts, module-local bindings, controllers, hooks, installers, adapters, lifecycle and test overrides.
---

# Stratify application composition

Use the public `@stratify/core` API and check the installed version's declarations
and [documentation](https://stratifyjs.github.io/) before relying on a new API.

- `createProvider` exposes a dependency or use case; declare dependencies in
  `deps` and consume their inferred values inside `expose`.
- `contract<T>(name)` defines a typed port. Implement it with a concrete provider
  of the same name; register the implementation in the consuming module's
  `bindings`. A parent or sibling module's binding does not satisfy local lookup.
- Register reachable controllers, hooks, installers, bindings and submodules with
  `createModule`; avoid empty composition modules and hidden global containers.
- `createController` registers routes; `createHooks` owns request lifecycle;
  `createInstaller` configures Fastify, including plugins. `createAdapter` exposes
  Fastify-derived values via its restricted view and is not a DI repository.
- Keep Fastify-derived values out of ordinary providers. Prefer injection over
  calling `.resolve()` inside application services, which creates another graph.
- Centralize environment access in the existing configuration providers and
  validate configuration before listening. Keep resource ownership and cleanup
  with lifecycle providers and the application, not request handlers.

## Testing

Use `Provider.withProviders(deps => ({ ...deps, dependency: FakeProvider })).resolve()`
for a focused provider test. Replacements are provider definitions, not exposed
values. Direct resolution has no module binding lookup or application lifecycle;
replace contract dependencies explicitly, including transitive dependencies.

For integration tests, create the real module graph using
`createApp({ root, overrides: [FakeProvider] })`. Overrides match provider names;
keep the module's normal contract binding even when its implementation is
replaced. Use `app.inject()` for routes and `t.after(() => app.close())` for cleanup.
Keep mutable fakes per test/application. See `test/runtime-config.test.ts` for an
existing focused override example.
