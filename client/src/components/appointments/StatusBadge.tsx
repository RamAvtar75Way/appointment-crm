import type { AppointmentStatus } from "shared-types";
import { Chip } from "@mui/material";

const statusMeta: Record<AppointmentStatus, { label: string; color: "info" | "success" | "error" }> = {
  scheduled: { label: "Scheduled", color: "info" },
  confirmed: { label: "Confirmed", color: "info" },
  completed: { label: "Completed", color: "success" },
  cancelled: { label: "Cancelled", color: "error" },
  no_show: { label: "No Show", color: "error" }
};

export const StatusBadge = ({ status }: { status: AppointmentStatus }) => {
  const meta = statusMeta[status];
  return <Chip label={meta.label} color={meta.color} size="small" variant="outlined" />;
};
