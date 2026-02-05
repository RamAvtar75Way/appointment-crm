import { z } from "zod";

export const reminderChannelSchema = z.enum(["email", "sms"]);

export const createReminderTemplateSchema = z.object({
  name: z.string().min(1).max(200),
  channel: reminderChannelSchema,
  subject: z.string().min(1).max(200).nullable().optional(),
  body: z.string().min(1).max(5000),
  variables: z.array(z.string().min(1).max(50)).optional(),
  isActive: z.boolean().optional()
});

export const updateReminderTemplateSchema = createReminderTemplateSchema.partial();

export type CreateReminderTemplateBody = z.infer<typeof createReminderTemplateSchema>;
export type UpdateReminderTemplateBody = z.infer<typeof updateReminderTemplateSchema>;
