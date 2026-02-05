import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  MenuItem,
  Paper,
  TextField,
  Typography
} from "@mui/material";
import { waitlistSchema, type WaitlistFormValues } from "../../validation/waitlistSchemas";
import type { CustomerDTO, StaffDTO } from "shared-types";

export type WaitlistFormProps = {
  title: string;
  customers: CustomerDTO[];
  staff: StaffDTO[];
  initialValues?: WaitlistFormValues;
  onSubmit: (values: WaitlistFormValues) => Promise<void>;
  isSubmitting: boolean;
};

const defaultValues: WaitlistFormValues = {
  customerId: "",
  appointmentTypeId: "",
  preferredStaffIds: [],
  preferredDateFrom: "",
  preferredDateTo: "",
  priority: 0
};

export const WaitlistForm = ({
  title,
  customers,
  staff,
  initialValues,
  onSubmit,
  isSubmitting
}: WaitlistFormProps) => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm<WaitlistFormValues>({
    resolver: zodResolver(waitlistSchema),
    defaultValues: initialValues ?? defaultValues
  });

  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

  return (
    <Paper className="w-full max-w-3xl p-6 space-y-4" elevation={3}>
      <Typography variant="h5" className="font-semibold">
        {title}
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <TextField
          label="Customer"
          select
          fullWidth
          error={Boolean(errors.customerId)}
          helperText={errors.customerId?.message}
          {...register("customerId")}
        >
          {customers.map((customer) => (
            <MenuItem key={customer.id} value={customer.id}>
              {customer.name}
            </MenuItem>
          ))}
        </TextField>
        <Controller
          control={control}
          name="preferredStaffIds"
          render={({ field }) => (
            <TextField
              label="Preferred staff (optional)"
              select
              fullWidth
              SelectProps={{ multiple: true }}
              error={Boolean(errors.preferredStaffIds)}
              helperText={errors.preferredStaffIds?.message}
              value={field.value ?? []}
              onChange={(event) => field.onChange(event.target.value as unknown as string[])}
            >
              {staff.map((member) => (
                <MenuItem key={member.userId} value={member.userId}>
                  {member.name}
                </MenuItem>
              ))}
            </TextField>
          )}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Preferred start"
            type="datetime-local"
            fullWidth
            InputLabelProps={{ shrink: true }}
            error={Boolean(errors.preferredDateFrom)}
            helperText={errors.preferredDateFrom?.message}
            {...register("preferredDateFrom")}
          />
          <TextField
            label="Preferred end"
            type="datetime-local"
            fullWidth
            InputLabelProps={{ shrink: true }}
            error={Boolean(errors.preferredDateTo)}
            helperText={errors.preferredDateTo?.message}
            {...register("preferredDateTo")}
          />
        </div>
        {[
          { name: "appointmentTypeId", label: "Appointment type ID", type: "text" },
          { name: "priority", label: "Priority", type: "number", valueAsNumber: true }
        ].map((field) => (
          <TextField
            key={field.name}
            label={field.label}
            type={field.type}
            fullWidth
            error={Boolean(errors[field.name as keyof WaitlistFormValues])}
            helperText={errors[field.name as keyof WaitlistFormValues]?.message}
            {...register(field.name as keyof WaitlistFormValues, { valueAsNumber: field.valueAsNumber })}
          />
        ))}
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          Save waitlist entry
        </Button>
      </form>
    </Paper>
  );
};
