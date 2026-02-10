import { useEffect } from "react";
import { Button, Paper, TextField, Typography } from "@mui/material";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { customerSchema, type CustomerFormValues } from "../../validation/customerSchemas";

export type CustomerFormProps = {
  title: string;
  initialValues?: CustomerFormValues;
  onSubmit: (values: CustomerFormValues) => Promise<void>;
  isSubmitting: boolean;
};

const defaultValues: CustomerFormValues = {
  name: "",
  email: "",
  phone: "",
  company: ""
};

const formFields = [
  { name: "name", label: "Name", type: "text" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Phone", type: "text" },
  { name: "company", label: "Company", type: "text" }
] as const;

export const CustomerForm = ({
  title,
  initialValues,
  onSubmit,
  isSubmitting
}: CustomerFormProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: initialValues ?? defaultValues
  });

  useEffect(() => {
    if (initialValues) {
      reset(initialValues);
    }
  }, [initialValues, reset]);

  return (
    <Paper className="w-full max-w-xl p-6 space-y-6" elevation={3}>
      <Typography variant="h5" className="font-semibold">
        {title}
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {formFields.map((field) => (
          <TextField
            key={field.name}
            label={field.label}
            type={field.type}
            fullWidth
            error={Boolean(errors[field.name as keyof CustomerFormValues])}
            helperText={errors[field.name as keyof CustomerFormValues]?.message}
            {...register(field.name as keyof CustomerFormValues)}
          />
        ))}
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          Save customer
        </Button>
      </form>
    </Paper>
  );
};
