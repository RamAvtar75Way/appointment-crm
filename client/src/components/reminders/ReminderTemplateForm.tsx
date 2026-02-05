import { useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  FormControlLabel,
  MenuItem,
  Paper,
  Switch,
  TextField,
  Typography
} from "@mui/material";
import { reminderTemplateSchema, type ReminderTemplateFormValues } from "../../validation/reminderSchemas";

export type ReminderTemplateFormProps = {
  title: string;
  initialValues?: ReminderTemplateFormValues;
  onSubmit: (values: ReminderTemplateFormValues) => Promise<void>;
  isSubmitting: boolean;
};

const defaultValues: ReminderTemplateFormValues = {
  name: "",
  channel: "email",
  subject: "",
  body: "",
  isActive: true
};

export const ReminderTemplateForm = ({
  title,
  initialValues,
  onSubmit,
  isSubmitting
}: ReminderTemplateFormProps) => {
  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors }
  } = useForm<ReminderTemplateFormValues>({
    resolver: zodResolver(reminderTemplateSchema),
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
          label="Template name"
          fullWidth
          error={Boolean(errors.name)}
          helperText={errors.name?.message}
          {...register("name")}
        />
        <TextField
          label="Channel"
          select
          fullWidth
          error={Boolean(errors.channel)}
          helperText={errors.channel?.message}
          {...register("channel")}
        >
          <MenuItem value="email">Email</MenuItem>
          <MenuItem value="sms">SMS</MenuItem>
        </TextField>
        <TextField
          label="Subject"
          fullWidth
          error={Boolean(errors.subject)}
          helperText={errors.subject?.message}
          {...register("subject")}
        />
        <TextField
          label="Body"
          multiline
          minRows={6}
          fullWidth
          error={Boolean(errors.body)}
          helperText={errors.body?.message}
          {...register("body")}
        />
        <Controller
          control={control}
          name="isActive"
          render={({ field }) => (
            <FormControlLabel
              control={<Switch checked={field.value} onChange={(_, checked) => field.onChange(checked)} />}
              label="Active"
            />
          )}
        />
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          Save template
        </Button>
      </form>
    </Paper>
  );
};
