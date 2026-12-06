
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

The scaffold includes generic coding-agent instructions and skills by default.
Use `--agent` to select a specific tool, or `none` to skip agent files:

```bash
npx stratify-cli new my-app --agent claude
npx stratify-cli new my-app --agent none
```

## Development

Use Node.js 22 or 24 and npm from the CLI repository:

```bash
npm ci --ignore-scripts
npm run build
npm run lint
```

## Testing

```bash
npm test          # all tests
npm run test:unit # unit and CLI integration tests
npm run test:e2e  # build, start and test a generated application
```

End-to-end tests require access to npm to install the generated application's dependencies.

## Contributing

Start with [AGENTS.md](AGENTS.md) for repository conventions and the focused
contributor skills in [`.agents/skills/`](.agents/skills/). These are separate
from the application skills distributed by the scaffold.
