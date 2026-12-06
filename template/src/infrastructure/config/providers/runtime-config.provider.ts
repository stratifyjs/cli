import { Type } from "@sinclair/typebox";
import { Value } from "@sinclair/typebox/value";
import { createProvider } from "@stratify/core";

import {
  type RuntimeConfig,
  RuntimeConfigSchema,
} from "../schemas/runtime-config.schema.js";
import { ProcessEnvironmentProvider } from "./process-environment.provider.js";

const PortStringSchema = Type.String({ pattern: "^[0-9]+$" });

export const RuntimeConfigProvider = createProvider({
  name: "runtime-config",
  deps: { environment: ProcessEnvironmentProvider },
  expose: ({ environment }): RuntimeConfig => {
    const rawPort = environment.PORT ?? "3000";
    const config = {
      host: environment.HOST ?? "localhost",
      port: Value.Check(PortStringSchema, rawPort) ? Number(rawPort) : NaN,
    };

    if (!Value.Check(RuntimeConfigSchema, config)) {
      const errors = Array.from(
        Value.Errors(RuntimeConfigSchema, config),
        ({ path, message }) => `${path.slice(1).toUpperCase()}: ${message}`,
      );
      throw new Error(`Invalid runtime configuration: ${errors.join("; ")}`);
    }

    return config;
  },
});
