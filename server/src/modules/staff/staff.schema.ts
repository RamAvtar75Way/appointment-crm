import { z } from "zod";
import { USER_ROLES } from "../../common/types/enums.js";

export const availabilitySchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),
    startMinutes: z.number().int().min(0).max(24 * 60),
    endMinutes: z.number().int().min(0).max(24 * 60),
    appointmentTypes: z.array(z.string().min(1)).optional()
  })
  .refine((slot) => slot.endMinutes > slot.startMinutes, {
    message: "End time must be after start time"
  });

export const createStaffSchema = z.object({
  name: z.string().min(1).max(120),
  email: z.string().email().max(320),
  role: z.enum(USER_ROLES),
  timezone: z.string().min(1).max(120),
  password: z.string().min(8).max(72),
  availability: z.array(availabilitySchema).optional()
});

export const updateStaffSchema = createStaffSchema.partial().omit({ password: true });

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
  search: z.string().optional()
});

export type CreateStaffBody = z.infer<typeof createStaffSchema>;
export type UpdateStaffBody = z.infer<typeof updateStaffSchema>;
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;
