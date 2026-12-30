import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useCreateCabang } from "../../api/cabang";
import { toBusinessTypeOption, useBusinessTypes } from "../../api/businessType";
import CabangForm from "../../components/cabang/CabangForm";
import { toBankAccountPayload } from "../../components/cabang/bankAccountSection";
import DashboardLayout from "../../components/global/DashboardLayout";
import FormPageHeader from "../../components/global/FormPageHeader";
import { useKaryawanRoles } from "../../components/karyawan/useKaryawanRoles";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import {
  CABANG_SERVER_FIELD_MAP,
  EMPTY_CABANG_FORM_VALUES,
  parseTaxRate,
  type CabangFormValues,
} from "./types";

type ServerFieldError = {
  field: string;
  message: string;
};

type ServerErrorResponse = {
  message?: string;
  errors?: ServerFieldError[];
};

export default function CreateCabang() {
  const navigate = useNavigate();
  const { control, getValues, handleSubmit, setError, setValue } = useForm<CabangFormValues>({
    defaultValues: EMPTY_CABANG_FORM_VALUES,
    shouldUnregister: true,
  });
  const createCabangMutation = useCreateCabang();
  const [roleSearch, setRoleSearch] = useState("");
  const debouncedRoleSearch = useDebouncedValue(roleSearch.trim());
  const { roles, isFetching: isRoleLoading } = useKaryawanRoles(debouncedRoleSearch);
  // The API stores the manager's role as text, so the option value is the role name
  const roleOptions = roles.map((role) => ({ label: role.value_param, value: role.value_param }));

  const { businessTypes, suppliesBulk } = useBusinessTypes();
  const businessTypeOptions = businessTypes.map(toBusinessTypeOption);

  // The choices arrive after the form is shown; a choice already made is kept
  const defaultBusinessTypeId = businessTypes[0]?.id;
  useEffect(() => {
    if (defaultBusinessTypeId && !getValues("businessType")) setValue("businessType", defaultBusinessTypeId);
  }, [defaultBusinessTypeId, getValues, setValue]);

  const handleMutationError = (error: unknown) => {
    if (!isAxiosError(error)) return;
    const data = error.response?.data as ServerErrorResponse | undefined;

    if (data?.errors?.length) {
      data.errors.forEach(({ field, message }) => {
        const formField = CABANG_SERVER_FIELD_MAP[field];
        if (formField) setError(formField, { type: "server", message });
      });
      return;
    }

    if (data?.message) setError("name", { type: "server", message: data.message });
  };

  const submit = (values: CabangFormValues) => {
    createCabangMutation.mutate(
      {
        company_name: values.name.trim(),
        address: values.alamat.trim(),
        phone: values.telepon.trim(),
        open_time: values.jamBuka,
        close_time: values.jamTutup,
        tax_rate: parseTaxRate(values.pajak),
        business_type_id: values.businessType,
        ...toBankAccountPayload(values),
        manager: values.managerAccess
          ? {
              username: (values.username ?? "").trim(),
              full_name: (values.namaPengguna ?? "").trim(),
              email: (values.email ?? "").trim(),
              phone: (values.managerPhone ?? "").trim(),
              password: values.password,
              role: (values.managerRole ?? "").trim(),
            }
          : null,
      },
      {
        onSuccess: () =>
          navigate("/cabang", {
              state: {
                successMessage: "Cabang berhasil ditambahkan",
                description: "Cabang baru telah ditambahkan",
              },
          }),
        onError: handleMutationError,
      },
    );
  };

  return (
    <DashboardLayout pageTitle="Tambah Cabang">
      <form
        onSubmit={handleSubmit(submit)}
        className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6"
      >
        <FormPageHeader
          title="Tambah Cabang"
          description="Tambahkan cabang untuk mengatur operasional dan akses tim di lokasi baru."
          submitLabel="Simpan"
          isSubmitting={createCabangMutation.isPending}
          onCancel={() => navigate("/cabang")}
        />

        <CabangForm
          control={control}
          options={{ businessTypeOptions, suppliesBulk, roleOptions, onRoleSearch: setRoleSearch, isRoleLoading }}
        />
      </form>
    </DashboardLayout>
  );
}
