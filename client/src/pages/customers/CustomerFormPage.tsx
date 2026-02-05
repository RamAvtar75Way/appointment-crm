import { useMemo } from "react";
import { Alert } from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { CustomerForm } from "../../components/customers/CustomerForm";
import { useCreateCustomerMutation, useGetCustomerQuery, useUpdateCustomerMutation } from "../../api/customersApi";
import type { CustomerFormValues } from "../../validation/customerSchemas";

export const CustomerFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEdit = Boolean(id);

  const { data, isLoading, error } = useGetCustomerQuery(id ?? "", {
    skip: !isEdit
  });

  const [createCustomer, { isLoading: isCreating }] = useCreateCustomerMutation();
  const [updateCustomer, { isLoading: isUpdating }] = useUpdateCustomerMutation();

  const initialValues = useMemo<CustomerFormValues | undefined>(() => {
    if (!data?.customer) {
      return undefined;
    }
    return {
      name: data.customer.name,
      email: data.customer.email ?? "",
      phone: data.customer.phone ?? "",
      company: data.customer.company ?? ""
    };
  }, [data]);

  const handleSubmit = async (values: CustomerFormValues) => {
    const payload = {
      name: values.name,
      email: values.email || undefined,
      phone: values.phone || undefined,
      company: values.company || undefined
    };

    if (isEdit && id) {
      const response = await updateCustomer({ id, data: payload }).unwrap();
      navigate(`/customers/${response.customer.id}`, { replace: true });
      return;
    }

    const response = await createCustomer(payload).unwrap();
    navigate(`/customers/${response.customer.id}`, { replace: true });
  };

  if (isEdit && isLoading) {
    return <div>Loading...</div>;
  }

  if (isEdit && error) {
    return (
      <div>
        <Alert severity="error">Failed to load customer.</Alert>
      </div>
    );
  }

  return (
    <div className="flex items-start justify-center">
      <CustomerForm
        title={isEdit ? "Edit customer" : "Create customer"}
        initialValues={initialValues}
        onSubmit={handleSubmit}
        isSubmitting={isCreating || isUpdating}
      />
    </div>
  );
};
