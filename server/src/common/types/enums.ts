export const USER_ROLES = ["admin", "staff", "manager"] as const;
export type UserRole = (typeof USER_ROLES)[number];

export const AUTH_PROVIDERS = ["local", "google"] as const;
export type AuthProvider = (typeof AUTH_PROVIDERS)[number];

export const APPOINTMENT_STATUSES = [
  "scheduled",
  "confirmed",
  "completed",
  "cancelled",
  "no_show"
] as const;
export type AppointmentStatus = (typeof APPOINTMENT_STATUSES)[number];

export const CONFIRMATION_STATUSES = ["pending", "confirmed", "declined"] as const;
export type ConfirmationStatus = (typeof CONFIRMATION_STATUSES)[number];

export const RECURRENCE_FREQUENCIES = ["daily", "weekly", "monthly"] as const;
export type RecurrenceFrequency = (typeof RECURRENCE_FREQUENCIES)[number];

export const FOLLOWUP_TASK_STATUSES = ["pending", "done", "skipped"] as const;
export type FollowupTaskStatus = (typeof FOLLOWUP_TASK_STATUSES)[number];

export const FOLLOWUP_TASK_TYPES = ["call", "email", "visit", "custom"] as const;
export type FollowupTaskType = (typeof FOLLOWUP_TASK_TYPES)[number];

export const WAITLIST_STATUSES = ["active", "matched", "expired"] as const;
export type WaitlistStatus = (typeof WAITLIST_STATUSES)[number];

export const REMINDER_CHANNELS = ["email", "sms"] as const;
export type ReminderChannel = (typeof REMINDER_CHANNELS)[number];

export const REMINDER_LOG_STATUSES = ["pending", "sent", "failed"] as const;
export type ReminderLogStatus = (typeof REMINDER_LOG_STATUSES)[number];
