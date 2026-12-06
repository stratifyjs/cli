import { createApp } from "@stratify/core";
import closeWithGrace from "close-with-grace";

import { tasksModule } from "./tasks/tasks.module.js";

const rawPort = process.env.PORT ?? "3000";
const port = Number(rawPort);
if (!/^\d+$/.test(rawPort) || !Number.isInteger(port) || port > 65535) {
  console.error("PORT must be an integer between 0 and 65535.");
  process.exit(1);
}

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
  const address = await app.listen({
    port,
    host: process.env.HOST ?? "localhost",
  });
  app.log.info({ address }, "Application ready");
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
