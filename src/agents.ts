type AgentConfiguration = {
  skillsDir: string;
  instructions?: { file: string; content: string };
};

const generic = { skillsDir: ".agents/skills" };

const agentConfigurations = {
  generic,
  claude: {
    skillsDir: ".claude/skills",
    instructions: { file: "CLAUDE.md", content: "@AGENTS.md\n" },
  },
  codex: generic,
  copilot: { skillsDir: ".github/skills" },
  cursor: generic,
  opencode: generic,
  gemini: {
    ...generic,
    instructions: { file: "GEMINI.md", content: "@./AGENTS.md\n" },
  },
  antigravity: generic,
  grok: { skillsDir: ".grok/skills" },
  junie: generic,
  windsurf: generic,
  devin: generic,
  warp: generic,
  cline: { skillsDir: ".cline/skills" },
  pi: generic,
  qwen: generic,
  vibe: generic,
  kiro: { skillsDir: ".kiro/skills" },
  other: generic,
  none: null,
} as const satisfies Record<string, AgentConfiguration | null>;

export type Agent = keyof typeof agentConfigurations;
export const agentChoices = Object.keys(agentConfigurations).join(" | ");

export function isAgent(value: string): value is Agent {
  return Object.prototype.hasOwnProperty.call(agentConfigurations, value);
}

export function getAgentConfiguration(agent: Agent): AgentConfiguration | null {
  return agentConfigurations[agent];
}
