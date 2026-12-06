import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

// Independent expectations for the public CLI contract.
const presets = {
  eslint: {
    files: ["eslint.config.js", ".prettierrc", ".prettierignore"],
    dependencies: [
      "@eslint/js",
      "eslint",
      "eslint-config-prettier",
      "typescript-eslint",
      "prettier",
    ],
  },
  biome: { files: ["biome.json"], dependencies: ["@biomejs/biome"] },
  oxlint: {
    files: [".oxlintrc.json", ".prettierrc", ".prettierignore"],
    dependencies: ["oxlint", "prettier"],
  },
  oxc: {
    files: [".oxlintrc.json", ".oxfmtrc.json"],
    dependencies: ["oxlint", "oxfmt"],
  },
  none: { files: [], dependencies: [] },
};

type ToolingCase = readonly [keyof typeof presets, "6" | "7"];

export const toolingCases: readonly ToolingCase[] = [
  ["eslint", "6"],
  ["biome", "6"],
  ["biome", "7"],
  ["oxlint", "6"],
  ["oxlint", "7"],
  ["oxc", "6"],
  ["oxc", "7"],
  ["none", "6"],
  ["none", "7"],
];

export async function verifyTooling(
  directory: string,
  [lint, compiler]: ToolingCase,
) {
  const manifest: unknown = JSON.parse(
    await readFile(join(directory, "package.json"), "utf8"),
  );
  assert.ok(
    manifest &&
      typeof manifest === "object" &&
      "scripts" in manifest &&
      "devDependencies" in manifest,
  );
  const { scripts, devDependencies } = manifest;
  assert.ok(scripts && typeof scripts === "object");
  assert.ok(devDependencies && typeof devDependencies === "object");
  const expected = presets[lint];
  assert.deepEqual(
    Object.keys(devDependencies).sort(),
    ["@types/node", "tsx", "typescript", ...expected.dependencies].sort(),
  );
  assert.ok("typescript" in devDependencies);
  assert.match(
    String(devDependencies.typescript),
    new RegExp(`^[~^]${compiler}\\.`),
  );
  assert.deepEqual(
    Object.keys(scripts).sort(),
    [
      "dev",
      "build",
      "start",
      "test",
      "typecheck",
      ...(lint === "none"
        ? []
        : ["lint", "lint:fix", "format", "format:check"]),
    ].sort(),
  );
  const files = await readdir(directory);
  const allConfigs = new Set(
    Object.values(presets).flatMap(({ files }) => files),
  );
  assert.deepEqual(
    files.filter((file) => allConfigs.has(file)).sort(),
    [...expected.files].sort(),
  );
  assert.ok(files.includes(".gitattributes"));
  assert.ok(!files.includes("_tooling"));
  assert.ok(!files.includes("_agents"));
  const readme = await readFile(join(directory, "README.md"), "utf8");
  assert.ok(!readme.includes("<!-- tooling-scripts -->"));
  assert.equal(readme.includes("npm run lint"), lint !== "none");
  assert.equal(readme.includes("npm run format:check"), lint !== "none");
}

export async function verifyInstalledSchemas(
  directory: string,
  lint: ToolingCase[0],
) {
  if (lint === "biome") {
    const installed: unknown = JSON.parse(
      await readFile(
        join(directory, "node_modules", "@biomejs", "biome", "package.json"),
        "utf8",
      ),
    );
    const config: unknown = JSON.parse(
      await readFile(join(directory, "biome.json"), "utf8"),
    );
    assert.ok(
      installed &&
        typeof installed === "object" &&
        "version" in installed &&
        typeof installed.version === "string",
    );
    assert.ok(config && typeof config === "object" && "$schema" in config);
    assert.equal(
      config.$schema,
      `https://biomejs.dev/schemas/${installed.version}/schema.json`,
    );
  }

  const oxcPackages =
    lint === "oxc" ? ["oxlint", "oxfmt"] : lint === "oxlint" ? ["oxlint"] : [];
  for (const name of oxcPackages) {
    const config: unknown = JSON.parse(
      await readFile(join(directory, `.${name}rc.json`), "utf8"),
    );
    assert.ok(config && typeof config === "object" && "$schema" in config);
    assert.equal(
      config.$schema,
      `./node_modules/${name}/configuration_schema.json`,
    );
    const schema: unknown = JSON.parse(
      await readFile(
        join(directory, "node_modules", name, "configuration_schema.json"),
        "utf8",
      ),
    );
    assert.ok(
      schema && typeof schema === "object",
      `${name} must ship its documented configuration schema`,
    );
  }
}
