import { z } from "zod";

export const waitlistSchema = z
  .object({
    customerId: z.string().min(1, "Customer is required"),
    appointmentTypeId: z.string().min(1, "Appointment type is required"),
    preferredStaffIds: z.array(z.string()).optional(),
    preferredDateFrom: z.string().min(1, "Start time is required"),
    preferredDateTo: z.string().min(1, "End time is required"),
    priority: z.number().int().min(0).max(100)
  })
  .refine((value) => new Date(value.preferredDateTo) > new Date(value.preferredDateFrom), {
    message: "End time must be after start time",
    path: ["preferredDateTo"]
  });

export type WaitlistFormValues = z.infer<typeof waitlistSchema>;
