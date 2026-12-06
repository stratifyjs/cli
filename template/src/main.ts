import { createApp } from "@stratify/core";
import closeWithGrace from "close-with-grace";

import { RuntimeConfigProvider } from "./infrastructure/config/providers/runtime-config.provider.js";
import { tasksModule } from "./tasks/tasks.module.js";

const config = await RuntimeConfigProvider.resolve();

const app = await createApp({
  root: tasksModule,
  serverOptions: {
    logger: true,
  },
});

closeWithGrace({ delay: 500 }, async ({ err }) => {
  if (err != null) {
    app.log.error(err);
  }

  await app.close();
});

try {
  const address = await app.listen(config);
  app.log.info({ address }, "Application ready");
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
