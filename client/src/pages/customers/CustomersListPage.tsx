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
import { useDeleteCustomerMutation, useListCustomersQuery } from "../../api/customersApi";
import { PaginationControls } from "../../components/common/PaginationControls";

const PAGE_SIZE = 10;

export const CustomersListPage = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const queryParams = useMemo(() => ({ page, limit: PAGE_SIZE, search: search || undefined }), [page, search]);
  const { data, isFetching } = useListCustomersQuery(queryParams);
  const [deleteCustomer] = useDeleteCustomerMutation();

  const totalPages = data?.totalPages ?? 1;

  const handleDelete = async (id: string) => {
    await deleteCustomer(id).unwrap();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Typography variant="h4" className="font-semibold">
            Customers
          </Typography>
          <Typography className="text-slate-600">Manage your customer list.</Typography>
        </div>
        <Button variant="contained" component={Link} to="/customers/new">
          Add customer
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
              <TableCell>Email</TableCell>
              <TableCell>Phone</TableCell>
              <TableCell>Company</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data?.items.map((customer) => (
              <TableRow key={customer.id}>
                <TableCell>{customer.name}</TableCell>
                <TableCell>{customer.email ?? "—"}</TableCell>
                <TableCell>{customer.phone ?? "—"}</TableCell>
                <TableCell>{customer.company ?? "—"}</TableCell>
                <TableCell align="right">
                  <IconButton component={Link} to={`/customers/${customer.id}`}>
                    <VisibilityIcon />
                  </IconButton>
                  <IconButton component={Link} to={`/customers/${customer.id}/edit`}>
                    <EditIcon />
                  </IconButton>
                  <IconButton
                    onClick={() => handleDelete(customer.id)}
                    disabled={isFetching}
                  >
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {data && data.items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography className="text-slate-500">No customers found.</Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Paper>
    </div>
  );
};
