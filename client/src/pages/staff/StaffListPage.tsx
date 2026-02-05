import { useMemo, useState } from "react";
import {
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import VisibilityIcon from "@mui/icons-material/Visibility";
import { Link } from "react-router-dom";
import { useDeleteStaffMutation, useListStaffQuery } from "../../api/staffApi";
import { PaginationControls } from "../../components/common/PaginationControls";

const PAGE_SIZE = 10;

export const StaffListPage = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const queryParams = useMemo(() => ({ page, limit: PAGE_SIZE, search: search || undefined }), [page, search]);
  const { data, isFetching } = useListStaffQuery(queryParams);
  const [deleteStaff] = useDeleteStaffMutation();

  const totalPages = data?.totalPages ?? 1;

  const handleDelete = async (id: string) => {
    await deleteStaff(id).unwrap();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Typography variant="h4" className="font-semibold">
            Staff
          </Typography>
          <Typography className="text-slate-600">Manage team members and schedules.</Typography>
        </div>
        <Button variant="contained" component={Link} to="/staff/new">
          Add staff member
        </Button>
      </div>

      <Paper className="p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <TextField
            label="Search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
            className="sm:w-72"
          />
          <PaginationControls page={page} totalPages={totalPages} onPageChange={setPage} />
        </div>
      </Paper>

      <Paper className="overflow-hidden">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Role</TableCell>
              <TableCell>Email</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data?.items.map((staff) => (
              <TableRow key={staff.id}>
                <TableCell>{staff.name}</TableCell>
                <TableCell>{staff.role}</TableCell>
                <TableCell>{staff.email ?? "—"}</TableCell>
                <TableCell align="right">
                  <IconButton component={Link} to={`/staff/${staff.id}`}>
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton component={Link} to={`/staff/${staff.id}/edit`}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(staff.id)} disabled={isFetching}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {data && data.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4}>
                  <Typography className="text-slate-500">No staff found.</Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Paper>
    </div>
  );
};
