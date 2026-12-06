---
name: cli-toolchain
description: Audit and maintain CLI and scaffold compiler, linter and formatter configuration, npm dependencies, cross-platform CI, packaging and authorized releases.
---

# CLI toolchain

Use [cli-security](../cli-security/SKILL.md) for dependency trust, package
contents, CI permissions and authorized publishing. Inspect the CLI and
template dependency trees separately.

For tooling configuration or dependency upgrades, follow the
[upstream documentation and validation checklist](references/tooling-maintenance.md).

- Follow the CLI manifest, lockfile and Node 22/24 CI matrix. Install with
  `npm ci --ignore-scripts`. The local `.npmrc` disables automatic lockfile
  updates; use `--package-lock=true` for intentional dependency changes.
  Never disable lockfile use for reproducible CI installs.
- The generator uses stable native TypeScript 7 from `typescript`, direct
  `tsc` output in `dist/`, ESM and `tsx` for development/tests. Biome formats
  and lints the generator. Keep the existing scripts and strict compiler
  settings and NodeNext module resolution for direct Node execution; never edit
  generated output.
- The generated application has a separate manifest and toolchain. Currently
  it defaults to TypeScript 6 with ESLint and Prettier. The registry in
  `src/tooling.ts` selects compiler and tooling dependencies, scripts and
  configuration files from `template/_tooling/`. ESLint requires TypeScript 6;
  the other presets support TypeScript 6 and 7. Verify peer compatibility
  before upgrades; do not install an unsupported compiler, add a second
  compiler or impose the CLI's Biome setup. Keep production `dist/main.js`
  separate from tests and preserve direct compilation.
- Review stable upstream releases, Node engines, peers and cross-platform
  optional packages. Audit runtime and development dependencies separately.
  Do not force incompatible audit fixes or use lifecycle scripts unnecessarily.
  Preserve LF checkouts through `.gitattributes` so formatter checks and
  scaffold fixtures are portable on Windows. Keep CI least-privileged.
- Keep the npm package allowlist: built CLI and `template/`, excluding the
  compiled test harness. Repository-only contributor skills must not ship
  in the tarball or generated applications. Inspect `npm pack --dry-run
  --ignore-scripts` and use [cli-testing](../cli-testing/SKILL.md) to validate
  a clean consumer installation before release.

## Release management

Evaluate changes against the last published CLI version, not the local
manifest alone. Consider flags, defaults, generated files, dependencies,
compiler and supported Node versions; changing the scaffold can affect new
consumers even when the installed CLI entrypoint is unchanged.

Defer documentation-only and contributor-skill releases. For distributed
changes, propose the SemVer increment and note migration requirements
(pre-1.0 breaks still need disclosure). Only when authorized, confirm version,
branch and dist-tag, update the manifest and lockfile together, run the full
checks, and verify the packed package. Verify registry state before retrying
publication, and never publish Core or deploy documentation implicitly.
