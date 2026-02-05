import { useMemo } from "react";
import { Alert } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { ReminderTemplateForm } from "../../components/reminders/ReminderTemplateForm";
import {
  useCreateTemplateMutation,
  useGetTemplateQuery,
  useUpdateTemplateMutation
} from "../../api/remindersApi";
import type { ReminderTemplateFormValues } from "../../validation/reminderSchemas";

export const ReminderTemplateFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const { data, isLoading, error } = useGetTemplateQuery(id ?? "", { skip: !isEdit });

  const [createTemplate, { isLoading: isCreating }] = useCreateTemplateMutation();
  const [updateTemplate, { isLoading: isUpdating }] = useUpdateTemplateMutation();

  const initialValues = useMemo<ReminderTemplateFormValues | undefined>(() => {
    if (!data?.template) {
      return undefined;
    }
    return {
      name: data.template.name,
      channel: data.template.channel,
      subject: data.template.subject ?? "",
      body: data.template.body,
      isActive: data.template.isActive
    };
  }, [data]);

  const handleSubmit = async (values: ReminderTemplateFormValues) => {
    const payload = {
      name: values.name,
      channel: values.channel,
      subject: values.subject,
      body: values.body,
      isActive: values.isActive
    };

    if (isEdit && id) {
      await updateTemplate({ id, data: payload }).unwrap();
      navigate("/reminders/templates", { replace: true });
      return;
    }

    await createTemplate(payload).unwrap();
    navigate("/reminders/templates", { replace: true });
  };

  if (isEdit && isLoading) {
    return <div>Loading...</div>;
  }

  if (isEdit && error) {
    return (
      <div>
        <Alert severity="error">Failed to load template.</Alert>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-center">
      <ReminderTemplateForm
        title={isEdit ? "Edit reminder template" : "Create reminder template"}
        initialValues={initialValues}
        onSubmit={handleSubmit}
        isSubmitting={isCreating || isUpdating}
      />
    </div>
  );
};
