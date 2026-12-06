# AGENTS

`@stratify/cli` generates ready-to-use Stratify applications. Keep the
generator small, portable and predictable; preserve the public command-line
interface unless an intentional change is required.

Work from this repository root. Preserve unrelated work; never commit
secrets, generated artifacts or installed dependencies. Do not weaken tests
or TypeScript safety. Commit, push, publish or add dependencies only when
authorized.

## Skill router

Read the matching local skills before making changes.

| Task | Skill |
| --- | --- |
| Branches, commits and contributions | [cli-git-workflow](.agents/skills/cli-git-workflow/SKILL.md) |
| Commands, flags, templates and generated agent support | [cli-scaffolding](.agents/skills/cli-scaffolding/SKILL.md) |
| Security-sensitive input, filesystem, subprocess, scaffold, dependency, CI and publication changes | [cli-security](.agents/skills/cli-security/SKILL.md) |
| Unit, integration and end-to-end tests | [cli-testing](.agents/skills/cli-testing/SKILL.md) |
| Compiler, lint/format configuration, dependencies, build, packaging, CI and releases | [cli-toolchain](.agents/skills/cli-toolchain/SKILL.md) |

Use Git guidance before edits, scaffold and testing guidance for behavior
changes, and toolchain guidance when changing dependencies or package output.
Apply security guidance to trust boundaries, resource ownership, dependencies,
CI and publication; read only the relevant references.
The contributor skills under `.agents/skills/` govern this repository;
`template/_agents/` contains instructions distributed to generated applications.
Keep these roles separate. The generator's toolchain does not dictate the
generated application's tooling.
