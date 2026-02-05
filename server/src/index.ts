import { createApp } from "./app.js";
import { env } from "./common/config/env.js";
import { connectMongo } from "./common/db/mongoose.js";
import { logger } from "./common/utils/logger.js";
import { startReminderWorkers } from "./modules/reminders/reminder.worker.js";
import { startWaitlistWorker } from "./modules/waitlist/waitlist.worker.js";
import { startFollowupWorker } from "./modules/followups/followup.worker.js";

const app = createApp();

const start = async (): Promise<void> => {
  await connectMongo();
  startReminderWorkers();
  startWaitlistWorker();
  startFollowupWorker();
  app.listen(env.PORT, () => {
    logger.info(`Server running on port ${env.PORT}`);
  });
};

start().catch((error) => {
  logger.error("Failed to start server", { error });
  process.exit(1);
});
