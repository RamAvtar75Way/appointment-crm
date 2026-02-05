import { useMemo, useState } from "react";
import {
  Card,
  CardContent,
  LinearProgress,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import { useGetOverviewQuery } from "../../api/analyticsApi";
import { useListStaffQuery } from "../../api/staffApi";

const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(value);
};

export const AnalyticsDashboardPage = () => {
  const [start, setStart] = useState<string>(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date.toISOString().slice(0, 10);
  });
  const [end, setEnd] = useState<string>(() => new Date().toISOString().slice(0, 10));

  const { data, isLoading } = useGetOverviewQuery({
    start: start ? new Date(start).toISOString() : undefined,
    end: end ? new Date(`${end}T23:59:59`).toISOString() : undefined
  });
  const { data: staffData } = useListStaffQuery({ page: 1, limit: 200 });

  const staffMap = useMemo(() => {
    const map = new Map<string, string>();
    staffData?.items.forEach((staff) => map.set(staff.userId, staff.name));
    return map;
  }, [staffData]);

  const overview = data?.overview;
  const revenueMax = useMemo(() => {
    const values = overview?.revenueByType.map((item) => item.revenue) ?? [];
    return Math.max(1, ...values);
  }, [overview]);

  return (
    <div className="space-y-6">
      <div>
        <Typography variant="h4" className="font-semibold">
          Analytics
        </Typography>
        <Typography className="text-slate-600">Track performance and follow trends.</Typography>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent>
            <Typography className="text-sm text-slate-500">Total appointments</Typography>
            <Typography variant="h5" className="font-semibold">
              {overview?.totals.total ?? 0}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography className="text-sm text-slate-500">Completed</Typography>
            <Typography variant="h5" className="font-semibold">
              {overview?.totals.completed ?? 0}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography className="text-sm text-slate-500">Cancelled</Typography>
            <Typography variant="h5" className="font-semibold">
              {overview?.totals.cancelled ?? 0}
            </Typography>
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <Typography className="text-sm text-slate-500">Revenue</Typography>
            <Typography variant="h5" className="font-semibold">
              {formatCurrency(overview?.totals.revenue ?? 0)}
            </Typography>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="space-y-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Typography variant="h6" className="font-semibold">
                Date range
              </Typography>
              <Typography className="text-slate-600">Adjust analytics window</Typography>
            </div>
            <div className="flex flex-wrap gap-3">
              <TextField
                label="Start"
                type="date"
                value={start}
                onChange={(event) => setStart(event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
              <TextField
                label="End"
                type="date"
                value={end}
                onChange={(event) => setEnd(event.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardContent className="space-y-4">
            <Typography variant="h6" className="font-semibold">
              Revenue by type
            </Typography>
            {overview?.revenueByType.map((item) => {
              const percent = (item.revenue / revenueMax) * 100;
              return (
                <div key={item.appointmentTypeId} className="space-y-1">
                  <div className="flex items-center justify-between">
                    <Typography className="text-sm font-medium">{item.appointmentTypeId}</Typography>
                    <Typography className="text-sm text-slate-600">
                      {formatCurrency(item.revenue)} ({item.count})
                    </Typography>
                  </div>
                  <LinearProgress variant="determinate" value={percent} />
                </div>
              );
            })}
            {overview && overview.revenueByType.length === 0 ? (
              <Typography className="text-sm text-slate-500">No revenue data.</Typography>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4">
            <Typography variant="h6" className="font-semibold">
              No-show rate
            </Typography>
            <div className="space-y-2">
              <Typography className="text-sm text-slate-600">
                {overview ? `${Math.round(overview.noShow.rate * 100)}%` : "0%"} of completed/cancelled
              </Typography>
              <LinearProgress
                variant="determinate"
                value={overview ? overview.noShow.rate * 100 : 0}
              />
              <Typography className="text-xs text-slate-500">
                {overview ? `${overview.noShow.noShowCount} of ${overview.noShow.totalCount}` : "0 of 0"}
              </Typography>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent>
          <Typography variant="h6" className="font-semibold mb-4">
            Staff metrics
          </Typography>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Staff</TableCell>
                <TableCell>Total</TableCell>
                <TableCell>Completed</TableCell>
                <TableCell>Cancelled</TableCell>
                <TableCell>Revenue</TableCell>
                <TableCell>No-show rate</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {overview?.staffMetrics.map((metric: { staffId: string; total: number; completed: number; cancelled: number; revenue: number; noShowRate: number }) => (
                <TableRow key={metric.staffId}>
                  <TableCell>{staffMap.get(metric.staffId) ?? metric.staffId}</TableCell>
                  <TableCell>{metric.total}</TableCell>
                  <TableCell>{metric.completed}</TableCell>
                  <TableCell>{metric.cancelled}</TableCell>
                  <TableCell>{formatCurrency(metric.revenue)}</TableCell>
                  <TableCell>{Math.round(metric.noShowRate * 100)}%</TableCell>
                </TableRow>
              ))}
              {overview && overview.staffMetrics.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6}>
                    <Typography className="text-sm text-slate-500">No staff metrics yet.</Typography>
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {isLoading ? (
        <Typography className="text-sm text-slate-500">Loading analytics...</Typography>
      ) : null}
    </div>
  );
};
