import { Worker } from "bullmq";
import { redis } from "../../common/db/redis.js";
import { logger } from "../../common/utils/logger.js";
import type { ReminderType } from "shared-types";
import { AppointmentModel } from "../appointments/appointment.model.js";
import { AppointmentTypeModel } from "../appointments/appointmentType.model.js";
import { CustomerModel } from "../customers/customer.model.js";
import { StaffModel } from "../staff/staff.model.js";
import { reminderTemplateService } from "./services/reminderTemplate.service.js";
import { sendReminderEmail } from "./reminder.mailer.js";
import type { ReminderJobData } from "./reminder.queue.js";

const buildQueueName = (type: ReminderType): string => `appointment-reminder-${type}`;

const processReminder = async (type: ReminderType, data: ReminderJobData): Promise<void> => {
  const appointment = await AppointmentModel.findById(data.appointmentId);
  if (!appointment) {
    return;
  }

  if (appointment.status === "cancelled") {
    return;
  }

  const customer = await CustomerModel.findById(appointment.customerId);
  const staffProfile = await StaffModel.findOne({ userId: appointment.staffId });
  const appointmentType = await AppointmentTypeModel.findById(appointment.appointmentTypeId);

  if (!customer) {
    return;
  }

  if (!customer.email) {
    logger.info("Skipping reminder, customer email missing", { appointmentId: appointment._id.toString() });
    return;
  }

  const template = await reminderTemplateService.getByType(type);
  if (!template) {
    logger.info("Skipping reminder, no active template", { type });
    return;
  }
  if (template.channel !== "email") {
    logger.info("Skipping reminder, template channel not supported", { type, channel: template.channel });
    return;
  }

  const startAt = appointment.startAt;
  const vars = {
    customerName: customer.name,
    staffName: staffProfile?.displayName ?? "",
    appointmentDate: startAt.toLocaleDateString(),
    appointmentTime: startAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    appointmentType: appointmentType?.name ?? "Appointment"
  };

  await sendReminderEmail({
    to: customer.email,
    subject: template.subject ?? "Appointment reminder",
    body: template.body,
    vars
  });
};

export const startReminderWorkers = (): void => {
  const worker24h = new Worker<ReminderJobData>(
    buildQueueName("24h"),
    async (job) => processReminder("24h", job.data),
    { connection: redis }
  );

  const worker7d = new Worker<ReminderJobData>(
    buildQueueName("7d"),
    async (job) => processReminder("7d", job.data),
    { connection: redis }
  );

  worker24h.on("failed", (job, error) => {
    logger.error("24h reminder failed", { jobId: job?.id, error });
  });

  worker7d.on("failed", (job, error) => {
    logger.error("7d reminder failed", { jobId: job?.id, error });
  });
};
