import { Button, Divider, IconButton, Paper, TextField, Typography } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import type { StaffFormValues } from "../../validation/staffSchemas";

type AvailabilityEditorProps = {
  value: StaffFormValues["availability"];
  onChange: (value: StaffFormValues["availability"]) => void;
};

const dayLabels = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const formatMinutes = (minutes: number): string => {
  const safeMinutes = Math.max(0, Math.min(23 * 60 + 59, Math.floor(minutes)));
  const hours = Math.floor(safeMinutes / 60);
  const mins = safeMinutes % 60;
  return `${hours.toString().padStart(2, "0")}:${mins.toString().padStart(2, "0")}`;
};

const parseTimeToMinutes = (value: string): number => {
  const [hours, minutes] = value.split(":").map((part) => Number(part));
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return 0;
  }
  return hours * 60 + minutes;
};

export const AvailabilityEditor = ({ value, onChange }: AvailabilityEditorProps) => {
  const handleAdd = () => {
    onChange([
      ...value,
      { dayOfWeek: 1, startMinutes: 540, endMinutes: 1020, appointmentTypes: [] }
    ]);
  };

  const handleUpdate = (
    index: number,
    key: keyof StaffFormValues["availability"][number],
    next: string | number | boolean
  ) => {
    const nextValue = value.map((slot, idx) =>
      idx === index
        ? {
            ...slot,
            [key]: next
          }
        : slot
    );
    onChange(nextValue);
  };

  const handleRemove = (index: number) => {
    onChange(value.filter((_, idx) => idx !== index));
  };

  return (
    <Paper className="p-4 space-y-4" elevation={0}>
      <div className="flex items-center justify-between">
        <Typography variant="h6" className="font-semibold">
          Availability
        </Typography>
        <Button variant="outlined" onClick={handleAdd}>
          Add slot
        </Button>
      </div>

      {value.length === 0 ? (
        <Typography className="text-slate-500">No availability set.</Typography>
      ) : null}

      <div className="space-y-4">
        {value.map((slot, index) => (
          <div key={`${slot.dayOfWeek}-${index}`}>
            <div className="grid gap-3 md:grid-cols-[1.2fr_1fr_1fr_auto] items-center">
              <TextField
                label="Day"
                select
                SelectProps={{ native: true }}
                value={slot.dayOfWeek}
                onChange={(event) =>
                  handleUpdate(index, "dayOfWeek", Number(event.target.value))
                }
              >
                {dayLabels.map((label, idx) => (
                  <option key={label} value={idx}>
                    {label}
                  </option>
                ))}
              </TextField>
              <TextField
                label="Start"
                type="time"
                value={formatMinutes(slot.startMinutes)}
                onChange={(event) =>
                  handleUpdate(index, "startMinutes", parseTimeToMinutes(event.target.value))
                }
              />
              <TextField
                label="End"
                type="time"
                value={formatMinutes(slot.endMinutes)}
                onChange={(event) =>
                  handleUpdate(index, "endMinutes", parseTimeToMinutes(event.target.value))
                }
              />
              <div className="flex items-center gap-2 justify-end">
                <IconButton onClick={() => handleRemove(index)}>
                  <DeleteIcon />
                </IconButton>
              </div>
            </div>
            {index < value.length - 1 ? <Divider className="mt-4" /> : null}
          </div>
        ))}
      </div>
    </Paper>
  );
};
