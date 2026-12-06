---
name: typescript-magician
description: Diagnose difficult TypeScript compiler errors and design generic APIs, conditional types, precise inference, overloads or branded identifiers. Not for routine annotations.
---

# Advanced TypeScript

Reproduce the error with `npm run build`; identify the boundary where inference,
constraint, narrowing or variance is lost. Check the installed dependency's
public declarations before attempting to change a caller's types.

- Prefer existing inferred types, generic constraints and indexed access rather
  than independently declaring the same shape. Use `satisfies` for shape checks
  that retain literal information; use `as const` only for deliberate immutability
  and literal inference.
- Keep dependency maps and TypeBox schema literals precise so Stratify can infer
  provider values and route inputs. Avoid widening them to generic dictionaries.
- For conditional types, check distribution over unions, `never` and `unknown`.
  Use tuple wrapping when a non-distributive condition is intended. Avoid deep
  recursive type transformations without a demonstrated need.
- Prefer discriminated unions and ordinary narrowing to overloads when possible.
  Ensure overload implementations preserve every declared case. Check variance
  when passing callbacks or substituting providers; a cast is not a fix.
- Add compile-time usage examples for fragile public inference and negative
  cases when needed. Preserve runtime validation and build/test all affected callers.

Consult the [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
for compiler mechanics rather than copying complex types blindly.
