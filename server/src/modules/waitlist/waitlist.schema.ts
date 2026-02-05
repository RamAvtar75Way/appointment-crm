import { z } from "zod";

export const waitlistStatusSchema = z.enum(["active", "matched", "expired"]);

const waitlistBaseSchema = z.object({
  customerId: z.string().min(1),
  appointmentTypeId: z.string().min(1),
  preferredStaffIds: z.array(z.string().min(1)).optional(),
  preferredDateFrom: z.string().datetime(),
  preferredDateTo: z.string().datetime(),
  priority: z.number().int().min(0).max(100).optional(),
  status: waitlistStatusSchema.optional()
});

export const createWaitlistSchema = waitlistBaseSchema.refine(
  (value) => new Date(value.preferredDateTo) > new Date(value.preferredDateFrom),
  {
    message: "End time must be after start time",
    path: ["preferredDateTo"]
  }
);

export const updateWaitlistSchema = waitlistBaseSchema
  .partial()
  .superRefine((value, ctx) => {
    if (!value.preferredDateFrom || !value.preferredDateTo) {
      return;
    }
    if (new Date(value.preferredDateTo) <= new Date(value.preferredDateFrom)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "End time must be after start time",
        path: ["preferredDateTo"]
      });
    }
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
  status: waitlistStatusSchema.optional(),
  customerId: z.string().optional()
});

export type CreateWaitlistBody = z.infer<typeof createWaitlistSchema>;
export type UpdateWaitlistBody = z.infer<typeof updateWaitlistSchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
