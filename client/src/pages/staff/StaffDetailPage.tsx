import { Alert, Divider, Paper, Typography } from "@mui/material";
import { Link, useParams } from "react-router-dom";
import { useMemo } from "react";
import { useGetStaffQuery } from "../../api/staffApi";

const dayLabels = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const formatMinutes = (minutes: number): string => {
  const safeMinutes = Math.max(0, Math.min(23 * 60 + 59, Math.floor(minutes)));
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
};

export const StaffDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const staffId = id ?? "";
  const { data, isLoading, error } = useGetStaffQuery(staffId, { skip: !staffId });

  const availability = useMemo(() => {
    if (!data?.staff) {
      return [];
    }
    return [...data.staff.availability].sort((a, b) => a.dayOfWeek - b.dayOfWeek);
  }, [data]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error || !data?.staff) {
    return (
      <div>
        <Alert severity="error">Staff member not found.</Alert>
      </div>
    );
  }

  const staff = data.staff;

  return (
    <div className="space-y-6">
      <Paper className="p-6 space-y-2" elevation={3}>
        <div className="flex items-center justify-between">
          <div>
            <Typography variant="h4" className="font-semibold">
              {staff.name}
            </Typography>
            <Typography className="text-slate-600">{staff.role}</Typography>
          </div>
          <Link to={`/staff/${staff.id}/edit`} className="text-slate-900 font-semibold">
            Edit
          </Link>
        </div>
        <Divider className="my-4" />
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <Typography className="text-xs uppercase text-slate-500">Email</Typography>
            <Typography>{staff.email}</Typography>
          </div>
          <div>
            <Typography className="text-xs uppercase text-slate-500">Timezone</Typography>
            <Typography>{staff.timezone}</Typography>
          </div>
          <div>
            <Typography className="text-xs uppercase text-slate-500">Created</Typography>
            <Typography>{new Date(staff.createdAt).toLocaleDateString()}</Typography>
          </div>
        </div>
      </Paper>

      <Paper className="p-6" elevation={3}>
        <Typography variant="h6" className="font-semibold">
          Availability
        </Typography>
        <div className="mt-4 space-y-3">
          {availability.length === 0 ? (
            <Typography className="text-slate-500">No availability set.</Typography>
          ) : (
            availability.map((slot) => (
              <div key={`${slot.dayOfWeek}-${slot.startMinutes}-${slot.endMinutes}`} className="flex items-center justify-between">
                <Typography>{dayLabels[slot.dayOfWeek]}</Typography>
                <Typography className="text-slate-600">
                  {`${formatMinutes(slot.startMinutes)} - ${formatMinutes(slot.endMinutes)}`}
                </Typography>
              </div>
            ))
          )}
        </div>
      </Paper>
    </div>
  );
};
