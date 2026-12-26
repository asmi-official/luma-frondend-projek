import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useKaryawanDetail, useUpdateKaryawan } from "../../api/karyawan";
import DashboardLayout from "../../components/global/DashboardLayout";
import FormPageHeader from "../../components/global/FormPageHeader";
import KaryawanForm from "../../components/karyawan/KaryawanForm";
import { useKaryawanRoles } from "../../components/karyawan/useKaryawanRoles";
import { getApiErrorMessage } from "../../lib/apiError";
import type { KaryawanFormValues } from "./types";

export default function KaryawanUpdate() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { control, handleSubmit, reset, getValues, setValue } = useForm<KaryawanFormValues>({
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
  const { data: employeeDetail } = useKaryawanDetail(id);
  const [roleSearch, setRoleSearch] = useState("");
  const debouncedRoleSearch = useDebouncedValue(roleSearch.trim());

  const { roles, isFetching: isRoleLoading } = useKaryawanRoles(debouncedRoleSearch);
  const roleOptions = roles.map((role) => ({ label: role.value_param, value: role.id }));
  const updateKaryawanMutation = useUpdateKaryawan();

  useEffect(() => {
    const employee = employeeDetail?.data;
    if (!employee) return;

    reset({
      namaLengkap: employee.namaLengkap,
      email: employee.email,
      nomorHp: employee.nomorHp,
      idKaryawan: employee.idKaryawan,
      cabangIds: employee.aksesCabang.map((branch) => branch.id),
      flexParamsRoleId: employee.flexParamsRoleId ?? "",
      loginAccess: employee.loginAccess,
      username: "",
      password: "",
    });
  }, [employeeDetail, reset]);

  // Data lama hanya menyimpan nama role, jadi role-nya dicocokkan ke master role berdasarkan nama
  useEffect(() => {
    const employee = employeeDetail?.data;
    if (!employee || employee.flexParamsRoleId || roles.length === 0) return;
    if (getValues("flexParamsRoleId")) return;

    const matchedRole = roles.find((role) => role.value_param === employee.role);
    if (matchedRole) setValue("flexParamsRoleId", matchedRole.id);
  }, [employeeDetail, roles, getValues, setValue]);

  const onSubmit = (values: KaryawanFormValues) => {
    if (!id) return;
    // The backend stores one of the branches as the main one: it stays the same while it is still picked
    const mainBranchId = employeeDetail?.data.cabangId;

    updateKaryawanMutation.mutate(
      {
        id,
        namaLengkap: values.namaLengkap,
        email: values.email,
        nomorHp: values.nomorHp,
        idKaryawan: values.idKaryawan,
        cabangId: mainBranchId && values.cabangIds.includes(mainBranchId) ? mainBranchId : values.cabangIds[0],
        cabangIds: values.cabangIds,
        // Backend tetap butuh nama role; nilainya disamakan dengan value_param role yang dipilih
        role:
          roles.find((role) => role.id === values.flexParamsRoleId)?.value_param ??
          employeeDetail?.data.role ??
          "",
        flexParamsRoleId: values.flexParamsRoleId,
        loginAccess: values.loginAccess,
        ...(values.username?.trim() && { username: values.username.trim() }),
        ...(values.password && { password: values.password }),
      },
      {
        onSuccess: () => {
          navigate("/karyawan", {
            state: {
              successMessage: "Karyawan berhasil diubah",
              description: "Perubahan karyawan telah disimpan",
            },
          });
        },
      },
    );
  };

  return (
    <DashboardLayout pageTitle="Ubah Karyawan">
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6"
      >
        <FormPageHeader
          title="Ubah Karyawan"
          description="Perbarui informasi dan akses karyawan."
          submitLabel="Ubah"
          isSubmitting={updateKaryawanMutation.isPending}
          isDisabled={!employeeDetail}
          onCancel={() => navigate("/karyawan")}
        />

        {updateKaryawanMutation.isError && (
          <p role="alert" className="rounded-xl border border-[#f8d7da] bg-[#fffafa] px-4 py-3 text-sm text-[#d1293d]">
            {getApiErrorMessage(updateKaryawanMutation.error, "Karyawan gagal disimpan. Silakan coba lagi.")}
          </p>
        )}

        <KaryawanForm
          control={control}
          roleOptions={roleOptions}
          onRoleSearch={setRoleSearch}
          isRoleLoading={isRoleLoading}
          isUpdate={true}
        />
      </form>
    </DashboardLayout>
  );
}
