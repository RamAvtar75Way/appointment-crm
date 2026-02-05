import {
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import CancelIcon from "@mui/icons-material/Cancel";
import EditIcon from "@mui/icons-material/Edit";
import ScheduleIcon from "@mui/icons-material/Schedule";
import { Link } from "react-router-dom";
import {
  useCancelAppointmentMutation,
  useListAppointmentsQuery,
  useRescheduleAppointmentMutation
} from "../../api/appointmentsApi";
import { StatusBadge } from "../../components/appointments/StatusBadge";
import { useMemo, useState } from "react";
import { CancelAppointmentModal } from "../../components/appointments/CancelAppointmentModal";
import { RescheduleAppointmentModal } from "../../components/appointments/RescheduleAppointmentModal";
import { PaginationControls } from "../../components/common/PaginationControls";

const PAGE_SIZE = 10;

export const AppointmentListPage = () => {
  const [page, setPage] = useState(1);
  const { data, isFetching } = useListAppointmentsQuery({ page, limit: PAGE_SIZE });
  const [cancelAppointment] = useCancelAppointmentMutation();
  const [rescheduleAppointment] = useRescheduleAppointmentMutation();
  const [selectedCancelId, setSelectedCancelId] = useState<string | null>(null);
  const [selectedReschedule, setSelectedReschedule] = useState<{ id: string; startAt: string; endAt: string } | null>(null);

  const totalPages = data?.totalPages ?? 1;

  const handleCancel = async (id: string, reason?: string) => {
    await cancelAppointment({ id, reason }).unwrap();
  };

  const handleReschedule = async (values: { startAt: string; endAt: string; reason?: string }) => {
    if (!selectedReschedule) {
      return;
    }
    await rescheduleAppointment({ id: selectedReschedule.id, data: values }).unwrap();
  };

  const rows = useMemo(() => data?.items ?? [], [data]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Typography variant="h4" className="font-semibold">
            Appointments
          </Typography>
          <Typography className="text-slate-600">Track upcoming appointments.</Typography>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outlined" component={Link} to="/appointments/calendar">
            Calendar view
          </Button>
          <Button variant="contained" component={Link} to="/appointments/new">
            Create appointment
          </Button>
        </div>
      </div>

      <Paper className="p-4">
        <PaginationControls page={page} totalPages={totalPages} onPageChange={setPage} />
      </Paper>

      <Paper className="overflow-hidden">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Customer</TableCell>
              <TableCell>Staff</TableCell>
              <TableCell>Start</TableCell>
              <TableCell>End</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((appointment) => (
              <TableRow key={appointment.id}>
                <TableCell>{appointment.customerId}</TableCell>
                <TableCell>{appointment.staffId}</TableCell>
                <TableCell>{new Date(appointment.startAt).toLocaleString()}</TableCell>
                <TableCell>{new Date(appointment.endAt).toLocaleString()}</TableCell>
                <TableCell>
                  <StatusBadge status={appointment.status} />
                </TableCell>
                <TableCell align="right">
                  <IconButton component={Link} to={`/appointments/${appointment.id}/edit`}>
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    onClick={() =>
                      setSelectedReschedule({
                        id: appointment.id,
                        startAt: appointment.startAt.slice(0, 16),
                        endAt: appointment.endAt.slice(0, 16)
                      })
                    }
                  >
                    <ScheduleIcon />
                  </IconButton>
                  <IconButton onClick={() => setSelectedCancelId(appointment.id)} disabled={isFetching}>
                    <CancelIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6}>
                  <Typography className="text-slate-500">No appointments found.</Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Paper>

      <CancelAppointmentModal
        open={Boolean(selectedCancelId)}
        onClose={() => setSelectedCancelId(null)}
        onConfirm={(reason) => handleCancel(selectedCancelId ?? "", reason)}
      />

      <RescheduleAppointmentModal
        open={Boolean(selectedReschedule)}
        onClose={() => setSelectedReschedule(null)}
        onConfirm={handleReschedule}
        initialStartAt={selectedReschedule?.startAt}
        initialEndAt={selectedReschedule?.endAt}
      />
    </div>
  );
};
