import { Divider, List, ListItem, ListItemText, Paper, Typography } from "@mui/material";
import type { CustomerNoteDTO } from "shared-types";

export type NotesTimelineProps = {
  notes: CustomerNoteDTO[];
};

export const NotesTimeline = ({ notes }: NotesTimelineProps) => {
  return (
    <Paper className="w-full p-6" elevation={3}>
      <Typography variant="h6" className="font-semibold">
        Notes
      </Typography>
      {notes.length === 0 ? (
        <Typography className="text-slate-500 mt-3">No notes yet.</Typography>
      ) : (
        <List className="mt-2">
          {notes.map((note, index) => (
            <div key={note.id}>
              <ListItem className="px-0">
                <ListItemText
                  primary={note.body}
                  secondary={`${new Date(note.createdAt).toLocaleString()}${
                    note.createdBy ? ` · ${note.createdBy}` : ""
                  }`}
                />
              </ListItem>
              {index < notes.length - 1 ? <Divider /> : null}
            </div>
          ))}
        </List>
      )}
    </Paper>
  );
};
