import assert from "node:assert/strict";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createInterface } from "node:readline";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { verifyAgentSkills, verifyNoAgentSkills } from "./agent-skills.js";
import {
  forceStop,
  runCommand,
  runNpm,
  startCommand,
  within,
} from "./commands.js";

import {
  toolingCases,
  verifyInstalledSchemas,
  verifyTooling,
} from "./tooling-cases.js";

const CLI_ROOT = fileURLToPath(new URL("../../", import.meta.url));
const INSTALL_TIMEOUT = 300_000;
const HOST = "127.0.0.1";

async function waitForAddress(server: ReturnType<typeof startCommand>) {
  const lines = createInterface({ input: server.child.stdout });
  try {
    return await within(
      Promise.race([
        new Promise<URL>((resolve) => {
          lines.on("line", (line) => {
            let entry: unknown;
            try {
              entry = JSON.parse(line);
            } catch {
              return;
            }
            if (
              !entry ||
              typeof entry !== "object" ||
              !("msg" in entry) ||
              entry.msg !== "Application ready" ||
              !("address" in entry) ||
              typeof entry.address !== "string"
            )
              return;
            const address = URL.parse(entry.address);
            if (
              address?.protocol === "http:" &&
              address.hostname === HOST &&
              address.port &&
              !address.username &&
              !address.password
            ) {
              resolve(address);
            }
          });
        }),
        server.exited.then((exit) => {
          throw new Error(
            `Server exited before readiness (${exit.code ?? exit.signal})`,
          );
        }),
      ]),
      30_000,
      "server readiness",
    );
  } finally {
    lines.close();
  }
}

async function verifyServer(appDirectory: string) {
  // Use the same compiled entrypoint as npm start, without an npm shell parent.
  const server = startCommand(["dist/main.js"], appDirectory, {
    ...process.env,
    HOST,
    PORT: "0",
  });
  try {
    const address = await waitForAddress(server);
    const response = await fetch(new URL("/tasks", address), {
      signal: AbortSignal.timeout(5_000),
      redirect: "error",
      headers: { connection: "close" },
    });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("x-fastify-version") ?? "", /^5\./);
    const body: unknown = await response.json();
    assert.deepEqual(body, {
      tasks: [{ id: "t1", title: "Read Stratify docs", done: false }],
    });
    assert.equal(server.child.exitCode, null, "server should still be running");
    assert.ok(server.child.kill("SIGTERM"), "server should accept termination");
    const exit = await within(server.exited, 10_000, "server shutdown");
    assert.ifError(exit.error);
    if (process.platform === "win32") {
      // Windows emulates SIGTERM as immediate termination, not graceful shutdown.
      assert.equal(exit.signal, "SIGTERM");
    } else {
      assert.equal(exit.code, 0, "server must shut down gracefully");
      assert.equal(exit.signal, null);
    }
  } catch (error) {
    throw new Error(
      `Generated server failed: ${String(error)}\n${server.logs()}`,
    );
  } finally {
    if (!server.isFinished()) await forceStop(server);
  }
}

async function verifyInvalidConfig(
  appDirectory: string,
  environment: NodeJS.ProcessEnv,
  field: "HOST" | "PORT",
) {
  const server = startCommand(["dist/main.js"], appDirectory, {
    ...process.env,
    HOST,
    PORT: "0",
    ...environment,
  });
  try {
    const exit = await within(
      server.exited,
      10_000,
      "invalid configuration rejection",
    );
    assert.ifError(exit.error);
    assert.equal(exit.code, 1, server.logs());
    assert.match(
      server.logs(),
      new RegExp(`Invalid runtime configuration: ${field}:`),
    );
  } finally {
    if (!server.isFinished()) await forceStop(server);
  }
}

