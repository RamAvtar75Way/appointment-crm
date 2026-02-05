import { Queue } from "bullmq";
import { redis } from "../../common/db/redis.js";

export type WaitlistNotificationJob = {
  waitlistId: string;
  appointmentId: string;
};

export const waitlistQueue = new Queue<WaitlistNotificationJob>("waitlist-notifications", {
  connection: redis
});

export const enqueueWaitlistNotification = async (
  waitlistId: string,
  appointmentId: string
): Promise<void> => {
  await waitlistQueue.add(
    "notify",
    { waitlistId, appointmentId },
    { jobId: `waitlist:${waitlistId}`, removeOnComplete: true }
  );
};
