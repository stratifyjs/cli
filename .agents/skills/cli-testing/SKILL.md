---
name: cli-testing
description: Test CLI argument handling, template generation, package contents, generated application compilation, HTTP startup and cleanup across operating systems.
---

# CLI testing

Use [cli-security](../cli-security/SKILL.md) for ownership, cleanup and safety
validation; keep regression checks bounded and use disposable local state.

- Add focused `node:test` cases under `src/test/`. `cli.test.ts` exercises
  the command boundary and `new.test.ts` exercises file generation. Cover
  defaults, supported selections, invalid values, existing directories and
  absence of unintended files. Use fresh temporary directories and register
  cleanup before performing work.
- Preserve the packed CLI test in `src/test/generated-app.e2e.test.ts`:
  build, pack without lifecycle scripts, install the local tarball, generate
  a fresh application, then install its published dependencies. Do not
  accidentally test a linked CLI or unpublished Core checkout.
- For every distinct supported compiler/tooling configuration, verify the
  generated file tree and manifest, run installed type checking, build,
  lint and formatting checks where configured, and execute application
  tests. Verify schema paths and compiler versions against installed packages;
  check clean output before testing fix/write commands. Exercise agent-specific
  paths/shims and ensure the opt-out is clean.
- Start the compiled server on loopback with `PORT=0`; wait for the reported
  listening address, verify HTTP behavior, reject invalid runtime config,
  and check termination. On Windows SIGTERM has immediate-termination
  semantics; do not assert Unix graceful-exit behavior there.
- Use the existing subprocess helpers in `src/test/commands.ts`. Avoid
  shell interpolation, fixed ports, unbounded sleeps and global process kills.
  Remove inherited node:test reporter context for nested runners, use bounded
  waits, assert actual passing test counts, and clean up child process trees
  and temporary files even on failures.

## Validation

From the repository root:

```sh
npm run build
npm run lint
npm run test:unit
npm run test:e2e
```

Run build, lint and `npm test` before completing source or tooling changes.
The end-to-end suite requires npm registry access; it exercises the generated
app's scripts rather than the CLI lint configuration. CI covers Node 22/24
on Linux, macOS and Windows. Local Ubuntu simulation is useful but cannot
replace Windows and macOS checks. For documentation-only or contributor-skill
changes, validate skill frontmatter, router links and affected package paths
instead. Report actual results, failures and skipped checks.
