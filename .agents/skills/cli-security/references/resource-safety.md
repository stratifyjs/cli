# Resource ownership and process safety

## Files, subprocesses and bounded work

- Identify who owns each destination, temporary directory, file handle, timer,
  stream, socket and child process. Register cleanup as soon as ownership is
  acquired and await it on failure as well as success. Never recursively
  delete a caller-owned path or unrelated files to recover from generation
  failure; preserve existing project data.
- Review `src/test/commands.ts` when changing process execution. Prefer a
  known executable with a separate argument array and shell execution
  disabled. Check executable resolution, working directory and environment.
  Keep user values out of shell fragments and do not run generated or
  downloaded code merely to inspect it. On Windows, use the existing Node/npm
  entrypoint approach rather than constructing shell commands for scripts.
- Keep child environments free of unnecessary credentials. Isolate builds
  and tests from publication credentials, real application databases and
  developer secrets. Use synthetic configuration in fixtures and avoid
  printing sensitive environment data.
- Bound child runtime and captured output; drain stdout and stderr. A
  timeout on a promise does not cancel the underlying process. Handle
  startup errors and process completion, and stop only the owned process
  tree with platform-appropriate cleanup. Never use global process kills.
- Keep file traversal and input-driven work finite. Avoid unnecessary
  buffering or unlimited parallel installs. For streams, handle errors,
  respect backpressure, and close or cancel owned work. Do not raise
  listener, memory or timeout limits simply to conceal a resource problem.
- For generated server tests, use loopback and OS-assigned ports, wait for
  readiness with a deadline, verify ordinary HTTP behavior, and close the
  server before removing its temporary directory. Respect Windows and Unix
  termination differences.

## Validate ownership and cleanup

- Use [CLI testing](../../cli-testing/SKILL.md) for bounded, deterministic
  assertions about untouched existing files, returned exit status, completed
  cleanup and closed child processes. Prefer explicit resource ownership
  checks over timing guesses or exact heap-size assertions.
- For suspected memory retention, compare equivalent ordinary workloads in
  a disposable process. Observe heap, RSS and active resources as appropriate;
  rising RSS alone does not establish a JavaScript heap leak. Profile only
  when needed; heap snapshots can expose data and require substantial
  memory. Keep diagnostic artifacts private and out of the package.

## Official references

- [Node.js child processes](https://nodejs.org/api/child_process.html)
- [Node.js filesystem](https://nodejs.org/api/fs.html) and [streams](https://nodejs.org/api/stream.html)
- [Node.js process API](https://nodejs.org/api/process.html)
- [Node.js memory diagnostics](https://nodejs.org/en/learn/diagnostics/memory)
- [Node.js heap snapshot precautions](https://nodejs.org/en/learn/diagnostics/memory/using-heap-snapshot)
