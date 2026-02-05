import { Dialog, DialogContent, DialogTitle, Divider, Typography } from "@mui/material";
import type { AppointmentDTO } from "shared-types";

export type AppointmentDetailModalProps = {
  open: boolean;
  appointment: AppointmentDTO | null;
  staffName?: string;
  customerName?: string;
  onClose: () => void;
};

export const AppointmentDetailModal = ({
  open,
  appointment,
  staffName,
  customerName,
  onClose
}: AppointmentDetailModalProps) => {
  if (!appointment) {
    return null;
  }

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="sm">
      <DialogTitle>Appointment details</DialogTitle>
      <DialogContent className="space-y-4">
        <div>
          <Typography className="text-sm text-slate-500">Appointment type</Typography>
          <Typography>{appointment.appointmentTypeId}</Typography>
        </div>
        <Divider />
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Typography className="text-sm text-slate-500">Customer</Typography>
            <Typography>{customerName ?? appointment.customerId}</Typography>
          </div>
          <div>
            <Typography className="text-sm text-slate-500">Staff</Typography>
            <Typography>{staffName ?? appointment.staffId}</Typography>
          </div>
          <div>
            <Typography className="text-sm text-slate-500">Start</Typography>
            <Typography>{new Date(appointment.startAt).toLocaleString()}</Typography>
          </div>
          <div>
            <Typography className="text-sm text-slate-500">End</Typography>
            <Typography>{new Date(appointment.endAt).toLocaleString()}</Typography>
          </div>
          <div>
            <Typography className="text-sm text-slate-500">Status</Typography>
            <Typography className="capitalize">{appointment.status}</Typography>
          </div>
          <div>
            <Typography className="text-sm text-slate-500">Revenue</Typography>
            <Typography>${appointment.revenueAmount.toFixed(2)}</Typography>
          </div>
          {appointment.location ? (
            <div>
              <Typography className="text-sm text-slate-500">Location</Typography>
              <Typography>{appointment.location}</Typography>
            </div>
          ) : null}
        </div>
        {appointment.notes ? (
          <div>
            <Typography className="text-sm text-slate-500">Notes</Typography>
            <Typography>{appointment.notes}</Typography>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};
