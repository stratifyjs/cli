import assert from "node:assert/strict";
import { promises as fs } from "node:fs";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { runNew } from "../new.js";
import { verifyAgentSkills } from "./agent-skills.js";

const TEMPLATE_FIXTURE = fileURLToPath(
  new URL("../../template/", import.meta.url),
);

async function pathExists(p: string) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

describe("runNew()", () => {
  test("copies template and replaces package name", async () => {
    const tmpRoot = await mkdtemp(join(tmpdir(), "stratify-cli-"));
    const appName = "my-app";
    const target = join(tmpRoot, appName);

    const prevCwd = process.cwd();
    process.chdir(tmpRoot);
    try {
      await runNew({ appName, templateDir: TEMPLATE_FIXTURE });

      const pkgPath = join(target, "package.json");
      assert.ok(await pathExists(pkgPath), "package.json should exist");

      const pkg: unknown = JSON.parse(await fs.readFile(pkgPath, "utf8"));
      assert.ok(pkg && typeof pkg === "object" && "name" in pkg);
      assert.equal(pkg.name, appName);

      const srcDir = join(target, "src");
      assert.ok(await pathExists(srcDir), "src/ should exist");
      assert.equal(
        await fs.readFile(join(target, ".gitignore"), "utf8"),
        await fs.readFile(join(TEMPLATE_FIXTURE, "_gitignore"), "utf8"),
      );
      assert.equal(await pathExists(join(target, "_gitignore")), false);
      await verifyAgentSkills(target, ".agents/skills");
      assert.equal(await pathExists(join(target, "biome.json")), false);
      for (const file of [
        "src/main.ts",
        "src/infrastructure/config/providers/process-environment.provider.ts",
        "src/infrastructure/config/providers/runtime-config.provider.ts",
        "src/infrastructure/config/schemas/runtime-config.schema.ts",
        "test/runtime-config.test.ts",
        "test/tasks.integration.test.ts",
        "test/http-hooks.test.ts",
        "tsconfig.json",
        "tsconfig.build.json",
        "eslint.config.js",
        ".prettierrc",
      ]) {
        assert.equal(
          await fs.readFile(join(target, file), "utf8"),
          await fs.readFile(join(TEMPLATE_FIXTURE, file), "utf8"),
        );
      }
    } finally {
      process.chdir(prevCwd);
      await rm(tmpRoot, { recursive: true, force: true });
    }
  });

  test("throws if target directory already exists", async () => {
    const tmpRoot = await mkdtemp(join(tmpdir(), "stratify-cli-"));
    const appName = "existing-app";
    const target = join(tmpRoot, appName);

    await fs.mkdir(target, { recursive: true });
    await fs.writeFile(join(target, "keep.txt"), "existing content");

    const prevCwd = process.cwd();
    process.chdir(tmpRoot);
    try {
      await assert.rejects(
        () => runNew({ appName, templateDir: TEMPLATE_FIXTURE }),
        /already exists/,
      );
      assert.deepEqual(await fs.readdir(target), ["keep.txt"]);
      assert.equal(
        await fs.readFile(join(target, "keep.txt"), "utf8"),
        "existing content",
      );
    } finally {
      process.chdir(prevCwd);
      await rm(tmpRoot, { recursive: true, force: true });
    }
  });
});
