import { z } from "zod";

export const appointmentSchema = z
  .object({
    customerId: z.string().min(1, "Customer is required"),
    staffId: z.string().min(1, "Staff is required"),
    startAt: z.string().min(1, "Start time is required"),
    endAt: z.string().min(1, "End time is required"),
    appointmentTypeId: z.string().min(1, "Appointment type is required"),
    location: z.string().max(200).optional().or(z.literal("")),
    revenueAmount: z.number().min(0),
    notes: z.string().max(2000).optional().or(z.literal(""))
  })
  .refine(
    (data) => {
      const start = new Date(data.startAt).getTime();
      const end = new Date(data.endAt).getTime();
      return Number.isFinite(start) && Number.isFinite(end) && end > start;
    },
    {
      message: "End time must be after start time",
      path: ["endAt"]
    }
  );

export type AppointmentFormValues = z.infer<typeof appointmentSchema>;
