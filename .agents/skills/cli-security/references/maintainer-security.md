# Open-source maintainer and supply-chain security

Inspect the CLI manifest, lockfile, template manifest, workflows, security
policy and available repository settings. A checked-in configuration is not
evidence that a remote control is enabled. Policy and account changes require
maintainer authorization.

## Dependencies and package trust

- Before adding or upgrading dependencies, justify their purpose and verify
  package identity, registry, license, maintenance, upstream release and
  security policy. Review lockfile changes, resolved origins, integrity
  metadata and lifecycle scripts. Inspect the actual published artifact;
  a familiar source repository does not establish tarball contents.
- Use the committed CLI lockfile and `npm ci --ignore-scripts`. Run reviewed
  project scripts explicitly in an isolated environment. Skipping install
  hooks does not make imported dependencies or subsequently executed scripts
  safe. Do not run an unreviewed package or `npx` command to inspect it.
- The CLI lockfile governs its development build, not future generated
  installations. Review `template/package.json` and every supported tooling
  selection separately. Verify actual dependency resolution in fresh
  generated projects; commit the CLI lockfile when intentionally updating
  its dependencies. Review generated application runtime and dev tools,
  their Node engines, peers and platform-specific dependencies.
- For dependency updates or audits, check advisories with `npm audit`,
  separating runtime (`--omit=dev`) and full-tree (`--include=dev`) results
  for the CLI and relevant generated applications. Record paths, severity,
  exposure, compatible fixes and remaining findings. Audits contact the
  configured registry. Never force incompatible audit fixes or suppress
  alerts just to clear a gate. A clean audit is not proof of package safety.
- Consider supported install-script controls, release-age policies,
  signature/provenance checks (`npm audit signatures`) and SBOM generation
  (`npm sbom`) where appropriate. Verify current npm documentation and
  compatibility; preserve an approved path for urgent fixes.

## Package artifact and consumer checks

- Treat the built tarball as the delivered product. Review the manifest's
  `bin`, `type`, `files`, license and publish settings together. Check that the
  installed command resolves its bundled template, and that consumers do
  not need the generator's dev toolchain to execute it.
- Follow [CLI toolchain](../../cli-toolchain/SKILL.md) and
  [CLI testing](../../cli-testing/SKILL.md) for build, lint and tests.
  Inspect `npm pack --dry-run --ignore-scripts` before distribution. The
  allowlist includes compiled CLI files and the application template, not
  contributor skills, the test harness, local configuration, secrets or
  diagnostic dumps. Check the actual generated project as well as the
  tarball; do not confuse template agent skills with contributor skills.
- For package or scaffold changes, retain the packed end-to-end consumer
  check: build, pack locally, install the tarball in a fresh disposable
  directory, generate applications and validate their intended dependencies,
  scripts, startup and shutdown. Exercise supported configuration choices
  and operating systems; never publish merely to test a package.

## GitHub repository and CI

- Use strong maintainer authentication (prefer phishing-resistant 2FA),
  least-privilege collaborators, protected default/release branches and tags,
  and review and required checks appropriate to the project. Treat workflow,
  template and dependency changes as security-sensitive.
- Default workflow tokens to read-only or no permissions; grant additional
  permissions only to the job that needs them. Pin third-party actions to
  reviewed full commit SHAs or use supported workflow dependency locking for
  covered actions. Pin reusable workflow calls to full commit SHAs even when
  a lockfile is used. Do not persist checkout credentials when Git writes
  are unnecessary.
- Run pull-request tests without publication credentials or write access.
  Never execute untrusted contributions in privileged
  `pull_request_target` or `workflow_run` jobs. Pass event values as data,
  not interpolated shell source. Separate trusted release builds and
  artifacts from PR jobs. Prefer clean release builds; do not rely on log
  masking to protect secrets.
- Review the existing CI, Dependabot configuration and Scorecard workflow
  before adding new scanners. Assess template dependency coverage separately
  from the root manifest. Review dependency alerts, dependency review,
  code scanning and secret scanning/push protection where available; do
  not blindly auto-merge upgrades or dismiss findings.
- Use the versioned OpenSSF OSPS Baseline for controls suited to the
  project's maturity. Record the version, level and evidence if assessing
  conformance. Scorecard measures practices, not secure-code guarantees or
  proof of baseline compliance.

## npm publishing and vulnerability response

- For authorized releases, prefer npm trusted publishing (OIDC) instead of
  persistent write tokens. Verify supported runners, npm and Node versions,
  exact package, repository, workflow and environment. Grant publication
  OIDC only to the publish job. Require maintainer 2FA; consider staged
  publishing with human approval when supported. Verify trusted publishing
  before restricting other token access; account changes require approval.
- Build from reviewed source in a clean environment, inspect the packed
  artifact and verify the consumer installation. Preserve provenance where
  supported; it attests to origin, not safety. Follow the release section
  of [CLI toolchain](../../cli-toolchain/SKILL.md) for compatibility,
  authorization and verification of the registry state.
- Maintain a security policy with supported versions, a private reporting
  channel and response expectations. Prefer GitHub private vulnerability
  reporting or the project's documented private channel. Confirm affected
  CLI and scaffold versions; consider whether existing generated projects
  require remediation independently of a new CLI release. Coordinate patches,
  advisories and communication with maintainers. Keep sensitive findings
  out of public issues, logs and artifacts before coordinated disclosure.
  Do not report externally, publish advisories, rotate credentials or
  publish packages without authorization. Recommend prompt revocation and
  investigation for suspected credential exposure without exposing the secret.

## Official references

- [npm ci](https://docs.npmjs.com/cli/v11/commands/npm-ci/) and [lockfile](https://docs.npmjs.com/cli/v11/configuring-npm/package-lock-json/)
- [npm audit](https://docs.npmjs.com/cli/v11/commands/npm-audit/), [npm configuration](https://docs.npmjs.com/cli/v11/using-npm/config/) and [npm SBOM](https://docs.npmjs.com/cli/v11/commands/npm-sbom/)
- [npm pack](https://docs.npmjs.com/cli/v11/commands/npm-pack/) and [package.json](https://docs.npmjs.com/cli/v11/configuring-npm/package-json/)
- [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use)
- [GitHub repository security](https://docs.github.com/en/code-security/getting-started/quickstart-for-securing-your-repository) and [dependency review](https://docs.github.com/en/code-security/concepts/supply-chain-security/dependency-review)
- [OpenSSF OSPS Baseline](https://baseline.openssf.org/) and [Scorecard](https://scorecard.dev/)
- [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/), [2FA](https://docs.npmjs.com/requiring-2fa-for-package-publishing-and-settings-modification/) and [provenance](https://docs.npmjs.com/generating-provenance-statements/)
- [OpenSSF vulnerability disclosure for maintainers](https://oss-vulnerability-guide.openssf.org/maintainer-guide.html)
