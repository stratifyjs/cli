---
name: clean-code-javascript
description: Improve JavaScript and TypeScript readability during maintainability reviews, substantial refactors or logic restructuring.
---

# Maintainable application code

- Use names that express domain intent, state transitions and side effects.
  Prefer an explicit options object over a sequence of boolean parameters.
- Keep a function at one abstraction level; separate transport, business decisions
  and persistence. Extract a helper when it clarifies intent, not to satisfy a
  fixed line count.
- Keep one architectural responsibility per public file. Keep private helpers
  with their owner; share genuinely reusable capabilities rather than creating
  generic utility collections or pass-through barrels.
- Prefer ordinary control flow and simple data structures before adding a layer,
  pattern or abstraction. Do not build for hypothetical extensions.
- Make mutations and resource ownership explicit. Remove unreachable code only
  after checking supported entrypoints and dynamic registration.
- Preserve intentional behavior, public contracts and error semantics in a
  refactor. Test outcomes rather than implementation transcripts.
