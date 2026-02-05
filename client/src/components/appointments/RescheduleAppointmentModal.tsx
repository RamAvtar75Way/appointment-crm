import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField
} from "@mui/material";
import { z } from "zod";

const schema = z
  .object({
    startAt: z.string().min(1),
    endAt: z.string().min(1),
    reason: z.string().max(200).optional()
  })
  .refine((data) => new Date(data.endAt) > new Date(data.startAt), {
    message: "End time must be after start time",
    path: ["endAt"]
  });

type FormValues = z.infer<typeof schema>;

export type RescheduleAppointmentModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: (values: { startAt: string; endAt: string; reason?: string }) => Promise<void>;
  initialStartAt?: string;
  initialEndAt?: string;
};

export const RescheduleAppointmentModal = ({
  open,
  onClose,
  onConfirm,
  initialStartAt,
  initialEndAt
}: RescheduleAppointmentModalProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      startAt: initialStartAt ?? "",
      endAt: initialEndAt ?? "",
      reason: ""
    }
  });

  useEffect(() => {
    if (open) {
      reset({
        startAt: initialStartAt ?? "",
        endAt: initialEndAt ?? "",
        reason: ""
      });
    }
  }, [open, initialStartAt, initialEndAt, reset]);

  const handleClose = () => {
    reset({ reason: "" });
    onClose();
  };

  const onSubmit = async (values: FormValues) => {
    await onConfirm({
      startAt: new Date(values.startAt).toISOString(),
      endAt: new Date(values.endAt).toISOString(),
      reason: values.reason?.trim() || undefined
    });
    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Reschedule appointment</DialogTitle>
      <DialogContent className="space-y-4">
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
        <TextField
          label="Reason (optional)"
          fullWidth
          multiline
          minRows={3}
          {...register("reason")}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Cancel</Button>
        <Button variant="contained" onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
          Reschedule
        </Button>
      </DialogActions>
    </Dialog>
  );
};
