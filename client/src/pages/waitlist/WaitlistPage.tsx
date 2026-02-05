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
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { useListCustomersQuery } from "../../api/customersApi";
import { useListStaffQuery } from "../../api/staffApi";
import { PaginationControls } from "../../components/common/PaginationControls";
import { WaitlistForm } from "../../components/waitlist/WaitlistForm";
import { WaitlistEditModal } from "../../components/waitlist/WaitlistEditModal";
import {
  useCreateWaitlistMutation,
  useDeleteWaitlistMutation,
  useListWaitlistQuery,
  useUpdateWaitlistMutation
} from "../../api/waitlistApi";
import type { WaitlistStatus } from "shared-types";

const PAGE_SIZE = 10;

const statusOptions: Array<{ value: WaitlistStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "matched", label: "Matched" },
  { value: "expired", label: "Expired" }
];

export const WaitlistPage = () => {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<WaitlistStatus | "all">("all");
  const [selectedEntry, setSelectedEntry] = useState<{ id: string; status: WaitlistStatus; priority: number } | null>(null);

  const { data: customerData } = useListCustomersQuery({ page: 1, limit: 200 });
  const { data: staffData } = useListStaffQuery({ page: 1, limit: 200 });

  const { data } = useListWaitlistQuery({
    page,
    limit: PAGE_SIZE,
    status: statusFilter === "all" ? undefined : statusFilter
  });

  const [createEntry, { isLoading: isCreating }] = useCreateWaitlistMutation();
  const [updateEntry] = useUpdateWaitlistMutation();
  const [deleteEntry] = useDeleteWaitlistMutation();

  const customers = customerData?.items ?? [];
  const staff = staffData?.items ?? [];

  const customerMap = useMemo(() => new Map(customers.map((c) => [c.id, c.name])), [customers]);
  const staffMap = useMemo(() => new Map(staff.map((s) => [s.userId, s.name])), [staff]);

  const handleCreate = async (values: {
    customerId: string;
    appointmentTypeId: string;
    preferredStaffIds?: string[];
    preferredDateFrom: string;
    preferredDateTo: string;
    priority: number;
  }) => {
    await createEntry({
      customerId: values.customerId,
      appointmentTypeId: values.appointmentTypeId,
      preferredStaffIds: values.preferredStaffIds && values.preferredStaffIds.length > 0 ? values.preferredStaffIds : undefined,
      preferredDateFrom: new Date(values.preferredDateFrom).toISOString(),
      preferredDateTo: new Date(values.preferredDateTo).toISOString(),
      priority: values.priority
    }).unwrap();
  };

  const handleUpdate = async (values: { status: WaitlistStatus; priority: number }) => {
    if (!selectedEntry) {
      return;
    }
    await updateEntry({
      id: selectedEntry.id,
      data: {
        status: values.status,
        priority: values.priority
      }
    }).unwrap();
  };

  const handleDelete = async (id: string) => {
    await deleteEntry(id).unwrap();
  };

  const totalPages = data?.totalPages ?? 1;
  const entries = data?.items ?? [];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <Typography variant="h4" className="font-semibold">
          Waitlist
        </Typography>
        <Typography className="text-slate-600">Manage customers waiting for an opening.</Typography>
      </div>

      <WaitlistForm
        title="Add to waitlist"
        customers={customers}
        staff={staff}
        onSubmit={handleCreate}
        isSubmitting={isCreating}
      />

      <Paper className="p-4 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <Typography className="text-sm text-slate-600">Status</Typography>
          <Select
            size="small"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value as WaitlistStatus | "all");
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
              <TableCell>Staff</TableCell>
              <TableCell>Window</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Priority</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {entries.map((entry) => (
              <TableRow key={entry.id}>
                <TableCell>{customerMap.get(entry.customerId) ?? entry.customerId}</TableCell>
                <TableCell>
                  {entry.preferredStaffIds.length === 0
                    ? "Any"
                    : entry.preferredStaffIds
                      .map((id: string) => staffMap.get(id) ?? id)
                      .join(", ")}
                </TableCell>
                <TableCell>
                  {new Date(entry.preferredDateFrom).toLocaleString()} - {new Date(entry.preferredDateTo).toLocaleString()}
                </TableCell>
                <TableCell>{entry.appointmentTypeId}</TableCell>
                <TableCell>{entry.priority}</TableCell>
                <TableCell className="capitalize">{entry.status}</TableCell>
                <TableCell align="right">
                  <IconButton
                    onClick={() =>
                      setSelectedEntry({
                        id: entry.id,
                        status: entry.status,
                        priority: entry.priority,
                      })
                    }
                  >
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(entry.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {entries.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7}>
                  <Typography className="text-slate-500">No waitlist entries.</Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Paper>

      <WaitlistEditModal
        open={Boolean(selectedEntry)}
        onClose={() => setSelectedEntry(null)}
        initialValues={selectedEntry}
        onConfirm={handleUpdate}
      />
    </div>
  );
};
