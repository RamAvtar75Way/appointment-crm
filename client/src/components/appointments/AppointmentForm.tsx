import { useEffect } from "react";
import {
  Button,
  Paper,
  TextField,
  Typography
} from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { appointmentSchema, type AppointmentFormValues } from "../../validation/appointmentSchemas";

export type AppointmentFormProps = {
  title: string;
  initialValues?: AppointmentFormValues;
  onSubmit: (values: AppointmentFormValues) => Promise<void>;
  isSubmitting: boolean;
};

const defaultValues: AppointmentFormValues = {
  customerId: "",
  staffId: "",
  appointmentTypeId: "",
  startAt: "",
  endAt: "",
  location: "",
  revenueAmount: 0,
  notes: ""
};

export const AppointmentForm = ({
  title,
  initialValues,
  onSubmit,
  isSubmitting
}: AppointmentFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: initialValues ?? defaultValues
  });

  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

  return (
    <Paper className="w-full max-w-2xl p-6 space-y-6" elevation={3}>
      <Typography variant="h5" className="font-semibold">
        {title}
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <TextField
          label="Customer ID"
          fullWidth
          error={Boolean(errors.customerId)}
          helperText={errors.customerId?.message}
          {...register("customerId")}
        />
        <TextField
          label="Staff ID"
          fullWidth
          error={Boolean(errors.staffId)}
          helperText={errors.staffId?.message}
          {...register("staffId")}
        />
        <TextField
          label="Appointment type ID"
          fullWidth
          error={Boolean(errors.appointmentTypeId)}
          helperText={errors.appointmentTypeId?.message}
          {...register("appointmentTypeId")}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Start"
            type="datetime-local"
            fullWidth
            error={Boolean(errors.startAt)}
            helperText={errors.startAt?.message}
            {...register("startAt")}
          />
          <TextField
            label="End"
            type="datetime-local"
            fullWidth
            error={Boolean(errors.endAt)}
            helperText={errors.endAt?.message}
            {...register("endAt")}
          />
        </div>
        <TextField
          label="Location"
          fullWidth
          error={Boolean(errors.location)}
          helperText={errors.location?.message}
          {...register("location")}
        />
        <TextField
          label="Revenue"
          type="number"
          fullWidth
          error={Boolean(errors.revenueAmount)}
          helperText={errors.revenueAmount?.message}
          {...register("revenueAmount", { valueAsNumber: true })}
        />
        <TextField
          label="Notes"
          fullWidth
          multiline
          minRows={3}
          error={Boolean(errors.notes)}
          helperText={errors.notes?.message}
          {...register("notes")}
        />
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          Save appointment
        </Button>
      </form>
    </Paper>
  );
};
