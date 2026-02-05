import {
  Button,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import { Link } from "react-router-dom";
import { useDeleteTemplateMutation, useListTemplatesQuery } from "../../api/remindersApi";

export const ReminderTemplatesPage = () => {
  const { data } = useListTemplatesQuery();
  const [deleteTemplate] = useDeleteTemplateMutation();

  const handleDelete = async (id: string) => {
    await deleteTemplate(id).unwrap();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Typography variant="h4" className="font-semibold">
            Reminder templates
          </Typography>
          <Typography className="text-slate-600">Edit reminder emails for upcoming appointments.</Typography>
        </div>
        <Button variant="contained" component={Link} to="/reminders/templates/new">
          Create template
        </Button>
      </div>

      <Paper className="overflow-hidden">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell>Type</TableCell>
              <TableCell>Subject</TableCell>
              <TableCell>Active</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data?.templates.map((template) => (
              <TableRow key={template.id}>
                <TableCell>{template.name}</TableCell>
                <TableCell>{template.channel}</TableCell>
                <TableCell>{template.subject}</TableCell>
                <TableCell>{template.isActive ? "Yes" : "No"}</TableCell>
                <TableCell align="right">
                  <IconButton component={Link} to={`/reminders/templates/${template.id}/edit`}>
                    <EditIcon />
                  </IconButton>
                  <IconButton onClick={() => handleDelete(template.id)}>
                    <DeleteIcon />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
            {data && data.templates.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5}>
                  <Typography className="text-slate-500">No templates yet.</Typography>
                </TableCell>
              </TableRow>
            ) : null}
          </TableBody>
        </Table>
      </Paper>
    </div>
  );
};
