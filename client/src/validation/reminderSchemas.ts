import { z } from "zod";

export const reminderTemplateSchema = z.object({
  name: z.string().min(1, "Name is required"),
  channel: z.enum(["email", "sms"]),
  subject: z.string().min(1, "Subject is required"),
  body: z.string().min(1, "Body is required"),
  isActive: z.boolean()
});

export type ReminderTemplateFormValues = z.infer<typeof reminderTemplateSchema>;
