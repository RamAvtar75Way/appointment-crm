import { useMemo } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Alert,
  Button,
  Divider,
  Paper,
  TextField,
  Typography
} from "@mui/material";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router-dom";
import { noteSchema, type NoteFormValues } from "../../validation/customerSchemas";
import { NotesTimeline } from "../../components/customers/NotesTimeline";
import { useAddCustomerNoteMutation, useGetCustomerQuery } from "../../api/customersApi";

export const CustomerDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const customerId = id ?? "";
  const { data, isLoading, error } = useGetCustomerQuery(customerId, { skip: !customerId });
  const [addNote, { isLoading: isAddingNote }] = useAddCustomerNoteMutation();

  const customer = data?.customer;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<NoteFormValues>({
    resolver: zodResolver(noteSchema),
    defaultValues: {
      body: "",
      createdBy: ""
    }
  });

  const sortedNotes = useMemo(() => {
    if (!customer) {
      return [];
    }
    return [...customer.notes].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [customer]);

  const onSubmit = async (values: NoteFormValues) => {
    if (!customerId) {
      return;
    }
    await addNote({
      id: customerId,
      note: {
        body: values.body,
        createdBy: values.createdBy || undefined
      }
    }).unwrap();
    reset({ body: "", createdBy: values.createdBy ?? "" });
  };

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error || !customer) {
    return (
      <div>
        <Alert severity="error">Customer not found.</Alert>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Paper className="p-6 space-y-2" elevation={3}>
        <div className="flex items-center justify-between">
          <div>
            <Typography variant="h4" className="font-semibold">
              {customer.name}
            </Typography>
            <Typography className="text-slate-600">
              {customer.company ?? "No company"}
            </Typography>
          </div>
          <Button variant="outlined" component={Link} to={`/customers/${customer.id}/edit`}>
            Edit
          </Button>
        </div>
        <Divider className="my-4" />
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <Typography className="text-xs uppercase text-slate-500">Email</Typography>
            <Typography>{customer.email ?? "—"}</Typography>
          </div>
          <div>
            <Typography className="text-xs uppercase text-slate-500">Phone</Typography>
            <Typography>{customer.phone ?? "—"}</Typography>
          </div>
          <div>
            <Typography className="text-xs uppercase text-slate-500">Created</Typography>
            <Typography>{new Date(customer.createdAt).toLocaleDateString()}</Typography>
          </div>
        </div>
      </Paper>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <NotesTimeline notes={sortedNotes} />

        <Paper className="p-6 space-y-4" elevation={3}>
          <Typography variant="h6" className="font-semibold">
            Add note
          </Typography>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-3">
            <TextField
              label="Note"
              multiline
              minRows={4}
              fullWidth
              error={Boolean(errors.body)}
              helperText={errors.body?.message}
              {...register("body")}
            />
            <TextField
              label="Added by"
              fullWidth
              error={Boolean(errors.createdBy)}
              helperText={errors.createdBy?.message}
              {...register("createdBy")}
            />
            <Button type="submit" variant="contained" disabled={isAddingNote}>
              Save note
            </Button>
          </form>
        </Paper>
      </div>
    </div>
  );
};
