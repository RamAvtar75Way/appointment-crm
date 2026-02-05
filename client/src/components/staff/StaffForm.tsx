import { useEffect } from "react";
import { Button, MenuItem, Paper, TextField, Typography } from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AvailabilityEditor } from "./AvailabilityEditor";
import {
  staffCreateSchema,
  staffUpdateSchema,
  type StaffFormValues
} from "../../validation/staffSchemas";
import { ROLE_LABELS, USER_ROLES } from "../../constants/roles";

export type StaffFormProps = {
  title: string;
  mode: "create" | "edit";
  initialValues?: StaffFormValues;
  onSubmit: (values: StaffFormValues) => Promise<void>;
  isSubmitting: boolean;
};

const defaultValues: StaffFormValues = {
  name: "",
  email: "",
  role: "staff",
  timezone: Intl.DateTimeFormat().resolvedOptions().timeZone ?? "UTC",
  password: "",
  availability: []
};

export const StaffForm = ({ title, mode, initialValues, onSubmit, isSubmitting }: StaffFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors }
  } = useForm<StaffFormValues>({
    resolver: zodResolver(mode === "create" ? staffCreateSchema : staffUpdateSchema),
    defaultValues: initialValues ?? defaultValues
  });

  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

  const availability = watch("availability");

  return (
    <Paper className="w-full max-w-3xl p-6 space-y-6" elevation={3}>
      <Typography variant="h5" className="font-semibold">
        {title}
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <TextField
            label="Name"
            fullWidth
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
            {...register("name")}
          />
          <TextField
            label="Email"
            type="email"
            fullWidth
            error={Boolean(errors.email)}
            helperText={errors.email?.message}
            {...register("email")}
          />
          <TextField
            label="Role"
            select
            fullWidth
            error={Boolean(errors.role)}
            helperText={errors.role?.message}
            {...register("role")}
          >
            {USER_ROLES.map((role) => (
              <MenuItem key={role} value={role}>
                {ROLE_LABELS[role]}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            label="Timezone"
            fullWidth
            error={Boolean(errors.timezone)}
            helperText={errors.timezone?.message}
            {...register("timezone")}
          />
          {mode === "create" ? (
            <TextField
              label="Temporary password"
              type="password"
              fullWidth
              error={Boolean(errors.password)}
              helperText={errors.password?.message}
              {...register("password")}
            />
          ) : null}
        </div>

        <AvailabilityEditor
          value={availability}
          onChange={(nextValue) => setValue("availability", nextValue, { shouldDirty: true })}
        />

        <Button type="submit" variant="contained" disabled={isSubmitting}>
          Save staff
        </Button>
      </form>
    </Paper>
  );
};
