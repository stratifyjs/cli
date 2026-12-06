# Secure scaffolding and generated defaults

## Command and filesystem boundaries

- Validate command names, project names, flags and supported combinations
  before writes. Inspect both `src/bin.ts` and the entry points in
  `src/new.ts`: a TypeScript parameter is not runtime validation. Keep the
  declared naming contract portable across Linux, macOS and Windows, including
  platform-specific filename restrictions. Reject invalid inputs clearly
  rather than silently changing their meaning.
- Resolve output relative to the intended working directory. Preserve
  containment and the no-overwrite contract for existing paths. Account for
  filesystem links, junctions and concurrent changes; a lexical path check
  or an earlier existence check alone does not guarantee safe writes.
  Prefer exclusive creation for newly owned destinations and files. Treat
  unexpected filesystem errors as failures, not proof that a path is absent.
- Resolve the shipped template relative to the installed CLI, not a caller's
  checkout. Copy only intended template entries; do not follow unexpected
  links or introduce external template downloads. Keep internal directories
  out of generated projects. Constrain generated agent paths and filenames
  to the reviewed registry; do not modify global agent configuration.
- Treat names and choices as data. Serialize structured manifests as JSON
  and validate config shapes at their boundaries. Avoid merging arbitrary
  keys into ordinary objects; use explicit allowlists or own-property
  lookups for selection registries. Do not turn input into shell commands
  or executable source.
- Leave installation and execution under the user's control. Do not add
  automatic downloads, install hooks, remote agent instructions, telemetry,
  or credential access as incidental conveniences.
- Keep useful failure messages and nonzero exit status. Do not expose
  environment secrets, registry tokens, or unrelated local file contents
  in diagnostics or generated output.

## Generated applications

- Review `template/` as distributed application source. Keep TypeBox
  validation at configuration/request boundaries, strict TypeScript, public
  Stratify imports and Fastify's lifecycle. Validate runtime configuration
  before listening; do not silently broaden network exposure.
- Keep HTTP validation, error responses, CORS, logging and shutdown defaults
  intentional. Avoid logging secrets or returning internal stack traces.
  Treat authentication, authorization, origin restrictions, rate limiting,
  proxy trust and production deployment as application-specific decisions,
  not assurances supplied by the starter example.
- Keep generated manifests private by default and ignore local secrets and
  generated artifacts. Use placeholder-only examples. Never copy developer
  credentials, machine-specific configuration or contributor-only documents
  into a scaffold.
- Agent skills are guidance, not access control. Inspect generated
  instructions and referenced files as part of the package review; preserve
  opt-out behavior and avoid hidden instructions or automatic external
  execution.
- Verify the expected destination tree, non-overwrite behavior, invalid
  input rejection, and the absence of unrelated files using isolated
  temporary fixtures and [CLI testing](../../cli-testing/SKILL.md).
  Preserve the documented public behavior; do not silently impose an
  incompatible security policy on existing consumers.

## Official references

- [Node.js security best practices](https://nodejs.org/en/learn/getting-started/security-best-practices)
- [Node.js filesystem](https://nodejs.org/api/fs.html) and [path](https://nodejs.org/api/path.html)
- [Fastify validation and serialization](https://fastify.dev/docs/latest/Reference/Validation-and-Serialization/)
- [Fastify server options](https://fastify.dev/docs/latest/Reference/Server/)
