import { useMemo } from "react";
import { Alert } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { StaffForm } from "../../components/staff/StaffForm";
import { useCreateStaffMutation, useGetStaffQuery, useUpdateStaffMutation } from "../../api/staffApi";
import type { StaffFormValues } from "../../validation/staffSchemas";

export const StaffFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const { data, isLoading, error } = useGetStaffQuery(id ?? "", {
    skip: !isEdit
  });

  const [createStaff, { isLoading: isCreating }] = useCreateStaffMutation();
  const [updateStaff, { isLoading: isUpdating }] = useUpdateStaffMutation();

  const initialValues = useMemo<StaffFormValues | undefined>(() => {
    if (!data?.staff) {
      return undefined;
    }
    return {
      name: data.staff.name,
      email: data.staff.email,
      role: data.staff.role,
      timezone: data.staff.timezone,
      password: "",
      availability: data.staff.availability.map((slot: { dayOfWeek: number; startMinutes: number; endMinutes: number; appointmentTypes: string[] }) => ({
        dayOfWeek: slot.dayOfWeek,
        startMinutes: slot.startMinutes,
        endMinutes: slot.endMinutes,
        appointmentTypes: slot.appointmentTypes ?? []
      }))
    };
  }, [data]);

  const handleSubmit = async (values: StaffFormValues) => {
    const payload = {
      name: values.name,
      email: values.email,
      role: values.role,
      timezone: values.timezone,
      availability: values.availability
    };

    if (isEdit && id) {
      const response = await updateStaff({ id, data: { ...payload, role: values.role as any } }).unwrap();
      navigate(`/staff/${response.staff.id}`, { replace: true });
      return;
    }

    const response = await createStaff({ ...payload, role: values.role as any, password: values.password || "" }).unwrap();
    navigate(`/staff/${response.staff.id}`, { replace: true });
  };

  if (isEdit && isLoading) {
    return <div>Loading...</div>;
  }

  if (isEdit && error) {
    return (
      <div>
        <Alert severity="error">Failed to load staff member.</Alert>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-center">
      <StaffForm
        title={isEdit ? "Edit staff member" : "Create staff member"}
        mode={isEdit ? "edit" : "create"}
        initialValues={initialValues}
        onSubmit={handleSubmit}
        isSubmitting={isCreating || isUpdating}
      />
    </div>
  );
};
