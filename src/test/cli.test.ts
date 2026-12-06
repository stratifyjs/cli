import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { type TestContext, test } from "node:test";
import { fileURLToPath } from "node:url";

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
});

test("CLI rejects an existing application", async (t) => {
  const cwd = await temporaryDirectory(t);
  await mkdir(join(cwd, "existing-app"));
  const result = runCli(cwd, ["new", "existing-app"]);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /already exists/);
  assert.deepEqual(await readdir(join(cwd, "existing-app")), []);
});
