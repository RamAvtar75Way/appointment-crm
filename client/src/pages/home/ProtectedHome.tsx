import {
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Paper,
  Typography
} from "@mui/material";
import { Link } from "react-router-dom";
import {
  AccessTimeRounded,
  ArrowOutwardRounded,
  CalendarMonthRounded,
  EventRounded,
  PeopleAltRounded,
  TrendingUpRounded
} from "@mui/icons-material";
import { useMemo } from "react";
import { useGetOverviewQuery } from "../../api/analyticsApi";
import { useListAppointmentsQuery } from "../../api/appointmentsApi";
import { useListCustomersQuery } from "../../api/customersApi";
import { useListWaitlistQuery } from "../../api/waitlistApi";

const quickLinks = [
  {
    title: "Appointments",
    description: "Create, reschedule, or cancel appointments.",
    href: "/appointments",
    cta: "View appointments"
  },
  {
    title: "Calendar",
    description: "Day, week, and month scheduling views.",
    href: "/appointments/calendar",
    cta: "Open calendar"
  },
  {
    title: "Customers",
    description: "Manage customer profiles and notes.",
    href: "/customers",
    cta: "View customers"
  },
  {
    title: "Staff",
    description: "Team list and availability schedules.",
    href: "/staff",
    cta: "View staff"
  },
  {
    title: "Waitlist",
    description: "Track priority waitlist entries.",
    href: "/waitlist",
    cta: "Open waitlist"
  },
  {
    title: "Reminders",
    description: "Edit reminder templates and status.",
    href: "/reminders/templates",
    cta: "Manage reminders"
  },
  {
    title: "Follow-ups",
    description: "Monitor post-appointment follow-ups.",
    href: "/followups",
    cta: "View follow-ups"
  },
  {
    title: "Analytics",
    description: "See revenue and staff performance.",
    href: "/analytics",
    cta: "Open analytics"
  }
] as const;

export const ProtectedHome = () => {
  const end = useMemo(() => new Date(), []);
  const start = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date;
  }, []);

  const { data: overviewData } = useGetOverviewQuery({
    start: start.toISOString(),
    end: new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59).toISOString()
  });
  const { data: appointmentsData } = useListAppointmentsQuery({ page: 1, limit: 1 });
  const { data: customersData } = useListCustomersQuery({ page: 1, limit: 1 });
  const { data: waitlistData } = useListWaitlistQuery({ page: 1, limit: 1 });

  const overview = overviewData?.overview;
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(value);

  const stats = [
    {
      label: "Appointments (30d)",
      value: overview?.totals.total ?? appointmentsData?.total ?? 0,
      helper: `${overview?.totals.completed ?? 0} completed`,
      icon: <EventRounded />
    },
    {
      label: "Revenue (30d)",
      value: formatCurrency(overview?.totals.revenue ?? 0),
      helper: `${overview?.totals.cancelled ?? 0} cancelled`,
      icon: <TrendingUpRounded />
    },
    {
      label: "Active customers",
      value: customersData?.total ?? 0,
      helper: "Total profiles",
      icon: <PeopleAltRounded />
    },
    {
      label: "Waitlist",
      value: waitlistData?.total ?? 0,
      helper: "Pending entries",
      icon: <AccessTimeRounded />
    }
  ];

  return (
    <div className="space-y-6">
      <Paper className="p-6 app-surface">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-3">
            <Chip label="Daily control center" color="secondary" size="small" />
            <Typography variant="h4" className="font-semibold">
              Welcome back
            </Typography>
            <Typography className="text-slate-600 max-w-xl">
              Monitor appointments, respond to waitlist demand, and keep your team on schedule.
            </Typography>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="contained" component={Link} to="/appointments/new" startIcon={<EventRounded />}>
              New appointment
            </Button>
            <Button variant="outlined" component={Link} to="/appointments/calendar" startIcon={<CalendarMonthRounded />}>
              Open calendar
            </Button>
            <Button variant="outlined" component={Link} to="/customers/new" startIcon={<PeopleAltRounded />}>
              Add customer
            </Button>
          </div>
        </div>
      </Paper>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="app-surface">
            <CardContent className="space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <Typography className="text-sm text-slate-500">{stat.label}</Typography>
                  <Typography variant="h5" className="font-semibold">
                    {stat.value}
                  </Typography>
                </div>
                <div className="h-10 w-10 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                  {stat.icon}
                </div>
              </div>
              <Typography className="text-xs text-slate-500">{stat.helper}</Typography>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <Paper className="p-6 app-surface space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Typography variant="h6" className="font-semibold">
                Quick links
              </Typography>
              <Typography className="text-slate-600 text-sm">Jump back into active workstreams.</Typography>
            </div>
            <Button size="small" variant="outlined" component={Link} to="/analytics" endIcon={<ArrowOutwardRounded />}>
              View analytics
            </Button>
          </div>
          <Divider />
          <div className="grid gap-3 md:grid-cols-2">
            {quickLinks.map((link) => (
              <Card key={link.href} className="app-surface border border-slate-200">
                <CardContent className="space-y-2">
                  <Typography variant="subtitle1" className="font-semibold">
                    {link.title}
                  </Typography>
                  <Typography className="text-sm text-slate-600">{link.description}</Typography>
                  <Button component={Link} to={link.href} variant="text" endIcon={<ArrowOutwardRounded />}>
                    {link.cta}
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </Paper>

        <Paper className="p-6 app-surface space-y-4">
          <Typography variant="h6" className="font-semibold">
            Performance pulse
          </Typography>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Typography className="text-sm text-slate-600">No-show rate</Typography>
              <Typography className="text-sm font-semibold">
                {overview ? `${Math.round(overview.noShow.rate * 100)}%` : "0%"}
              </Typography>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                style={{ width: `${overview ? overview.noShow.rate * 100 : 0}%` }}
              />
            </div>
            <Typography className="text-xs text-slate-500">
              {overview ? `${overview.noShow.noShowCount} of ${overview.noShow.totalCount}` : "0 of 0"} appointments
              impacted
            </Typography>
          </div>
          <Divider />
          <div className="space-y-2">
            <Typography className="text-sm font-semibold">Today</Typography>
            <Typography className="text-sm text-slate-600">
              {new Date().toLocaleDateString(undefined, {
                weekday: "long",
                month: "long",
                day: "numeric"
              })}
            </Typography>
            <Typography className="text-xs text-slate-500">
              Keep an eye on schedule changes and high priority waitlist entries.
            </Typography>
          </div>
        </Paper>
      </div>
    </div>
  );
};
