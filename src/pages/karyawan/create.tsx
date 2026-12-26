import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/global/DashboardLayout";
import FormPageHeader from "../../components/global/FormPageHeader";
import KaryawanForm from "../../components/karyawan/KaryawanForm";
import { useKaryawanRoles } from "../../components/karyawan/useKaryawanRoles";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useActiveBranch } from "../../hooks/useActiveBranch";
import { useCreateKaryawan } from "../../api/karyawan";
import { getApiErrorMessage } from "../../lib/apiError";
import type { KaryawanFormValues } from "./types";

export default function KaryawanCreate() {
  const navigate = useNavigate();
  const { control, handleSubmit, setValue, getValues } = useForm<KaryawanFormValues>({
    defaultValues: {
      namaLengkap: "",
      email: "",
      nomorHp: "",
      idKaryawan: "",
      cabangIds: [],
      flexParamsRoleId: "",
      loginAccess: false,
      username: "",
      password: "",
    },
  });
  const { activeBranch } = useActiveBranch();
  useEffect(() => {
    if (activeBranch && getValues("cabangIds").length === 0) setValue("cabangIds", [activeBranch.id]);
  }, [activeBranch, getValues, setValue]);

  const [roleSearch, setRoleSearch] = useState("");
  const debouncedRoleSearch = useDebouncedValue(roleSearch.trim());

  const { roles, isFetching: isRoleLoading } = useKaryawanRoles(debouncedRoleSearch);
  const roleOptions = roles.map((role) => ({ label: role.value_param, value: role.id }));
  const createKaryawanMutation = useCreateKaryawan();

  const onSubmit = (values: KaryawanFormValues) => {
    createKaryawanMutation.mutate(
      {
        namaLengkap: values.namaLengkap,
        email: values.email,
        nomorHp: values.nomorHp,
        idKaryawan: values.idKaryawan.trim() || undefined,
        // The backend stores one of them as the main branch
        cabangId: values.cabangIds[0],
        cabangIds: values.cabangIds,
        // Backend tetap butuh nama role; nilainya disamakan dengan value_param role yang dipilih
        role: roles.find((role) => role.id === values.flexParamsRoleId)?.value_param ?? "",
        flexParamsRoleId: values.flexParamsRoleId,
        loginAccess: values.loginAccess,
        ...(values.loginAccess && {
          username: values.username?.trim() || undefined,
          password: values.password || undefined,
        }),
      },
      {
        onSuccess: () => {
          navigate("/karyawan", {
            state: { successMessage: "Karyawan berhasil ditambahkan" },
          });
        },
      },
    );
  };

  return (
    <DashboardLayout pageTitle="Tambah Karyawan">
      <form onSubmit={handleSubmit(onSubmit)} className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        <FormPageHeader
          title="Tambah Karyawan"
          description="Tambahkan karyawan dan atur akses mereka ke Luma."
          submitLabel="Simpan"
          isSubmitting={createKaryawanMutation.isPending}
          onCancel={() => navigate("/karyawan")}
        />

        {createKaryawanMutation.isError && (
          <p role="alert" className="rounded-xl border border-[#f8d7da] bg-[#fffafa] px-4 py-3 text-sm text-[#d1293d]">
            {getApiErrorMessage(createKaryawanMutation.error, "Karyawan gagal disimpan. Silakan coba lagi.")}
          </p>
        )}

        <KaryawanForm control={control} roleOptions={roleOptions}
          onRoleSearch={setRoleSearch}
          isRoleLoading={isRoleLoading} />
      </form>
    </DashboardLayout>
  );
}
