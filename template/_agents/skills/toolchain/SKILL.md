---
name: toolchain
description: Review or update the generated application's TypeScript compiler, lint and format configuration, dependency versions, Node.js compatibility and build/test scripts.
---

# Application toolchain

- Inspect the application's `package.json`, lockfile, Node runtime target and
  existing config. Respect the selected tooling (including no linter or
  formatter); do not switch presets or install additional tools implicitly.
- Use the latest compatible stable versions, not necessarily the newest major.
  Check registry metadata with `npm view <package>@<version> version engines
  peerDependencies peerDependenciesMeta` and the official compatibility and
  migration docs before editing. Keep the lockfile synchronized.
- Compile ESM directly for Node with `module` and `moduleResolution` set to
  `NodeNext`, explicit `.js` relative imports, strict TypeScript and separate
  source/test checking from production output. Match Node declarations to the
  supported runtime. Do not add a second compiler or force peer installation.
- Read only the relevant upstream documentation:
  - [TypeScript module configuration](https://www.typescriptlang.org/tsconfig/module.html)
    and [release notes](https://github.com/microsoft/TypeScript/releases).
  - [typescript-eslint compatibility](https://typescript-eslint.io/users/dependency-versions/)
    and [flat config](https://typescript-eslint.io/getting-started/).
  - [Prettier setup](https://prettier.io/docs/install) and
    [configuration](https://prettier.io/docs/configuration).
  - [Biome configuration](https://biomejs.dev/reference/configuration/)
    and [releases](https://github.com/biomejs/biome/releases).
  - [Oxlint configuration](https://oxc.rs/docs/guide/usage/linter/config)
    and [Oxfmt configuration](https://oxc.rs/docs/guide/usage/formatter/config).
- Keep formatter versions exact, ignore generated output and maintain consistent
  line endings. Match schema references to the installed tool version; verify
  local schema paths and use the installed CLI's help rather than guessing flags.
  Keep formatting separate from lint rules. Do not disable checks to pass an upgrade.
- Run the application's existing `typecheck`, `build`, `test`, and available
  `lint` and `format:check` scripts after a clean dependency install. Verify
  fix/format commands when changing them. Start and stop the compiled server
  for compiler/runtime changes; review runtime and development npm audit
  results separately. Never force incompatible audit fixes.
