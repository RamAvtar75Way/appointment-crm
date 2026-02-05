import { useMemo, useState } from "react";
import {
  Button,
  ButtonGroup,
  MenuItem,
  Paper,
  Select,
  Typography
} from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useListStaffQuery } from "../../api/staffApi";
import { useListCustomersQuery } from "../../api/customersApi";
import { useListAppointmentsQuery } from "../../api/appointmentsApi";
import type { AppointmentDTO } from "shared-types";
import {
  addDays,
  buildTimeSlots,
  formatDateLabel,
  getMonthGrid,
  isSameDay,
  minutesToLabel,
  startOfWeek
} from "../../utils/calendarUtils";
import { AppointmentDetailModal } from "../../components/appointments/AppointmentDetailModal";

const VIEWS = ["day", "week", "month"] as const;

type ViewMode = (typeof VIEWS)[number];

const HOUR_START = 8;
const HOUR_END = 18;
const SLOT_MINUTES = 30;

const weekDayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const AppointmentCalendarPage = () => {
  const navigate = useNavigate();
  const [view, setView] = useState<ViewMode>("week");
  const [anchorDate, setAnchorDate] = useState<Date>(new Date());
  const [staffFilter, setStaffFilter] = useState<string>("");
  const [selectedAppointment, setSelectedAppointment] = useState<AppointmentDTO | null>(null);

  const { data: staffData } = useListStaffQuery({ page: 1, limit: 100 });
  const { data: customerData } = useListCustomersQuery({ page: 1, limit: 100 });
  const { data: appointmentsData } = useListAppointmentsQuery({
    page: 1,
    limit: 100,
    staffId: staffFilter || undefined
  });

  const staffMap = useMemo(() => {
    const map = new Map<string, string>();
    staffData?.items.forEach((staff) => map.set(staff.userId, staff.name));
    return map;
  }, [staffData]);

  const customerMap = useMemo(() => {
    const map = new Map<string, string>();
    customerData?.items.forEach((customer) => map.set(customer.id, customer.name));
    return map;
  }, [customerData]);

  const appointments = useMemo(() => appointmentsData?.items ?? [], [appointmentsData]);

  const handleSlotClick = (date: Date) => {
    const end = addDays(date, 0);
    end.setMinutes(date.getMinutes() + SLOT_MINUTES);
    const params = new URLSearchParams({
      start: date.toISOString(),
      end: end.toISOString()
    });
    if (staffFilter) {
      params.set("staffId", staffFilter);
    }
    navigate(`/appointments/new?${params.toString()}`);
  };

  const handlePrev = () => {
    if (view === "month") {
      setAnchorDate(new Date(anchorDate.getFullYear(), anchorDate.getMonth() - 1, 1));
      return;
    }
    if (view === "week") {
      setAnchorDate(addDays(anchorDate, -7));
      return;
    }
    setAnchorDate(addDays(anchorDate, -1));
  };

  const handleNext = () => {
    if (view === "month") {
      setAnchorDate(new Date(anchorDate.getFullYear(), anchorDate.getMonth() + 1, 1));
      return;
    }
    if (view === "week") {
      setAnchorDate(addDays(anchorDate, 7));
      return;
    }
    setAnchorDate(addDays(anchorDate, 1));
  };

  const monthGrid = useMemo(() => getMonthGrid(anchorDate), [anchorDate]);
  const weekStart = useMemo(() => startOfWeek(anchorDate), [anchorDate]);
  const weekDays = useMemo(() => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)), [weekStart]);

  const slots = useMemo(() => buildTimeSlots(HOUR_START, HOUR_END, SLOT_MINUTES), []);

  const renderMonthView = () => (
    <div className="grid grid-cols-7 gap-2">
      {weekDayLabels.map((label) => (
        <Typography key={label} className="text-xs font-semibold text-slate-500">
          {label}
        </Typography>
      ))}
      {monthGrid.flat().map((date, index) => {
        const dayAppointments = appointments.filter((appt) =>
          isSameDay(new Date(appt.startAt), date)
        );
        return (
          <button
            key={`${date.toISOString()}-${index}`}
            type="button"
            onClick={() => handleSlotClick(new Date(date))}
            className={`border rounded-lg p-2 text-left min-h-[120px] bg-white hover:bg-slate-50 transition ${
              date.getMonth() !== anchorDate.getMonth() ? "text-slate-400" : "text-slate-900"
            }`}
          >
            <div className="flex items-center justify-between">
              <Typography className="text-sm font-semibold">{date.getDate()}</Typography>
              {dayAppointments.length > 0 ? (
                <Typography className="text-xs text-slate-500">{dayAppointments.length}</Typography>
              ) : null}
            </div>
            <div className="mt-2 space-y-1">
              {dayAppointments.slice(0, 3).map((appt) => (
                <div
                  key={appt.id}
                  role="button"
                  tabIndex={0}
                  className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700"
                  onClick={(event) => {
                    event.stopPropagation();
                    setSelectedAppointment(appt);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.stopPropagation();
                      setSelectedAppointment(appt);
                    }
                  }}
                >
                  {appt.appointmentTypeId}
                </div>
              ))}
            </div>
          </button>
        );
      })}
    </div>
  );

  const renderWeekView = () => (
    <div className="grid grid-cols-[80px_repeat(7,minmax(0,1fr))]">
      <div className="border-r" />
      {weekDays.map((date) => (
        <div key={date.toISOString()} className="border-r px-2 py-2">
          <Typography className="text-xs font-semibold text-slate-600">
            {weekDayLabels[date.getDay()]}
          </Typography>
          <Typography className="text-sm font-semibold">{formatDateLabel(date)}</Typography>
        </div>
      ))}
      {slots.map((minutes) => (
        <div key={minutes} className="contents">
          <div className="border-t px-2 py-2 text-xs text-slate-500">{minutesToLabel(minutes)}</div>
          {weekDays.map((date) => {
            const slotDate = new Date(date);
            slotDate.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
            const slotEnd = new Date(slotDate);
            slotEnd.setMinutes(slotDate.getMinutes() + SLOT_MINUTES);
            const slotAppointments = appointments.filter((appt) => {
              const start = new Date(appt.startAt);
              return start >= slotDate && start < slotEnd;
            });

            return (
              <button
                key={`${date.toISOString()}-${minutes}`}
                type="button"
                className="border-t border-r p-2 text-left hover:bg-slate-50 min-h-[64px]"
                onClick={() => handleSlotClick(slotDate)}
              >
                <div className="space-y-1">
                  {slotAppointments.map((appt) => (
                    <div
                      key={appt.id}
                      className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700"
                      onClick={(event) => {
                        event.stopPropagation();
                        setSelectedAppointment(appt);
                      }}
                    >
                      {appt.appointmentTypeId}
                    </div>
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );

  const renderDayView = () => (
    <div className="grid grid-cols-[80px_minmax(0,1fr)]">
      <div className="border-r" />
      <div className="px-3 py-2">
        <Typography className="text-sm font-semibold">{formatDateLabel(anchorDate)}</Typography>
      </div>
      {slots.map((minutes) => {
        const slotDate = new Date(anchorDate);
        slotDate.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
        const slotEnd = new Date(slotDate);
        slotEnd.setMinutes(slotDate.getMinutes() + SLOT_MINUTES);
        const slotAppointments = appointments.filter((appt) => {
          const start = new Date(appt.startAt);
          return start >= slotDate && start < slotEnd;
        });

        return (
          <div key={minutes} className="contents">
            <div className="border-t px-2 py-2 text-xs text-slate-500">{minutesToLabel(minutes)}</div>
            <button
              type="button"
              className="border-t p-2 text-left hover:bg-slate-50 min-h-[64px]"
              onClick={() => handleSlotClick(slotDate)}
            >
              <div className="space-y-1">
                {slotAppointments.map((appt) => (
                  <div
                    key={appt.id}
                    className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700"
                    onClick={(event) => {
                      event.stopPropagation();
                      setSelectedAppointment(appt);
                    }}
                  >
                    {appt.appointmentTypeId}
                  </div>
                ))}
              </div>
            </button>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Typography variant="h4" className="font-semibold">
            Schedule
          </Typography>
          <Typography className="text-slate-600">View appointments across the calendar.</Typography>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outlined" component={Link} to="/appointments">
            Table view
          </Button>
          <Button variant="contained" component={Link} to="/appointments/new">
            Create appointment
          </Button>
        </div>
      </div>

      <Paper className="p-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2">
          <ButtonGroup variant="outlined">
            <Button onClick={handlePrev}>Prev</Button>
            <Button onClick={() => setAnchorDate(new Date())}>Today</Button>
            <Button onClick={handleNext}>Next</Button>
          </ButtonGroup>
          <Typography className="font-semibold">
            {anchorDate.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
          </Typography>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Select
            size="small"
            value={staffFilter}
            onChange={(event) => setStaffFilter(String(event.target.value))}
            displayEmpty
            className="min-w-[200px]"
          >
            <MenuItem value="">All staff</MenuItem>
            {staffData?.items.map((staff) => (
              <MenuItem key={staff.userId} value={staff.userId}>
                {staff.name}
              </MenuItem>
            ))}
          </Select>
          <ButtonGroup variant="outlined">
            {VIEWS.map((mode) => (
              <Button
                key={mode}
                variant={view === mode ? "contained" : "outlined"}
                onClick={() => setView(mode)}
              >
                {mode}
              </Button>
            ))}
          </ButtonGroup>
        </div>
      </Paper>

      <Paper className="p-4 overflow-auto">
        {view === "month" ? renderMonthView() : null}
        {view === "week" ? renderWeekView() : null}
        {view === "day" ? renderDayView() : null}
      </Paper>

      <AppointmentDetailModal
        open={Boolean(selectedAppointment)}
        appointment={selectedAppointment}
        staffName={selectedAppointment ? staffMap.get(selectedAppointment.staffId) : undefined}
        customerName={selectedAppointment ? customerMap.get(selectedAppointment.customerId) : undefined}
        onClose={() => setSelectedAppointment(null)}
      />
    </div>
  );
};
