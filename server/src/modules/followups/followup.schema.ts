import { z } from "zod";

export const followupStatusSchema = z.enum(["pending", "done", "skipped"]);

export const followupTaskTypeSchema = z.enum(["call", "email", "visit", "custom"]);

export const updateFollowupSchema = z.object({
  status: followupStatusSchema.optional(),
  taskType: followupTaskTypeSchema.optional(),
  notes: z.string().max(2000).optional(),
  dueAt: z.string().datetime().optional(),
  assignedTo: z.string().min(1).optional()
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
  status: followupStatusSchema.optional()
});

export type UpdateFollowupBody = z.infer<typeof updateFollowupSchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
