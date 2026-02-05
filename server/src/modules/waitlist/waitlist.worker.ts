import { Worker } from "bullmq";
import { redis } from "../../common/db/redis.js";
import { logger } from "../../common/utils/logger.js";
import { WaitlistModel } from "./waitlist.model.js";
import { AppointmentModel } from "../appointments/appointment.model.js";
import { AppointmentTypeModel } from "../appointments/appointmentType.model.js";
import { CustomerModel } from "../customers/customer.model.js";
import { StaffModel } from "../staff/staff.model.js";
import { sendWaitlistNotification } from "./waitlist.mailer.js";
import type { WaitlistNotificationJob } from "./waitlist.queue.js";

export const startWaitlistWorker = (): void => {
  const worker = new Worker<WaitlistNotificationJob>(
    "waitlist-notifications",
    async (job) => {
      const waitlist = await WaitlistModel.findById(job.data.waitlistId);
      const appointment = await AppointmentModel.findById(job.data.appointmentId);
      if (!waitlist || !appointment) {
        return;
      }

      const customer = await CustomerModel.findById(waitlist.customerId);
      if (!customer || !customer.email) {
        return;
      }

      const staffProfile = await StaffModel.findOne({ userId: appointment.staffId });
      const appointmentType = await AppointmentTypeModel.findById(appointment.appointmentTypeId);

      await sendWaitlistNotification({
        to: customer.email,
        vars: {
          customerName: customer.name,
          staffName: staffProfile?.displayName ?? "",
          appointmentDate: appointment.startAt.toLocaleDateString(),
          appointmentTime: appointment.startAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          appointmentType: appointmentType?.name ?? "Appointment"
        }
      });

      if (waitlist.status === "active") {
        waitlist.status = "matched";
      }
      await waitlist.save();
    },
    { connection: redis }
  );

  worker.on("failed", (job, error) => {
    logger.error("Waitlist notification failed", { jobId: job?.id, error });
  });
};
