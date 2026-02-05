import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField
} from "@mui/material";
import { z } from "zod";
import type { WaitlistStatus } from "shared-types";

const schema = z.object({
  status: z.enum(["active", "matched", "expired"]),
  priority: z.number().int().min(0).max(100)
});

type FormValues = z.infer<typeof schema>;

export type WaitlistEditModalProps = {
  open: boolean;
  onClose: () => void;
  initialValues: { status: WaitlistStatus; priority: number } | null;
  onConfirm: (values: { status: WaitlistStatus; priority: number }) => Promise<void>;
};

export const WaitlistEditModal = ({
  open,
  onClose,
  initialValues,
  onConfirm
}: WaitlistEditModalProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: initialValues?.status ?? "active",
      priority: initialValues?.priority ?? 0
    }
  });

  useEffect(() => {
    if (open && initialValues) {
      reset({
        status: initialValues.status,
        priority: initialValues.priority
      });
    }
  }, [open, initialValues, reset]);

  const handleClose = () => {
    onClose();
  };

  const onSubmit = async (values: FormValues) => {
    await onConfirm({
      status: values.status,
      priority: values.priority
    });
    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Edit waitlist entry</DialogTitle>
      <DialogContent className="space-y-4">
        <TextField
          label="Status"
          select
          fullWidth
          error={Boolean(errors.status)}
          helperText={errors.status?.message}
          {...register("status")}
        >
          <MenuItem value="active">Active</MenuItem>
          <MenuItem value="matched">Matched</MenuItem>
          <MenuItem value="expired">Expired</MenuItem>
        </TextField>
        <TextField
          label="Priority"
          type="number"
          fullWidth
          error={Boolean(errors.priority)}
          helperText={errors.priority?.message}
          {...register("priority", { valueAsNumber: true })}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};
