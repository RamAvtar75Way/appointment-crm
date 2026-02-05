import { Queue } from "bullmq";
import { redis } from "../../common/db/redis.js";

export type FollowupJobData = {
  followupId: string;
};

export const followupQueue = new Queue<FollowupJobData>("followup-reminders", {
  connection: redis
});

export const scheduleFollowupReminder = async (followupId: string, delayMs: number): Promise<void> => {
  if (delayMs <= 0) {
    return;
  }
  await followupQueue.add(
    "followup-reminder",
    { followupId },
    { jobId: `followup:${followupId}`, delay: delayMs, removeOnComplete: true }
  );
};

export const removeFollowupReminder = async (followupId: string): Promise<void> => {
  await followupQueue.remove(`followup:${followupId}`);
};
