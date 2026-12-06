---
name: safe-typescript
description: Apply strict TypeScript safety at runtime boundaries, DTOs, domain types, state transitions, validation and error handling.
---

# Safe TypeScript

- Keep strict TypeScript enabled. Model untrusted input as `unknown`; validate
  before accessing it. Avoid `any`, double assertions and non-null assertions
  that conceal an unproven invariant.
- Keep runtime schemas with their owning boundary. Use `@sinclair/typebox` and
  `Static<typeof Schema>` to keep validation and transport types aligned.
- Validate environment strings before conversion; default absent values, not
  malformed ones. Keep the existing runtime configuration provider as the single
  access point. Do not leak secret values in validation diagnostics.
- Model closed variants and state transitions with discriminated unions and
  exhaustive checks. Use distinct or branded IDs when confusing them would
  cause a real domain error.
- Represent expected domain failures deliberately; narrow caught `unknown`
  errors before inspecting them. Do not infer useful semantics from an arbitrary
  error message. Keep unexpected failures available for internal logging while
  returning a safe public error.
- Prefer inferred provider/route types to duplicate declarations. Verify types
  with `npm run build` and add runtime tests for rejected and accepted inputs.
