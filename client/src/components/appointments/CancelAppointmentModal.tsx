import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, TextField } from "@mui/material";
import { z } from "zod";

const schema = z.object({
  reason: z.string().max(200).optional()
});

type FormValues = z.infer<typeof schema>;

export type CancelAppointmentModalProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<void>;
};

export const CancelAppointmentModal = ({ open, onClose, onConfirm }: CancelAppointmentModalProps) => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting }
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { reason: "" }
  });

  const handleClose = () => {
    reset({ reason: "" });
    onClose();
  };

  const onSubmit = async (values: FormValues) => {
    await onConfirm(values.reason?.trim() || undefined);
    handleClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle>Cancel appointment</DialogTitle>
      <DialogContent className="space-y-4">
        <TextField
          label="Reason (optional)"
          fullWidth
          multiline
          minRows={3}
          {...register("reason")}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Keep</Button>
        <Button variant="contained" color="error" onClick={handleSubmit(onSubmit)} disabled={isSubmitting}>
          Cancel appointment
        </Button>
      </DialogActions>
    </Dialog>
  );
};
