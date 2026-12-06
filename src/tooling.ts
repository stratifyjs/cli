type Preset = {
  configurations: readonly string[];
  devDependencies: Record<string, string>;
  scripts: Record<string, string>;
};

const prettier = {
  configurations: ["prettier"],
  devDependencies: { prettier: "3.10.2" },
  scripts: {
    format: "prettier --write src test",
    "format:check": "prettier --check src test",
  },
};

const oxlint = {
  configurations: ["oxlint"],
  devDependencies: { oxlint: "^1.96.0" },
  scripts: {
    lint: "oxlint --deny-warnings",
    "lint:fix": "oxlint --fix",
  },
};

const lintPresets = {
  eslint: {
    configurations: ["eslint", ...prettier.configurations],
    devDependencies: {
      "@eslint/js": "^10.0.1",
      eslint: "^10.16.0",
      "eslint-config-prettier": "^10.1.9",
      "typescript-eslint": "^8.74.0",
      ...prettier.devDependencies,
    },
    scripts: {
      lint: "eslint . --max-warnings 0",
      "lint:fix": "eslint . --fix",
      ...prettier.scripts,
    },
  },
  biome: {
    configurations: ["biome"],
    devDependencies: { "@biomejs/biome": "2.6.10" },
    scripts: {
      lint: "biome lint --error-on-warnings src test",
      "lint:fix": "biome lint --write src test",
      format: "biome format --write src test",
      "format:check": "biome format src test",
    },
  },
  oxlint: {
    configurations: [...oxlint.configurations, ...prettier.configurations],
    devDependencies: { ...oxlint.devDependencies, ...prettier.devDependencies },
    scripts: { ...oxlint.scripts, ...prettier.scripts },
  },
  oxc: {
    configurations: [...oxlint.configurations, "oxfmt"],
    devDependencies: { ...oxlint.devDependencies, oxfmt: "0.81.0" },
    scripts: {
      ...oxlint.scripts,
      format: "oxfmt src test",
      "format:check": "oxfmt --check src test",
    },
  },
  none: { configurations: [], devDependencies: {}, scripts: {} },
} satisfies Record<string, Preset>;

const compilerVersions = {
  "6": "~6.0.3",
  "7": "^7.0.2",
};

export type LintPreset = keyof typeof lintPresets;
export type CompilerVersion = keyof typeof compilerVersions;

export const defaultLint: LintPreset = "eslint";
export const defaultCompiler: CompilerVersion = "6";
export const lintChoices = Object.keys(lintPresets).join(" | ");
export const compilerChoices = Object.keys(compilerVersions).join(" | ");

export function isLintPreset(value: string): value is LintPreset {
  return Object.hasOwn(lintPresets, value);
}

export function isCompilerVersion(value: string): value is CompilerVersion {
  return Object.hasOwn(compilerVersions, value);
}

export function getTooling(lint: LintPreset, compiler: CompilerVersion) {
  if (lint === "eslint" && compiler === "7") {
    throw new Error(
      "ESLint does not yet support TypeScript 7 with typescript-eslint. Choose TypeScript 6 or another --lint preset.",
    );
  }

  const preset: Preset = lintPresets[lint];
  return {
    ...preset,
    devDependencies: {
      ...preset.devDependencies,
      typescript: compilerVersions[compiler],
    },
  };
}
