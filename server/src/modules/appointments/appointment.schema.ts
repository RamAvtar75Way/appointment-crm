import { z } from "zod";

export const appointmentStatusSchema = z.enum([
  "scheduled",
  "confirmed",
  "completed",
  "cancelled",
  "no_show"
]);

export const confirmationStatusSchema = z.enum(["pending", "confirmed", "declined"]);

export const recurrenceRuleSchema = z
  .object({
    frequency: z.enum(["daily", "weekly", "monthly"]),
    interval: z.number().int().min(1).max(30),
    count: z.number().int().min(1).max(365).optional(),
    until: z.string().datetime().optional()
  })
  .refine((value) => {
    if (value.count && value.until) {
      return false;
    }
    return true;
  }, {
    message: "Invalid recurrence rule"
  });

export const createAppointmentSchema = z.object({
  customerId: z.string().min(1),
  staffId: z.string().min(1),
  appointmentTypeId: z.string().min(1),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  status: appointmentStatusSchema.optional(),
  confirmationStatus: confirmationStatusSchema.optional(),
  location: z.string().max(200).nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
  revenueAmount: z.number().min(0).optional(),
  isRecurringInstance: z.boolean().optional(),
  recurringSeriesId: z.string().nullable().optional(),
  cancelledReason: z.string().max(200).nullable().optional(),
  createdBy: z.string().min(1)
});

export const updateAppointmentSchema = createAppointmentSchema
  .partial()
  .omit({ createdBy: true })
  .extend({
    recurrence: recurrenceRuleSchema.nullable().optional()
  });

export const cancelAppointmentSchema = z.object({
  reason: z.string().max(200).optional()
});

export const rescheduleAppointmentSchema = z.object({
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  reason: z.string().max(200).optional()
});

export const paginationQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .transform((value) => (value ? Number(value) : 1))
    .refine((value) => Number.isInteger(value) && value > 0, "Invalid page"),
  limit: z
    .string()
    .optional()
    .transform((value) => (value ? Number(value) : 20))
    .refine((value) => Number.isInteger(value) && value > 0 && value <= 100, "Invalid limit"),
  staffId: z.string().optional(),
  customerId: z.string().optional()
});

export type CreateAppointmentBody = z.infer<typeof createAppointmentSchema>;
export type UpdateAppointmentBody = z.infer<typeof updateAppointmentSchema>;
export type CancelAppointmentBody = z.infer<typeof cancelAppointmentSchema>;
export type RescheduleAppointmentBody = z.infer<typeof rescheduleAppointmentSchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
