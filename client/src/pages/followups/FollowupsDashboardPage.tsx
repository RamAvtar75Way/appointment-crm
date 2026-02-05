import { useMemo, useState } from "react";
import {
  IconButton,
  MenuItem,
  Paper,
  Select,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import DoneIcon from "@mui/icons-material/Done";
import CancelIcon from "@mui/icons-material/Cancel";
import { useListCustomersQuery } from "../../api/customersApi";
import { useListStaffQuery } from "../../api/staffApi";
import { useListFollowupsQuery, useUpdateFollowupMutation } from "../../api/followupsApi";
import { PaginationControls } from "../../components/common/PaginationControls";
import type { FollowupStatus } from "shared-types";

const PAGE_SIZE = 10;

const statusOptions: Array<{ value: FollowupStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "done", label: "Done" },
  { value: "skipped", label: "Skipped" }
];

export const FollowupsDashboardPage = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<FollowupStatus | "all">("all");

  const { data: followupsData } = useListFollowupsQuery({
    page,
    limit: PAGE_SIZE,
    status: statusFilter === "all" ? undefined : statusFilter
  });

  const { data: customerData } = useListCustomersQuery({ page: 1, limit: 200 });
  const { data: staffData } = useListStaffQuery({ page: 1, limit: 200 });

  const [updateFollowup] = useUpdateFollowupMutation();

  const customerMap = useMemo(() => new Map((customerData?.items ?? []).map((c) => [c.id, c.name])), [customerData]);
  const staffMap = useMemo(
    () => new Map((staffData?.items ?? []).map((s) => [s.userId, s.name])),
    [staffData]
  );

  const items = followupsData?.items ?? [];
  const totalPages = followupsData?.totalPages ?? 1;

  const handleMark = async (id: string, status: FollowupStatus) => {
    await updateFollowup({ id, data: { status } }).unwrap();
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Typography variant="h4" className="font-semibold">
          Follow-ups
        </Typography>
        <Typography className="text-slate-600">Track post-appointment outreach.</Typography>
      </div>

      <Paper className="p-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Typography className="text-sm text-slate-600">Status</Typography>
          <Select
            size="small"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as FollowupStatus | "all");
              setPage(1);
            }}
          >
            {statusOptions.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Select>
        </div>
        <PaginationControls page={page} totalPages={totalPages} onPageChange={setPage} />
      </Paper>

      <Paper className="overflow-hidden">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Customer</TableCell>
              <TableCell>Assignee</TableCell>
              <TableCell>Due</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((item) => (
              <TableRow key={item.id}>
                <TableCell>{customerMap.get(item.customerId) ?? item.customerId}</TableCell>
                <TableCell>{staffMap.get(item.assignedTo) ?? item.assignedTo}</TableCell>
                <TableCell>{new Date(item.dueAt).toLocaleString()}</TableCell>
                <TableCell className="capitalize">{item.status}</TableCell>
                <TableCell align="right">
                  <IconButton
                    onClick={() => handleMark(item.id, "done")}
                    disabled={item.status === "done"}
                  >
                    <DoneIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => handleMark(item.id, "skipped")}
                    disabled={item.status === "skipped"}
                  >
                    <CancelIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography className="text-slate-500">No follow-ups found.</Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Paper>
    </div>
  );
};
