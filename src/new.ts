import { promises as fs } from "node:fs";
import { join, resolve } from "node:path";
import { type Agent, getAgentConfiguration } from "./agents.js";

type NewOptions = {
  appName: string;
  templateDir: string;
  agent?: Agent;
};

async function pathExists(p: string) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function copyDir(src: string, dest: string, exclude?: string) {
  await fs.mkdir(dest, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const e of entries) {
    if (e.name === exclude) continue;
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
}: NewOptions) {
  const target = resolve(process.cwd(), appName);

  if (await pathExists(target)) {
    throw new Error(`Directory "${appName}" already exists.`);
  }

  await copyDir(templateDir, target, "_agents");
  await copyAgentSkills(templateDir, target, agent);

  const pkgPath = join(target, "package.json");
  await replaceFileContent(pkgPath, (s) =>
    s.replace(/"name":\s*".+?"/, `"name": "${appName}"`),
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
