import Button from "@mui/material/Button";
import { isAxiosError } from "axios";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useParams } from "react-router-dom";
import { useCabangDetail, useUpdateCabang } from "../../api/cabang";
import CabangForm from "../../components/cabang/CabangForm";
import DashboardLayout from "../../components/global/DashboardLayout";
import { useKaryawanRoles } from "../../components/karyawan/useKaryawanRoles";
import { useDebouncedValue } from "../../hooks/useDebouncedValue";
import {
  CABANG_SERVER_FIELD_MAP,
  EMPTY_CABANG_FORM_VALUES,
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

export default function UpdateCabang() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { control, handleSubmit, reset, setError } = useForm<CabangFormValues>({
    defaultValues: EMPTY_CABANG_FORM_VALUES,
    shouldUnregister: true,
  });
  const { data: cabangDetail, isLoading: isFetching } = useCabangDetail(id);
  const updateCabangMutation = useUpdateCabang();
  const [roleSearch, setRoleSearch] = useState("");
  const debouncedRoleSearch = useDebouncedValue(roleSearch.trim());
  const { roles, isFetching: isRoleLoading } = useKaryawanRoles(debouncedRoleSearch);

  useEffect(() => {
    const branch = cabangDetail?.data;
    if (!branch) return;

    reset({
      ...EMPTY_CABANG_FORM_VALUES,
      name: branch.company_name,
      alamat: branch.address ?? "",
      telepon: branch.phone ?? "",
      // The API returns "HH:mm:ss"; the time picker works with "HH:mm"
      jamBuka: branch.open_time?.slice(0, 5) ?? "",
      jamTutup: branch.close_time?.slice(0, 5) ?? "",
      managerAccess: Boolean(branch.manager),
      username: branch.manager?.username ?? "",
      namaPengguna: branch.manager?.full_name ?? "",
      email: branch.manager?.email ?? "",
      managerPhone: branch.manager?.phone ?? "",
      managerRole: branch.manager?.role ?? "",
    });
  }, [cabangDetail, reset]);

  const branch = cabangDetail?.data;
  const isHeadOffice = branch ? !branch.company_cabang : false;
  const hasExistingManager = Boolean(branch?.manager);

  // The API stores the manager's role as text, so the option value is the role name.
  // A current role that is not in the master roles (e.g. older data) is kept as an option so it still shows
  const currentManagerRole = branch?.manager?.role;
  const roleOptions = roles.map((role) => ({ label: role.value_param, value: role.value_param }));
  if (
    currentManagerRole &&
    !debouncedRoleSearch &&
    !roleOptions.some((option) => option.value === currentManagerRole)
  ) {
    roleOptions.unshift({ label: currentManagerRole, value: currentManagerRole });
  }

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

    if (data?.message)
      setError("name", { type: "server", message: data.message });
  };

  const submit = (values: CabangFormValues) => {
    if (!id) return;

    // Hidden manager fields are unregistered (shouldUnregister), so they can be undefined here
    const text = (value: string | undefined) => (value ?? "").trim();
    // The head office has no manager account; the API rejects `manager` for it
    const sendManager = !isHeadOffice && values.managerAccess;

    updateCabangMutation.mutate(
      {
        id,
        company_name: values.name.trim(),
        address: values.alamat.trim(),
        phone: values.telepon.trim(),
        open_time: values.jamBuka,
        close_time: values.jamTutup,
        ...(sendManager && {
          manager: {
            username: text(values.username),
            full_name: text(values.namaPengguna),
            email: text(values.email),
            phone: text(values.managerPhone),
            role: text(values.managerRole),
            // Only sent when filled, so an empty field keeps the current password
            ...(values.password && { password: values.password }),
          },
        }),
      },
      {
        onSuccess: () =>
          navigate("/cabang", {
              state: {
                successMessage: "Cabang berhasil diperbarui",
                description: "Data cabang telah diperbarui",
              },
          }),
        onError: handleMutationError,
      },
    );
  };

  return (
    <DashboardLayout pageTitle="Ubah Cabang">
      <form
        onSubmit={handleSubmit(submit)}
        className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6"
      >
        <div className="flex w-full items-center justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold leading-[1.2] text-[#20242d]">
              Ubah Cabang
            </h1>
            <p className="text-sm leading-[1.4] text-[#6a7789]">
              Perbarui detail cabang untuk mengatur operasional dan akses tim.
            </p>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-3">
            <Button
              type="button"
              variant="outlined"
              onClick={() => navigate("/cabang")}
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
              disabled={updateCabangMutation.isPending || isFetching}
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
              {updateCabangMutation.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </div>

        <CabangForm
          control={control}
          options={{
            branchCode: branch?.company_code,
            isUpdate: true,
            isHeadOffice,
            hasExistingManager,
            roleOptions,
            onRoleSearch: setRoleSearch,
            isRoleLoading,
          }}
        />
      </form>
    </DashboardLayout>
  );
}
