import type { AppointmentDocument } from "../appointments/appointment.model.js";
import type { ReminderType } from "shared-types";
import { scheduleReminder, removeReminderJobs } from "./reminder.queue.js";

const OFFSETS: Record<ReminderType, number> = {
  "24h": 24 * 60 * 60 * 1000,
  "7d": 7 * 24 * 60 * 60 * 1000
};

export const scheduleRemindersForAppointment = async (
  appointment: AppointmentDocument
): Promise<void> => {
  if (appointment.status === "cancelled") {
    return;
  }

  const startAtMs = appointment.startAt.getTime();
  const now = Date.now();

  const schedule = async (type: ReminderType) => {
    const delay = startAtMs - OFFSETS[type] - now;
    await scheduleReminder(appointment._id.toString(), type, delay);
  };

  await schedule("24h");
  await schedule("7d");
};

export const cancelRemindersForAppointment = async (appointmentId: string): Promise<void> => {
  await removeReminderJobs(appointmentId);
};
