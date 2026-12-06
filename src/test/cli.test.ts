import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { fileURLToPath } from "node:url";
import { verifyAgentSkills, verifyNoAgentSkills } from "./agent-skills.js";

import { toolingCases, verifyTooling } from "./tooling-cases.js";

const cli = fileURLToPath(new URL("../bin.ts", import.meta.url));
const loader = import.meta.resolve("tsx/esm");

async function temporaryDirectory(t: TestContext) {
  const directory = await mkdtemp(join(tmpdir(), "stratify-cli-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return directory;
}

function runCli(cwd: string, args: string[]) {
  const result = spawnSync(
    process.execPath,
    ["--import", loader, cli, ...args],
    {
      cwd,
      encoding: "utf8",
      timeout: 15_000,
    },
  );
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  return result;
}

for (const { args, diagnostic } of [
  { args: [], diagnostic: /Usage:/ },
  { args: ["unknown"], diagnostic: /Usage:/ },
  { args: ["new"], diagnostic: /valid app name/ },
  { args: ["new", ""], diagnostic: /valid app name/ },
  { args: ["new", "two words"], diagnostic: /valid app name/ },
  { args: ["new", "-app"], diagnostic: /valid app name/ },
  { args: ["new", "my-app", "--agent"], diagnostic: /argument/ },
  {
    args: ["new", "my-app", "--agent", "unknown"],
    diagnostic: /Invalid agent/,
  },
  {
    args: ["new", "my-app", "--agent", "../outside"],
    diagnostic: /Invalid agent/,
  },
  {
    args: ["new", "my-app", "--agent", "__proto__"],
    diagnostic: /Invalid agent/,
  },
  { args: ["new", "my-app", "--unknown"], diagnostic: /Unknown option/ },
  { args: ["new", "my-app", "--lint"], diagnostic: /argument/ },
  { args: ["new", "my-app", "--typescript"], diagnostic: /argument/ },
  {
    args: ["new", "my-app", "--lint", "../outside"],
    diagnostic: /Invalid lint preset/,
  },
  {
    args: ["new", "my-app", "--lint", "__proto__"],
    diagnostic: /Invalid lint preset/,
  },
  {
    args: ["new", "my-app", "--lint", "unknown"],
    diagnostic: /Invalid lint preset/,
  },
  {
    args: ["new", "my-app", "--typescript", "latest"],
    diagnostic: /Invalid TypeScript version/,
  },
  {
    args: ["new", "my-app", "--typescript", "5"],
    diagnostic: /Invalid TypeScript version/,
  },
  {
    args: ["new", "my-app", "--typescript", "__proto__"],
    diagnostic: /Invalid TypeScript version/,
  },
  {
    args: ["new", "my-app", "--typescript", "7"],
    diagnostic: /ESLint does not yet support TypeScript 7/,
  },
  {
    args: ["new", "my-app", "--lint", "eslint", "--typescript", "7"],
    diagnostic: /ESLint does not yet support TypeScript 7/,
  },
]) {
  test(`CLI rejects ${JSON.stringify(args)}`, async (t) => {
    const cwd = await temporaryDirectory(t);
    const result = runCli(cwd, args);
    assert.equal(result.status, 1);
    assert.match(result.stderr, diagnostic);
    assert.deepEqual(await readdir(cwd), []);
  });
}

test("CLI generates an application and prints next steps", async (t) => {
  const cwd = await temporaryDirectory(t);
  const result = runCli(cwd, ["new", "  my_app-1  "]);
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /Scaffolded "my_app-1" successfully/);
  assert.match(result.stdout, /npm install/);
  const manifest: unknown = JSON.parse(
    await readFile(join(cwd, "my_app-1", "package.json"), "utf8"),
  );
  assert.ok(manifest && typeof manifest === "object" && "name" in manifest);
  assert.equal(manifest.name, "my_app-1");
  await verifyAgentSkills(join(cwd, "my_app-1"), ".agents/skills");
  await verifyTooling(join(cwd, "my_app-1"), ["eslint", "6"]);
});

const agentCases: Array<[string, string, { file: string; content: string }?]> =
  [
    ["generic", ".agents/skills"],
    [
      "claude",
      ".claude/skills",
      { file: "CLAUDE.md", content: "@AGENTS.md\n" },
    ],
    ["codex", ".agents/skills"],
    ["copilot", ".github/skills"],
    ["cursor", ".agents/skills"],
    ["opencode", ".agents/skills"],
    [
      "gemini",
      ".agents/skills",
      { file: "GEMINI.md", content: "@./AGENTS.md\n" },
    ],
    ["antigravity", ".agents/skills"],
    ["grok", ".grok/skills"],
    ["junie", ".agents/skills"],
    ["windsurf", ".agents/skills"],
    ["devin", ".agents/skills"],
    ["warp", ".agents/skills"],
    ["cline", ".cline/skills"],
    ["pi", ".agents/skills"],
    ["qwen", ".agents/skills"],
    ["vibe", ".agents/skills"],
    ["kiro", ".kiro/skills"],
    ["other", ".agents/skills"],
  ];

for (const [agent, skillsDir, instructions] of agentCases) {
  test(`CLI generates project-local skills for ${agent}`, async (t) => {
    const cwd = await temporaryDirectory(t);
    const result = runCli(cwd, ["new", "my-app", "--agent", agent]);
    assert.equal(result.status, 0, result.stderr);
    await verifyAgentSkills(join(cwd, "my-app"), skillsDir, instructions);
  });
}

test("CLI can generate an application without agent files", async (t) => {
  const cwd = await temporaryDirectory(t);
  const result = runCli(cwd, ["new", "my-app", "--agent", "none"]);
  assert.equal(result.status, 0, result.stderr);
  const appDirectory = join(cwd, "my-app");
  await readFile(join(appDirectory, "package.json"), "utf8");
  await verifyNoAgentSkills(appDirectory);
});

test("CLI rejects an existing application", async (t) => {
  const cwd = await temporaryDirectory(t);
  await mkdir(join(cwd, "existing-app"));
  const result = runCli(cwd, ["new", "existing-app"]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /already exists/);
  assert.deepEqual(await readdir(join(cwd, "existing-app")), []);
});

for (const [lint, compiler] of toolingCases) {
  test(`CLI generates ${lint} with TypeScript ${compiler}`, async (t) => {
    const cwd = await temporaryDirectory(t);
    const result = runCli(cwd, [
      "new",
      "my-app",
      "--lint",
      lint,
      "--typescript",
      compiler,
      "--agent",
      "none",
    ]);
    assert.equal(result.status, 0, result.stderr);
    const directory = join(cwd, "my-app");
    await verifyTooling(directory, [lint, compiler]);
    await verifyNoAgentSkills(directory);
  });
}

test("CLI uses TypeScript 6 when only the lint preset is selected", async (t) => {
  const cwd = await temporaryDirectory(t);
  const result = runCli(cwd, ["new", "my-app", "--lint=biome"]);
  assert.equal(result.status, 0, result.stderr);
  await verifyTooling(join(cwd, "my-app"), ["biome", "6"]);
});

test("CLI usage describes the configurable defaults and choices", async (t) => {
  const cwd = await temporaryDirectory(t);
  const result = runCli(cwd, []);
  assert.match(
    result.stderr,
    /--lint <eslint \| biome \| oxlint \| oxc \| none>/,
  );
  assert.match(result.stderr, /--typescript <6 \| 7>/);
  assert.match(result.stderr, /--agent generic --lint eslint --typescript 6/);
  assert.deepEqual(await readdir(cwd), []);
});
