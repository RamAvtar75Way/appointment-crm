export type UserRole = "admin" | "staff" | "manager";
export type AuthProvider = "local" | "google";
export type UserSafeDTO = {
    id: string;
    email: string;
    name: string;
    role: UserRole;
    provider: AuthProvider;
    createdAt: string;
};
export type LoginRequestDTO = {
    email: string;
    password: string;
};
export type SignupRequestDTO = {
    email: string;
    password: string;
    name: string;
};
export type OtpRequestDTO = {
    email: string;
};
export type OtpVerifyDTO = {
    email: string;
    code: string;
};
export type AuthResponseDTO = {
    user: UserSafeDTO;
    accessToken: string;
};
export type TokenPayloadDTO = {
    sub: string;
    role: UserRole;
    tokenId: string;
    type: "access" | "refresh";
};
export type ApiErrorDTO = {
    success: false;
    error: {
        message: string;
        code?: string;
    };
};
export type CustomerNoteDTO = {
    id: string;
    body: string;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
};
export type CustomerDTO = {
    id: string;
    name: string;
    email: string | null;
    phone: string | null;
    company: string | null;
    address: string | null;
    tags: string[];
    createdBy: string;
    isActive: boolean;
    notes: CustomerNoteDTO[];
    createdAt: string;
    updatedAt: string;
};
export type CreateCustomerDTO = {
    name: string;
    email?: string | null;
    phone?: string | null;
    company?: string | null;
    address?: string | null;
    tags?: string[];
    createdBy?: string;
    isActive?: boolean;
};
export type UpdateCustomerDTO = {
    name?: string;
    email?: string | null;
    phone?: string | null;
    company?: string | null;
    address?: string | null;
    tags?: string[];
    isActive?: boolean;
};
export type StaffAvailabilityDTO = {
    dayOfWeek: number;
    startMinutes: number;
    endMinutes: number;
    appointmentTypes: string[];
};
export type StaffDTO = {
    id: string;
    userId: string;
    name: string;
    email: string;
    role: UserRole;
    timezone: string;
    availability: StaffAvailabilityDTO[];
    createdAt: string;
    updatedAt: string;
};
export type CreateStaffDTO = {
    name: string;
    email: string;
    role: UserRole;
    timezone: string;
    password: string;
    availability?: StaffAvailabilityDTO[];
};
export type UpdateStaffDTO = {
    name?: string;
    email?: string;
    role?: UserRole;
    timezone?: string;
    availability?: StaffAvailabilityDTO[];
};
export type AppointmentStatus = "scheduled" | "confirmed" | "completed" | "cancelled" | "no_show";
export type ConfirmationStatus = "pending" | "confirmed" | "declined";
export type RecurrenceFrequency = "daily" | "weekly" | "monthly";
export type RecurrenceRuleDTO = {
    frequency: RecurrenceFrequency;
    interval: number;
    count?: number;
    until?: string;
};
export type AppointmentDTO = {
    id: string;
    customerId: string;
    staffId: string;
    appointmentTypeId: string;
    startAt: string;
    endAt: string;
    status: AppointmentStatus;
    confirmationStatus: ConfirmationStatus;
    location: string | null;
    notes: string | null;
    revenueAmount: number;
    isRecurringInstance: boolean;
    recurringSeriesId: string | null;
    cancelledReason: string | null;
    createdBy: string;
    createdAt: string;
    updatedAt: string;
};
export type CreateAppointmentDTO = {
    customerId: string;
    staffId: string;
    appointmentTypeId: string;
    startAt: string;
    endAt: string;
    status?: AppointmentStatus;
    confirmationStatus?: ConfirmationStatus;
    location?: string | null;
    notes?: string | null;
    revenueAmount?: number;
    isRecurringInstance?: boolean;
    recurringSeriesId?: string | null;
    cancelledReason?: string | null;
    createdBy?: string;
};
export type UpdateAppointmentDTO = {
    customerId?: string;
    staffId?: string;
    appointmentTypeId?: string;
    startAt?: string;
    endAt?: string;
    status?: AppointmentStatus;
    confirmationStatus?: ConfirmationStatus;
    location?: string | null;
    notes?: string | null;
    revenueAmount?: number;
    isRecurringInstance?: boolean;
    recurringSeriesId?: string | null;
    cancelledReason?: string | null;
};
export type RescheduleAppointmentDTO = {
    startAt: string;
    endAt: string;
    reason?: string;
};
export type ConflictErrorDTO = {
    reason: "TIME_CONFLICT" | "OUTSIDE_AVAILABILITY" | "TIME_WINDOW_INVALID";
    message: string;
};
export type ReminderChannel = "email" | "sms";
export type ReminderType = "24h" | "7d";
export type ReminderTemplateDTO = {
    id: string;
    name: string;
    channel: ReminderChannel;
    subject: string | null;
    body: string;
    variables: string[];
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
};
export type CreateReminderTemplateDTO = {
    name: string;
    channel: ReminderChannel;
    subject?: string | null;
    body: string;
    variables?: string[];
    isActive?: boolean;
};
export type UpdateReminderTemplateDTO = {
    name?: string;
    channel?: ReminderChannel;
    subject?: string | null;
    body?: string;
    variables?: string[];
    isActive?: boolean;
};
export type WaitlistStatus = "active" | "matched" | "expired";
export type WaitlistDTO = {
    id: string;
    customerId: string;
    appointmentTypeId: string;
    preferredStaffIds: string[];
    preferredDateFrom: string;
    preferredDateTo: string;
    priority: number;
    status: WaitlistStatus;
    createdAt: string;
    updatedAt: string;
};
export type CreateWaitlistDTO = {
    customerId: string;
    appointmentTypeId: string;
    preferredStaffIds?: string[];
    preferredDateFrom: string;
    preferredDateTo: string;
    priority?: number;
    status?: WaitlistStatus;
};
export type UpdateWaitlistDTO = {
    customerId?: string;
    appointmentTypeId?: string;
    preferredStaffIds?: string[];
    preferredDateFrom?: string;
    preferredDateTo?: string;
    priority?: number;
    status?: WaitlistStatus;
};
export type FollowupStatus = "pending" | "done" | "skipped";
export type FollowupTaskType = "call" | "email" | "visit" | "custom";
export type FollowupDTO = {
    id: string;
    appointmentId: string;
    customerId: string;
    assignedTo: string;
    dueAt: string;
    status: FollowupStatus;
    taskType: FollowupTaskType;
    notes: string;
    createdAt: string;
    updatedAt: string;
};
export type UpdateFollowupDTO = {
    status?: FollowupStatus;
    taskType?: FollowupTaskType;
    notes?: string;
    dueAt?: string;
    assignedTo?: string;
};
export type RevenueByTypeDTO = {
    appointmentTypeId: string;
    revenue: number;
    count: number;
};
export type StaffMetricDTO = {
    staffId: string;
    total: number;
    completed: number;
    cancelled: number;
    revenue: number;
    noShowRate: number;
};
export type NoShowRateDTO = {
    noShowCount: number;
    totalCount: number;
    rate: number;
};
export type AnalyticsOverviewDTO = {
    range: {
        start: string;
        end: string;
    };
    totals: {
        total: number;
        completed: number;
        cancelled: number;
        revenue: number;
    };
    noShow: NoShowRateDTO;
    revenueByType: RevenueByTypeDTO[];
    staffMetrics: StaffMetricDTO[];
};
//# sourceMappingURL=index.d.ts.map