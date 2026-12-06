---
name: cli-scaffolding
description: Change Stratify CLI commands, scaffold options, template files, generated project structure or agent skill routing.
---

# CLI scaffolding

For input, path, file-writing or generated security-default changes, use
[cli-security](../cli-security/SKILL.md).

- `src/bin.ts` owns argument parsing, validation, help and exit status.
  `src/new.ts` owns generation; `src/agents.ts` is the declarative registry
  of supported coding agents, their skill directories and instruction shims.
  Keep defaults noninteractive and validate all options before filesystem writes.
  Reject invalid names, traversal, unknown options and unsupported combinations.
- Never overwrite an existing application directory. Use portable Node path
  and filesystem APIs, resolve the bundled template relative to the installed
  entrypoint, and avoid relying on the caller's checkout or current platform.
- Keep a single application source tree in `template/`. Put reusable changes
  there, not in generated apps or `dist/`. Keep application config behind typed
  TypeBox validation, preserve strict TypeScript and public `@stratify/core`
  imports. Retain ESM `.js` specifiers and explicit application composition.
- Generate project-local agent files from `template/_agents/`; keep that
  internal directory out of the application. Use the selected agent's
  documented directory and instruction shim; router links must resolve.
  Default to generic instructions, and ensure `--agent none` adds no
  agent-specific files. Do not fetch external skills or modify global agent
  configuration as part of scaffolding.
- Keep shared application defaults and declared scripts intact unless the task
  changes them. The CLI's Biome/native TypeScript tooling is independent of
  template dependencies and preferences. Keep compiler and lint presets in
  `src/tooling.ts`, reusable configs in `template/_tooling/`, and copy only
  selected files. The no-lint preset must omit lint/format scripts and deps.
- Update help, relevant README examples and tests when flags or defaults change.
  Keep new choices in a typed registry instead of duplicating option logic.
  Validate every supported configuration and invalid combination using
  [cli-testing](../cli-testing/SKILL.md).
