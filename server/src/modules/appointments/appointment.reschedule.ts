import { Types } from "mongoose";
import { AppError } from "../../common/utils/error.js";
import { AppointmentModel } from "./appointment.model.js";
import { detectConflicts } from "./appointment.conflicts.js";
import { cancelRemindersForAppointment, scheduleRemindersForAppointment } from "../reminders/reminder.scheduler.js";

export const rescheduleAppointment = async (params: {
  appointmentId: Types.ObjectId;
  startAt: Date;
  endAt: Date;
  reason?: string;
}): Promise<void> => {
  const appointment = await AppointmentModel.findById(params.appointmentId);
  if (!appointment) {
    throw new AppError("Appointment not found", 404, "APPOINTMENT_NOT_FOUND");
  }

  if (appointment.status !== "scheduled" && appointment.status !== "confirmed") {
    throw new AppError("Only scheduled appointments can be rescheduled", 400, "RESCHEDULE_NOT_ALLOWED");
  }

  await detectConflicts(appointment.staffId, params.startAt, params.endAt, {
    excludeId: appointment._id
  });

  appointment.startAt = params.startAt;
  appointment.endAt = params.endAt;
  if (params.reason) {
    appointment.notes = appointment.notes
      ? `${appointment.notes}\nReschedule reason: ${params.reason}`
      : `Reschedule reason: ${params.reason}`;
  }

  await appointment.save();

  await cancelRemindersForAppointment(appointment._id.toString());
  await scheduleRemindersForAppointment(appointment);
};
