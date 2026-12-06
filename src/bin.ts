#!/usr/bin/env node
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { type Agent, agentChoices, isAgent } from "./agents.js";
import { runNew } from "./new.js";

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

  Default agent: generic. Use --agent none to skip agent files.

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
  try {
    const { values } = parseArgs({
      args,
      options: { agent: { type: "string" } },
      allowPositionals: false,
    });
    if (values.agent !== undefined) {
      if (!isAgent(values.agent)) {
        throw new Error(`Invalid agent. Choose ${agentChoices}.`);
      }
      agent = values.agent;
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }

  const templateDir = fileURLToPath(new URL("../template/", import.meta.url));
  await runNew({ appName: name, templateDir, agent });
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
