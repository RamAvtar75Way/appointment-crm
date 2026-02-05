import { Queue } from "bullmq";
import { redis } from "../../common/db/redis.js";
import type { ReminderType } from "shared-types";

export type ReminderJobData = {
  appointmentId: string;
  type: ReminderType;
};

const buildQueueName = (type: ReminderType): string => `appointment-reminder-${type}`;

export const reminderQueue24h = new Queue<ReminderJobData>(buildQueueName("24h"), {
  connection: redis
});

export const reminderQueue7d = new Queue<ReminderJobData>(buildQueueName("7d"), {
  connection: redis
});

const queueByType: Record<ReminderType, Queue<ReminderJobData>> = {
  "24h": reminderQueue24h,
  "7d": reminderQueue7d
};

export const scheduleReminder = async (
  appointmentId: string,
  type: ReminderType,
  delayMs: number
): Promise<void> => {
  if (delayMs <= 0) {
    return;
  }
  const queue = queueByType[type];
  const jobId = `reminder:${appointmentId}:${type}`;
  await queue.add(type, { appointmentId, type }, { jobId, delay: delayMs, removeOnComplete: true });
};

export const removeReminderJobs = async (appointmentId: string): Promise<void> => {
  const jobId24h = `reminder:${appointmentId}:24h`;
  const jobId7d = `reminder:${appointmentId}:7d`;
  await Promise.all([reminderQueue24h.remove(jobId24h), reminderQueue7d.remove(jobId7d)]);
};
