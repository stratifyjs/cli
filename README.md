
# Stratify CLI

Command-line tool for [Stratify](https://www.npmjs.com/package/@stratify/core), a modular Fastify framework with DI and TypeScript support.
It scaffolds a ready-to-use Stratify project with TypeScript, ESLint, and Prettier.

## Installation

```bash
npm install -g @stratify/cli
```

## Usage

```bash
npx stratify-cli new <app-name>
```

Creates a new project with:

* TypeScript + ESM
* ESLint and Prettier setup
* Example module under `/src/tasks` (controllers, providers, hooks, installers, adapters)

Then:

```bash
cd <app-name>
npm install
npm run dev
```

## Contributing and testing

Use Node.js 22 or 24 and npm from the CLI repository:

```bash
npm ci --ignore-scripts
npm run test:unit  # fast filesystem and command-line tests (no network)
npm run test:e2e   # build and pack the CLI; generate and validate an app
npm test          # both suites
```

The end-to-end test installs the freshly packed CLI and its generated app in
temporary directories. It installs the app's published dependencies from npm
with lifecycle scripts disabled, builds and lints the app, starts the compiled
server on a loopback address and an OS-assigned port, verifies a real HTTP
response, stops the server, and runs the app's own tests. It requires network
access to npm, but does not publish packages or require registry credentials.

### Optional local GitHub Actions simulation

With Docker and [act](https://github.com/nektos/act) installed, you can run both
Ubuntu jobs from the actual CI workflow locally (Node.js 22 and 24):

```bash
act pull_request -W .github/workflows/ci.yml \
  --matrix os:ubuntu-latest \
  -P ubuntu-latest=ghcr.io/catthehacker/ubuntu:act-24.04 \
  --container-daemon-socket - --network bridge \
  --secret-file /dev/null --env-file /dev/null --var-file /dev/null \
  --secret GITHUB_TOKEN= --privileged=false
```

Run this only with trusted local code and do not supply personal tokens or
publishing secrets. `act` is optional and is not a dependency of the CLI.
The container approximates a Linux runner; GitHub-hosted CI remains the
authoritative check for Linux, macOS and Windows.
