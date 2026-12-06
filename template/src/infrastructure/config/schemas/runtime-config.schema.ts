import { Type, type Static } from "@sinclair/typebox";

export const RuntimeConfigSchema = Type.Object({
  host: Type.String({ minLength: 1, pattern: "\\S" }),
  port: Type.Integer({ minimum: 0, maximum: 65535 }),
});

export type RuntimeConfig = Static<typeof RuntimeConfigSchema>;
