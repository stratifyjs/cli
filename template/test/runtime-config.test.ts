import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createProvider } from "@stratify/core";

import { ProcessEnvironmentProvider } from "../src/infrastructure/config/providers/process-environment.provider.js";
import { RuntimeConfigProvider } from "../src/infrastructure/config/providers/runtime-config.provider.js";

function resolveRuntimeConfig(environment: NodeJS.ProcessEnv) {
  return RuntimeConfigProvider.withProviders((deps) => ({
    ...deps,
    environment: createProvider({
      name: ProcessEnvironmentProvider.name,
      expose: () => environment,
    }),
  })).resolve();
}

describe("runtime config", () => {
  test("uses local defaults", async () => {
    assert.deepEqual(await resolveRuntimeConfig({}), {
      host: "localhost",
      port: 3000,
    });
  });

  test("resolves explicit environment values", async () => {
    assert.deepEqual(
      await resolveRuntimeConfig({ HOST: "127.0.0.1", PORT: "4010" }),
      {
        host: "127.0.0.1",
        port: 4010,
      },
    );
  });

  test("accepts the minimum and maximum server ports", async () => {
    for (const port of [0, 65535]) {
      assert.equal(
        (await resolveRuntimeConfig({ PORT: String(port) })).port,
        port,
      );
    }
  });

  test("rejects invalid server ports", async () => {
    for (const port of [
      "",
      "abc",
      "-1",
      "65536",
      "1.5",
      "1e3",
      "0x10",
      " 3000 ",
    ]) {
      await assert.rejects(
        resolveRuntimeConfig({ PORT: port }),
        /Invalid runtime configuration: PORT:/,
      );
    }
  });

  test("rejects blank hosts", async () => {
    for (const host of ["", "   "]) {
      await assert.rejects(
        resolveRuntimeConfig({ HOST: host }),
        /Invalid runtime configuration: HOST:/,
      );
    }
  });
});
