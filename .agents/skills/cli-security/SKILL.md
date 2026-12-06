---
name: cli-security
description: Review security-sensitive CLI and scaffold changes, filesystem and process safety, generated application defaults, npm supply-chain security, CI and maintainer safeguards. Use for relevant implementation changes, defensive reviews and security response, not routine edits.
---

# CLI security

The CLI runs with the invoking user's filesystem permissions. Its bundled
template and agent registry are reviewed package content; command arguments,
environment values and the state of the destination filesystem are external
inputs. The generated application has its own runtime trust boundaries.
Do not treat TypeScript types, agent instructions or a successful npm audit
as a security boundary.

Read only the references relevant to the task:

| Concern | Reference |
| --- | --- |
| Inputs, destination paths, file generation and generated application defaults | [secure-scaffolding.md](references/secure-scaffolding.md) |
| Subprocesses, temporary directories, memory, timeouts and cleanup | [resource-safety.md](references/resource-safety.md) |
| Dependencies, package artifacts, CI permissions, npm publishing and vulnerability response | [maintainer-security.md](references/maintainer-security.md) |

Use [cli-scaffolding](../cli-scaffolding/SKILL.md) for the generator contract,
[cli-testing](../cli-testing/SKILL.md) for bounded safety regressions and
[cli-toolchain](../cli-toolchain/SKILL.md) for compatibility and release checks.
Verify version-dependent capabilities against supported Node/npm versions and
official documentation before altering controls.

For defensive reviews, inspect the relevant inputs, ownership and existing
controls. Separate confirmed findings from possible risks and missing
evidence. Report locations, impact, priority, remediation, validation and
remaining uncertainty. Use disposable local state and ordinary bounded tests
of expected safety properties, not live third-party targets or exploit
reproduction. Keep sensitive findings and diagnostics private.

Security guidance does not authorize new dependencies, repository or account
changes, external reports or publication. Keep contributor security skills
out of the shipped template; application security defaults belong in
`template/` when a scaffold change is expressly in scope.
