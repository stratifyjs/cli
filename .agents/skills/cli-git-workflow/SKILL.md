---
name: cli-git-workflow
description: Choose a CLI contribution branch and prepare scoped Angular-style commits and pull requests safely.
---

# CLI Git workflow

- Inspect branch, status, staged changes and remotes before edits. Confirm
  whether to create a task branch or continue on the current branch; an
  explicit existing choice suffices. Base new branches on updated upstream
  main (or release branch), respecting forks and fast-forward-only updates.
  Never auto-stash, reset, discard or force-push.
- When authorized, stage only relevant files, run applicable
  [checks](../cli-testing/SKILL.md), and inspect the staged diff and
  `git diff --cached --check`.
- Commit as `type(scope): imperative summary`, without a final period, e.g.
  `feat(template): add a scaffold option`. Use Angular conventions; document
  incompatible CLI or scaffold changes with a `BREAKING CHANGE:` footer
  describing their migration.
- PRs explain motivation, generated application impact, compatibility and
  validation. Do not commit, push, open or merge PRs, or tag without authorization.
