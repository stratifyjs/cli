import { promises as fs } from "node:fs";
import { join, resolve } from "node:path";
import { type Agent, getAgentConfiguration } from "./agents.js";
import {
  type CompilerVersion,
  defaultCompiler,
  defaultLint,
  getTooling,
  type LintPreset,
} from "./tooling.js";

type NewOptions = {
  appName: string;
  templateDir: string;
  agent?: Agent;
  lint?: LintPreset;
  compiler?: CompilerVersion;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

async function pathExists(p: string) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function copyDir(
  src: string,
  dest: string,
  exclude: readonly string[] = [],
) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const e of entries) {
    if (exclude.includes(e.name)) continue;
    const s = join(src, e.name);
    const d = join(dest, e.name);
    if (e.isDirectory()) {
      await copyDir(s, d);
    } else if (e.isFile()) {
      await fs.copyFile(s, d);
    }
  }
}

async function copyAgentSkills(
  templateDir: string,
  target: string,
  agent: Agent,
) {
  const configuration = getAgentConfiguration(agent);
  if (!configuration) return;

  const source = join(templateDir, "_agents");
  const { skillsDir, instructions: extraInstructions } = configuration;
  await copyDir(join(source, "skills"), join(target, skillsDir));

  const instructions = await fs.readFile(join(source, "AGENTS.md"), "utf8");
  await fs.writeFile(
    join(target, "AGENTS.md"),
    instructions.replaceAll(".agents/skills/", `${skillsDir}/`),
    "utf8",
  );
  if (extraInstructions) {
    await fs.writeFile(
      join(target, extraInstructions.file),
      extraInstructions.content,
      "utf8",
    );
  }
}

async function replaceFileContent(p: string, replacer: (s: string) => string) {
  const s = await fs.readFile(p, "utf8");
  await fs.writeFile(p, replacer(s), "utf8");
}

async function finalizeGitignore(target: string) {
  const src = join(target, "_gitignore");
  const dest = join(target, ".gitignore");
  try {
    await fs.rename(src, dest);
  } catch {
    // no _gitignore — ignore silently
  }
}

export async function runNew({
  appName,
  templateDir,
  agent = "generic",
  lint = defaultLint,
  compiler = defaultCompiler,
}: NewOptions) {
  const tooling = getTooling(lint, compiler);
  const target = resolve(process.cwd(), appName);

  if (await pathExists(target)) {
    throw new Error(`Directory "${appName}" already exists.`);
  }

  await copyDir(templateDir, target, ["_agents", "_tooling"]);
  await copyAgentSkills(templateDir, target, agent);

  for (const configuration of tooling.configurations) {
    await copyDir(join(templateDir, "_tooling", configuration), target);
  }

  const pkgPath = join(target, "package.json");
  const manifest: unknown = JSON.parse(await fs.readFile(pkgPath, "utf8"));
  if (
    !isRecord(manifest) ||
    !isRecord(manifest.scripts) ||
    !isRecord(manifest.devDependencies)
  ) {
    throw new Error("Invalid bundled application manifest.");
  }
  const applicationManifest = {
    ...manifest,
    name: appName,
    scripts: { ...manifest.scripts, ...tooling.scripts },
    devDependencies: {
      ...manifest.devDependencies,
      ...tooling.devDependencies,
    },
  };
  await fs.writeFile(
    pkgPath,
    `${JSON.stringify(applicationManifest, null, 2)}\n`,
    "utf8",
  );

  await replaceFileContent(join(target, "README.md"), (content) =>
    content.replace(
      "<!-- tooling-scripts -->\n",
      lint === "none"
        ? ""
        : `- \`npm run lint\` — check source code
- \`npm run lint:fix\` — apply lint fixes
- \`npm run format\` — format source and tests
- \`npm run format:check\` — check source and test formatting
`,
    ),
  );

  await finalizeGitignore(target);

  console.log(`\nScaffolded "${appName}" successfully.

Next steps:

  cd ${appName}
  npm install
  npm run dev

Happy hacking with Stratify!
`);
}
