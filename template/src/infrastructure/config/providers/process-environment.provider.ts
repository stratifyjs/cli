import { createProvider } from "@stratify/core";

export const ProcessEnvironmentProvider = createProvider({
  name: "process-environment",
  expose: (): NodeJS.ProcessEnv => process.env,
});
