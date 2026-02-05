import { Worker } from "bullmq";
import { redis } from "../../common/db/redis.js";
import { logger } from "../../common/utils/logger.js";
import { FollowupModel } from "./followup.model.js";
import { AppointmentModel } from "../appointments/appointment.model.js";
import { AppointmentTypeModel } from "../appointments/appointmentType.model.js";
import { CustomerModel } from "../customers/customer.model.js";
import { StaffModel } from "../staff/staff.model.js";
import { sendFollowupEmail } from "./followup.mailer.js";
import type { FollowupJobData } from "./followup.queue.js";

export const startFollowupWorker = (): void => {
  const worker = new Worker<FollowupJobData>(
    "followup-reminders",
    async (job) => {
      const followup = await FollowupModel.findById(job.data.followupId);
      if (!followup) {
        return;
      }

      if (followup.status !== "pending") {
        return;
      }
      if (followup.taskType !== "email") {
        return;
      }

      const appointment = await AppointmentModel.findById(followup.appointmentId);
      const customer = appointment ? await CustomerModel.findById(appointment.customerId) : null;
      const staffProfile = appointment ? await StaffModel.findOne({ userId: appointment.staffId }) : null;
      const appointmentType = appointment
        ? await AppointmentTypeModel.findById(appointment.appointmentTypeId)
        : null;

      if (!appointment || !customer || !customer.email) {
        return;
      }

      await sendFollowupEmail({
        to: customer.email,
        vars: {
          customerName: customer.name,
          staffName: staffProfile?.displayName ?? "",
          appointmentType: appointmentType?.name ?? "Appointment",
          appointmentDate: appointment.startAt.toLocaleDateString()
        }
      });

      followup.status = "done";
      await followup.save();
    },
    { connection: redis }
  );

  worker.on("failed", (job, error) => {
    logger.error("Followup reminder failed", { jobId: job?.id, error });
  });
};
