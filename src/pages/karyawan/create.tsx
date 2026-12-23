import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/global/DashboardLayout";
import FormPageHeader from "../../components/global/FormPageHeader";
import KaryawanForm from "../../components/karyawan/KaryawanForm";
import { useKaryawanRoles } from "../../components/karyawan/useKaryawanRoles";
import { useCabangs } from "../../api/cabang";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useOnlyBranch } from "../../hooks/useOnlyBranch";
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
      cabangId: "",
      cabangIds: [],
      flexParamsRoleId: "",
      loginAccess: false,
      username: "",
      password: "",
    },
  });
  const onlyBranch = useOnlyBranch();
  useEffect(() => {
    if (onlyBranch && !getValues("cabangId")) setValue("cabangId", onlyBranch.id);
  }, [onlyBranch, getValues, setValue]);

  const [branchSearch, setBranchSearch] = useState("");
  const [roleSearch, setRoleSearch] = useState("");
  const debouncedBranchSearch = useDebouncedValue(branchSearch.trim());
  const debouncedRoleSearch = useDebouncedValue(roleSearch.trim());

  const { data: cabangsData, isFetching: isBranchLoading } = useCabangs({
    search: debouncedBranchSearch || undefined,
    sort: "company_name",
    order: "asc",
    limit: 100,
  });
  const { roles, isFetching: isRoleLoading } = useKaryawanRoles(debouncedRoleSearch);
  const roleOptions = roles.map((role) => ({ label: role.value_param, value: role.id }));
  const createKaryawanMutation = useCreateKaryawan();
  const branchOptions = (cabangsData?.data ?? []).map((cabang) => ({
    // Karyawan can also work at the head office, so it stays selectable but is labelled
    label: cabang.company_cabang ? cabang.company_name : `${cabang.company_name} (Pusat)`,
    value: cabang.id,
  }));

  const onSubmit = (values: KaryawanFormValues) => {
    createKaryawanMutation.mutate(
      {
        namaLengkap: values.namaLengkap,
        email: values.email,
        nomorHp: values.nomorHp,
        idKaryawan: values.idKaryawan.trim() || undefined,
        cabangId: values.cabangId,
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

        <KaryawanForm control={control} branchOptions={branchOptions} roleOptions={roleOptions}
          onBranchSearch={setBranchSearch}
          onRoleSearch={setRoleSearch}
          isBranchLoading={isBranchLoading}
          isRoleLoading={isRoleLoading} />
      </form>
    </DashboardLayout>
  );
}
