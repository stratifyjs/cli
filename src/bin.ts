#!/usr/bin/env node
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { type Agent, agentChoices, isAgent } from "./agents.js";
import { runNew } from "./new.js";
import {
  type CompilerVersion,
  compilerChoices,
  defaultCompiler,
  defaultLint,
  isCompilerVersion,
  isLintPreset,
  type LintPreset,
  lintChoices,
} from "./tooling.js";

function sanitizeAppName(value?: string) {
  if (!value) {
    return undefined;
  }

  const trimmed = value.trim();
  if (!trimmed || trimmed.includes("..") || /[\\/]/.test(trimmed)) {
    return undefined;
  }

  return /^[a-z0-9][a-z0-9-_]*$/i.test(trimmed) ? trimmed : undefined;
}

async function main() {
  const [cmd, rawName, ...args] = process.argv
    .slice(2)
    .map((arg) => arg.trim());

  if (!cmd || cmd !== "new") {
    console.error(`Usage:
  npx stratify-cli new <app-name> [--agent <${agentChoices}>]
    [--lint <${lintChoices}>] [--typescript <${compilerChoices}>]

  Defaults: --agent generic --lint ${defaultLint} --typescript ${defaultCompiler}.
  Use --agent none to skip agent files or --lint none to skip linting and formatting.
  ESLint requires TypeScript 6.

Commands:
  new        Scaffold a new Stratify app
`);
    process.exit(1);
  }

  const name = sanitizeAppName(rawName);

  if (!name) {
    console.error(
      "Please provide a valid app name (letters, numbers, dashes or underscores), e.g. npx stratify-cli new my-app",
    );
    process.exit(1);
  }

  let agent: Agent | undefined;
  let lint: LintPreset | undefined;
  let compiler: CompilerVersion | undefined;
  try {
    const { values } = parseArgs({
      args,
      options: {
        agent: { type: "string" },
        lint: { type: "string" },
        typescript: { type: "string" },
      },
      allowPositionals: false,
    });
    if (values.agent !== undefined) {
      if (!isAgent(values.agent)) {
        throw new Error(`Invalid agent. Choose ${agentChoices}.`);
      }
      agent = values.agent;
    }
    if (values.lint !== undefined) {
      if (!isLintPreset(values.lint)) {
        throw new Error(`Invalid lint preset. Choose ${lintChoices}.`);
      }
      lint = values.lint;
    }
    if (values.typescript !== undefined) {
      if (!isCompilerVersion(values.typescript)) {
        throw new Error(
          `Invalid TypeScript version. Choose ${compilerChoices}.`,
        );
      }
      compiler = values.typescript;
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }

  const templateDir = fileURLToPath(new URL("../template/", import.meta.url));
  await runNew({ appName: name, templateDir, agent, lint, compiler });
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
});
