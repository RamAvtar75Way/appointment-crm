import { z } from "zod";


export const availabilitySchema = z
  .object({
    dayOfWeek: z.number().int().min(0).max(6),
    startMinutes: z.number().int().min(0).max(24 * 60),
    endMinutes: z.number().int().min(0).max(24 * 60),
    appointmentTypes: z.array(z.string())
  })
  .refine((slot) => slot.endMinutes > slot.startMinutes, {
    message: "End time must be after start time"
  });

const staffBaseSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Enter a valid email"),
  role: z.enum(["admin", "manager", "staff"] as const),
  timezone: z.string().min(1, "Timezone is required"),
  availability: z.array(availabilitySchema)
});

export const staffCreateSchema = staffBaseSchema.extend({
  password: z.string().min(8, "Password must be at least 8 characters")
});

export const staffUpdateSchema = staffBaseSchema.extend({
  password: z.string().min(8, "Password must be at least 8 characters").optional().or(z.literal(""))
});

export type StaffFormValues = z.infer<typeof staffUpdateSchema>;
