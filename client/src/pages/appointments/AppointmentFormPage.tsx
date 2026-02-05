import { useMemo } from "react";
import { Alert } from "@mui/material";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { AppointmentForm } from "../../components/appointments/AppointmentForm";
import {
  useCreateAppointmentMutation,
  useGetAppointmentQuery,
  useUpdateAppointmentMutation
} from "../../api/appointmentsApi";
import type { AppointmentFormValues } from "../../validation/appointmentSchemas";
import type { AppointmentDTO } from "shared-types";

export const AppointmentFormPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const { data, isLoading, error } = useGetAppointmentQuery(id ?? "", { skip: !isEdit });

  const [createAppointment, { isLoading: isCreating }] = useCreateAppointmentMutation();
  const [updateAppointment, { isLoading: isUpdating }] = useUpdateAppointmentMutation();

  const appointment = useMemo<AppointmentDTO | undefined>(() => data?.appointment, [data]);

  const prefillValues = useMemo<AppointmentFormValues | undefined>(() => {
    if (isEdit) {
      return undefined;
    }
    const startParam = searchParams.get("start");
    const endParam = searchParams.get("end");
    const staffId = searchParams.get("staffId") ?? "";
    const customerId = searchParams.get("customerId") ?? "";

    if (!startParam || !endParam) {
      return undefined;
    }

    const startDate = new Date(startParam);
    const endDate = new Date(endParam);
    const toLocalInput = (value: Date): string => {
      const year = value.getFullYear();
      const month = String(value.getMonth() + 1).padStart(2, "0");
      const day = String(value.getDate()).padStart(2, "0");
      const hours = String(value.getHours()).padStart(2, "0");
      const minutes = String(value.getMinutes()).padStart(2, "0");
      return `${year}-${month}-${day}T${hours}:${minutes}`;
    };

    return {
      customerId,
      staffId,
      appointmentTypeId: "",
      startAt: toLocalInput(startDate),
      endAt: toLocalInput(endDate),
      location: "",
      revenueAmount: 0,
      notes: ""
    };
  }, [isEdit, searchParams]);

  const initialValues = useMemo<AppointmentFormValues | undefined>(() => {
    if (!appointment) {
      return prefillValues;
    }

    return {
      customerId: appointment.customerId,
      staffId: appointment.staffId,
      appointmentTypeId: appointment.appointmentTypeId,
      startAt: appointment.startAt.slice(0, 16),
      endAt: appointment.endAt.slice(0, 16),
      location: appointment.location ?? "",
      revenueAmount: appointment.revenueAmount,
      notes: appointment.notes ?? ""
    };
  }, [appointment, prefillValues]);

  const handleSubmit = async (values: AppointmentFormValues) => {
    const payload = {
      customerId: values.customerId,
      staffId: values.staffId,
      appointmentTypeId: values.appointmentTypeId,
      startAt: new Date(values.startAt).toISOString(),
      endAt: new Date(values.endAt).toISOString(),
      location: values.location || null,
      notes: values.notes || null,
      revenueAmount: values.revenueAmount
    };

    if (isEdit && id) {
      await updateAppointment({ id, data: payload }).unwrap();
      navigate("/appointments", { replace: true });
      return;
    }

    await createAppointment(payload).unwrap();
    navigate("/appointments", { replace: true });
  };

  if (isEdit && isLoading) {
    return <div>Loading...</div>;
  }

  if (isEdit && error) {
    return (
      <div>
        <Alert severity="error">Failed to load appointment.</Alert>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-center">
      <AppointmentForm
        title={isEdit ? "Edit appointment" : "Create appointment"}
        initialValues={initialValues}
        onSubmit={handleSubmit}
        isSubmitting={isCreating || isUpdating}
      />
    </div>
  );
};
