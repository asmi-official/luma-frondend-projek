import Button from "@mui/material/Button";
import { isAxiosError } from "axios";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { useCreateCabang } from "../../api/cabang";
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

export default function CreateCabang() {
  const navigate = useNavigate();
  const { control, handleSubmit, setError } = useForm<CabangFormValues>({
    defaultValues: EMPTY_CABANG_FORM_VALUES,
    shouldUnregister: true,
  });
  const createCabangMutation = useCreateCabang();
  const [roleSearch, setRoleSearch] = useState("");
  const debouncedRoleSearch = useDebouncedValue(roleSearch.trim());
  const { roles, isFetching: isRoleLoading } = useKaryawanRoles(debouncedRoleSearch);
  // The API stores the manager's role as text, so the option value is the role name
  const roleOptions = roles.map((role) => ({ label: role.value_param, value: role.value_param }));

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
        <div className="flex w-full items-center justify-between">
          <div className="flex flex-col gap-1">
            <h1 className="text-2xl font-semibold leading-[1.2] text-[#20242d]">
              Tambah Cabang
            </h1>
            <p className="text-sm leading-[1.4] text-[#6a7789]">
              Tambahkan cabang untuk mengatur operasional dan akses tim di lokasi baru.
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
              disabled={createCabangMutation.isPending}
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
              {createCabangMutation.isPending ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </div>

        <CabangForm
          control={control}
          options={{ roleOptions, onRoleSearch: setRoleSearch, isRoleLoading }}
        />
      </form>
    </DashboardLayout>
  );
}
