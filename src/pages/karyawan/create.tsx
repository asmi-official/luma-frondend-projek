import Button from "@mui/material/Button";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../../components/global/DashboardLayout";
import KaryawanForm from "../../components/karyawan/KaryawanForm";
import { useKaryawanRoles } from "../../components/karyawan/useKaryawanRoles";
import { useCabangs } from "../../api/cabang";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import { useCreateKaryawan } from "../../api/karyawan";
import type { KaryawanFormValues } from "./types";

export default function KaryawanCreate() {
  const navigate = useNavigate();
  const { control, handleSubmit } = useForm<KaryawanFormValues>({
    defaultValues: {
      namaLengkap: "",
      email: "",
      nomorHp: "",
      idKaryawan: "",
      cabangId: "",
      flexParamsRoleId: "",
      loginAccess: false,
      username: "",
      password: "",
    },
  });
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
        <div className="flex w-full items-center justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold leading-[1.2] text-[#20242d]">
              Tambah Karyawan
            </h1>
            <p className="text-sm leading-[1.4] text-[#6a7789]">
              Tambahkan karyawan dan atur akses mereka ke Luma.
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-3">
            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate("/karyawan")}
              sx={{
                height: "40px",
                textTransform: "none",
                borderRadius: "8px",
                borderColor: "#4e5bd6",
                color: "#4e5bd6",
                fontWeight: 600,
                "&:hover": { borderColor: "#4e5bd6", backgroundColor: "#f7f8fc" },
              }}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={createKaryawanMutation.isPending}
              sx={{
                height: "40px",
                bgcolor: "#4e5bd6",
                color: "#fdfeff",
                textTransform: "none",
                borderRadius: "8px",
                fontWeight: 600,
                boxShadow: "none",
                "&:hover": { bgcolor: "#3f4bc0", boxShadow: "none" },
              }}
            >
              {createKaryawanMutation.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </div>

        <KaryawanForm control={control} branchOptions={branchOptions} roleOptions={roleOptions}
          onBranchSearch={setBranchSearch}
          onRoleSearch={setRoleSearch}
          isBranchLoading={isBranchLoading}
          isRoleLoading={isRoleLoading} />
      </form>
    </DashboardLayout>
  );
}
