import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const skills = [
  "clean-code-javascript",
  "fastify-best-practices",
  "fastify-stratify",
  "hexagonal-architecture",
  "node",
  "safe-typescript",
  "stratify",
  "toolchain",
  "typescript-magician",
];

export async function verifyAgentSkills(
  appDirectory: string,
  skillsDir: string,
  instructions?: { file: string; content: string },
) {
  const entries = await readdir(appDirectory);
  assert.ok(entries.includes("AGENTS.md"));
  assert.ok(
    !entries.includes("_agents"),
    "internal bundle must not be scaffolded",
  );
  for (const file of ["CLAUDE.md", "GEMINI.md"]) {
    assert.equal(entries.includes(file), file === instructions?.file);
  }
  if (instructions) {
    assert.equal(
      await readFile(join(appDirectory, instructions.file), "utf8"),
      instructions.content,
    );
  }
  const hiddenDirectories = (
    await readdir(appDirectory, { withFileTypes: true })
  )
    .filter((entry) => entry.isDirectory() && entry.name.startsWith("."))
    .map((entry) => entry.name);
  assert.deepEqual(hiddenDirectories, [skillsDir.split("/")[0]]);

  const router = await readFile(join(appDirectory, "AGENTS.md"), "utf8");
  assert.deepEqual(
    (await readdir(join(appDirectory, skillsDir))).sort(),
    skills,
  );
  const routes = [...router.matchAll(/\]\(([^)]*\/SKILL\.md)\)/g)].map(
    (match) => match[1],
  );
  assert.deepEqual(
    routes.sort(),
    skills.map((name) => `${skillsDir}/${name}/SKILL.md`),
  );

  for (const name of skills) {
    const path = join(appDirectory, skillsDir, name, "SKILL.md");
    const skill = await readFile(path, "utf8");
    assert.ok(skill.startsWith(`---\nname: ${name}\n`));
    // Every linked sibling skill must exist in the selected tool's directory.
    for (const match of skill.matchAll(/\]\(\.\.\/([^)]*\/SKILL\.md)\)/g)) {
      await readFile(join(appDirectory, skillsDir, match[1]), "utf8");
    }
  }
}

export async function verifyNoAgentSkills(appDirectory: string) {
  const entries = await readdir(appDirectory, { withFileTypes: true });
  assert.ok(
    !entries.some(
      (entry) =>
        ["AGENTS.md", "CLAUDE.md", "GEMINI.md", "_agents"].includes(
          entry.name,
        ) ||
        (entry.isDirectory() && entry.name.startsWith(".")),
    ),
  );
}
