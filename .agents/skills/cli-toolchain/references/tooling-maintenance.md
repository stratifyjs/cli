# Auditing and updating tooling

Use this checklist for compiler, linter, formatter and configuration changes.

## Verify upstream support first

Use the selected versions' official docs, release notes and migration guides,
not unversioned examples or assumptions based on another major. Inspect npm
dist-tags, engines, peers and optional peer metadata:

```sh
npm view <package>@latest version engines peerDependencies peerDependenciesMeta
npm view <package>@<compatible-major> version engines peerDependencies peerDependenciesMeta
```

Select the newest stable version compatible with the supported Node/TypeScript
versions. Do not install prereleases, bypass peer checks, add a second compiler
or enable experimental type-aware linting as a workaround. Keep the latest
Node declarations within the supported minimum runtime major; verify runtime
engine floors against CI. Re-evaluate the ESLint/TypeScript 7 restriction
when upstream support changes; do not remove it just because installation works.

| Tool | Authoritative documentation |
| --- | --- |
| TypeScript | [Module option](https://www.typescriptlang.org/tsconfig/module.html), [release notes](https://github.com/microsoft/TypeScript/releases) |
| ESLint / typescript-eslint | [Flat config](https://typescript-eslint.io/getting-started/), [peer compatibility](https://typescript-eslint.io/users/dependency-versions/), [ignores](https://eslint.org/docs/latest/use/configure/ignore) |
| Prettier | [Setup](https://prettier.io/docs/install), [configuration](https://prettier.io/docs/configuration), [ESLint integration](https://github.com/prettier/eslint-config-prettier) |
| Biome | [Quickstart](https://biomejs.dev/installation/quick-start/), [configuration](https://biomejs.dev/reference/configuration/), [releases](https://github.com/biomejs/biome/releases) |
| Oxlint | [Quickstart](https://oxc.rs/docs/guide/usage/linter/quickstart), [configuration](https://oxc.rs/docs/guide/usage/linter/config), [CLI](https://oxc.rs/docs/guide/usage/linter/cli) |
| Oxfmt | [Quickstart](https://oxc.rs/docs/guide/usage/formatter/quickstart), [configuration](https://oxc.rs/docs/guide/usage/formatter/config), [CLI](https://oxc.rs/docs/guide/usage/formatter/cli) |

## Update the owning configuration

- Generator: `package.json`, `package-lock.json`, `biome.json`, `tsconfig.json`.
  Keep the CLI's own tooling independent from consumer preferences.
- Generated application: `src/tooling.ts` (versions, compatibility, scripts),
  `template/package.json` (shared dependencies/scripts),
  `template/_tooling/` (preset-specific files), and
  `template/tsconfig*.json` (shared compiler settings).
- Keep direct Node ESM emission with NodeNext resolution and `.js` relative
  specifiers. Type-check tests but compile only production sources.
- Pin formatter versions and matching versioned Biome schema URLs. Check local
  Oxc schema paths against the installed npm package. Validate configurations
  with installed CLI commands; inspect their `--help` and upstream migrations
  for obsolete flags, renamed rules and deprecated fields.
- Preserve recommended lint rules, formatting consistency and separation of
  checks from write/fix commands. Ignore generated output in tooling configs
  and keep LF checkouts. Keep `none` free of lint/format dependencies and files.
- If compatibility changes, update CLI validation, help, README, independent
  expectations in `src/test/tooling-cases.ts` and the deferred documentation
  task together. Do not silently change defaults or switch user's presets.

## Prove the update

- Install dependencies without lifecycle scripts where supported; inspect
  lockfile changes and audit runtime and development dependencies separately.
- Run build, lint and the whole `npm test` matrix. For each packed scaffold,
  verify actual resolved compiler/tooling versions and schema references,
  check lint and formatting before running fix/write commands, and verify
  type checking, compiled startup, application tests and cleanup.
- Keep the existing Node and OS CI coverage; simulate Ubuntu locally when
  available and distinguish that from hosted macOS/Windows results. Report
  any incompatible versions, unsupported platforms or deferred upgrades.
