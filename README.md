
# Stratify CLI

Command-line tool for [Stratify](https://www.npmjs.com/package/@stratify/core), a modular Fastify framework with DI and TypeScript support.
It scaffolds a ready-to-use Stratify project with TypeScript and Biome.

## Installation

```bash
npm install -g @stratify/cli
```

## Usage

```bash
npx stratify-cli new <app-name>
```

Creates a new project with:

* Native TypeScript 7 + ESM
* Biome linting and formatting
* Example module under `/src/tasks` (controllers, providers, hooks, installers, adapters)

Then:

```bash
cd <app-name>
npm install
npm run dev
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