function verifyTestResults(output: string) {
  const tests = Number(output.match(/^# tests (\d+)$/m)?.[1]);
  const passed = Number(output.match(/^# pass (\d+)$/m)?.[1]);
  assert.ok(tests >= 8, `Expected the generated tests to execute:\n${output}`);
  assert.match(output, /# Subtest: runtime config/);
  assert.equal(passed, tests, output);
  assert.match(output, /^# fail 0$/m);
  assert.match(output, /^# cancelled 0$/m);
  assert.match(output, /^# skipped 0$/m);
}

test("the packaged CLI generates working applications for every tooling preset", async (t) => {
  // Spaces exercise URL-to-path conversion and subprocess argument handling.
  const root = await mkdtemp(join(tmpdir(), "stratify cli e2e-"));
  t.after(() =>
    rm(root, {
      recursive: true,
      force: true,
      maxRetries: 5,
      retryDelay: 200,
    }),
  );
  const tools = join(root, "cli-installation");
  const projects = join(root, "projects");
  await mkdir(tools);
  await mkdir(projects);
  await writeFile(
    join(tools, "package.json"),
    JSON.stringify({ name: "cli-test", private: true }),
  );

  t.diagnostic("Pack the built CLI");
  await runNpm(
    "npm pack",
    ["pack", "--ignore-scripts", "--pack-destination", root],
    CLI_ROOT,
  );
  const tarballs = (await readdir(root)).filter((file) =>
    file.endsWith(".tgz"),
  );
  assert.equal(tarballs.length, 1);

  t.diagnostic("Install the local CLI tarball");
  await runNpm(
    "install packed CLI",
    [
      "install",
      "--offline",
      "--ignore-scripts",
      "--no-audit",
      join(root, tarballs[0]),
    ],
    tools,
  );
  const installedCli = join(tools, "node_modules", "@stratify", "cli");
  const manifest: unknown = JSON.parse(
    await readFile(join(installedCli, "package.json"), "utf8"),
  );
  assert.ok(manifest && typeof manifest === "object" && "bin" in manifest);
  assert.deepEqual(manifest.bin, { "stratify-cli": "dist/bin.js" });
  assert.ok(
    !(await readdir(join(installedCli, "dist"))).includes("test"),
    "test harness must not ship in the npm package",
  );

  for (const [lint, compiler] of toolingCases) {
    await t.test(`${lint} / TypeScript ${compiler}`, async (t) => {
      const appName = `app-${lint}-ts${compiler}`;
      const appDirectory = join(projects, appName);
      t.after(() =>
        rm(appDirectory, {
          recursive: true,
          force: true,
          maxRetries: 5,
          retryDelay: 200,
        }),
      );

      // Exercise defaults, a non-default agent and the agent opt-out in the
      // packaged CLI, without multiplying installs by every agent choice.
      const options =
        lint === "eslint"
          ? []
          : [
              "--lint",
              lint,
              "--typescript",
              compiler,
              "--agent",
              lint === "biome" && compiler === "7" ? "claude" : "none",
            ];
      await runCommand(
        "scaffold application",
        [join(installedCli, "dist", "bin.js"), "new", appName, ...options],
        projects,
      );
      await verifyTooling(appDirectory, [lint, compiler]);
      const appManifest: unknown = JSON.parse(
        await readFile(join(appDirectory, "package.json"), "utf8"),
      );
      assert.ok(
        appManifest &&
          typeof appManifest === "object" &&
          "name" in appManifest &&
          "scripts" in appManifest,
      );
      assert.equal(appManifest.name, appName);
      assert.ok(
        appManifest.scripts &&
          typeof appManifest.scripts === "object" &&
          "start" in appManifest.scripts,
      );
      assert.equal(appManifest.scripts.start, "node dist/main.js");
      assert.equal(
        await readFile(join(appDirectory, ".gitignore"), "utf8"),
        await readFile(join(installedCli, "template", "_gitignore"), "utf8"),
      );
      assert.ok(!(await readdir(appDirectory)).includes("_gitignore"));
      if (lint === "eslint") {
        await verifyAgentSkills(appDirectory, ".agents/skills");
      } else if (lint === "biome" && compiler === "7") {
        await verifyAgentSkills(appDirectory, ".claude/skills", {
          file: "CLAUDE.md",
          content: "@AGENTS.md\n",
        });
      } else {
        await verifyNoAgentSkills(appDirectory);
      }

      t.diagnostic(
        "Install published dependencies (without lifecycle scripts)",
      );
      await runNpm(
        "install application dependencies",
        [
          "install",
          "--ignore-scripts",
          "--include=dev",
          "--include=optional",
          "--package-lock=true",
        ],
        appDirectory,
        INSTALL_TIMEOUT,
      );
      const installedCompiler: unknown = JSON.parse(
        await readFile(
          join(appDirectory, "node_modules", "typescript", "package.json"),
          "utf8",
        ),
      );
      assert.ok(
        installedCompiler &&
          typeof installedCompiler === "object" &&
          "version" in installedCompiler,
      );
      assert.match(
        String(installedCompiler.version),
        new RegExp(`^${compiler}\\.`),
      );
      await verifyInstalledSchemas(appDirectory, lint);
      t.diagnostic("Type-check application and tests");
      await runNpm(
        "type-check application",
        ["run", "typecheck"],
        appDirectory,
      );
      t.diagnostic("Build the application");
      await runNpm("build application", ["run", "build"], appDirectory);
      if (lint !== "none") {
        t.diagnostic("Lint and check formatting");
        await runNpm("lint application", ["run", "lint"], appDirectory);
        await runNpm("check formatting", ["run", "format:check"], appDirectory);
        t.diagnostic("Verify lint fixer and formatter scripts");
        await runNpm("apply lint fixes", ["run", "lint:fix"], appDirectory);
        await runNpm("format application", ["run", "format"], appDirectory);
        await runNpm("lint after fixes", ["run", "lint"], appDirectory);
        await runNpm(
          "check formatting after fixes",
          ["run", "format:check"],
          appDirectory,
        );
      }
      t.diagnostic("Reject invalid server configuration");
      for (const port of ["", "abc", "-1", "65536"]) {
        await verifyInvalidConfig(appDirectory, { PORT: port }, "PORT");
      }
      await verifyInvalidConfig(appDirectory, { HOST: "" }, "HOST");
      t.diagnostic("Start the compiled server, verify HTTP and stop it");
      await verifyServer(appDirectory);
      t.diagnostic("Run the generated application's tests");
      const output = await runNpm(
        "test application",
        ["test", "--", "--test-reporter=tap"],
        appDirectory,
      );
      verifyTestResults(output);
      t.diagnostic(output);
    });
  }
});
