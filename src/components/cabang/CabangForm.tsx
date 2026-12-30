import { Controller, type Control } from "react-hook-form";
import DateTimeInput from "../global/DateTimeInput";
import CustomForm, { type CustomFormOption, type CustomFormSection } from "../global/CustomForm";
import { bankAccountSection } from "./bankAccountSection";
import { parseTaxRate, TAX_RATE_ERROR, type CabangFormValues } from "../../pages/cabang/types";

type CabangFormProps = {
  control: Control<CabangFormValues>;
  options?: {
    /** Code shown in the read-only "Kode Cabang" field; empty on create, where the system generates it */
    branchCode?: string;
    isUpdate?: boolean;
    /** The head office is managed by the owner, so it has no branch manager account */
    isHeadOffice?: boolean;
    /** Update only: the branch already has a manager account, so the password becomes optional */
    hasExistingManager?: boolean;
    /** Layanan & Penjualan, Supply Chain, or Keduanya (master data from flex params) */
    businessTypeOptions?: CustomFormOption[];
    /** Tells which business types take bulk orders and so need a bank account */
    suppliesBulk?: (businessTypeId: string) => boolean;
    /** Manager role choices (master roles from flex-params), searched on the server */
    roleOptions?: { label: string; value: string }[];
    onRoleSearch?: (text: string) => void;
    isRoleLoading?: boolean;
  };
};

function TimeField({
  control,
  name,
  label,
}: {
  control: Control<CabangFormValues>;
  name: "jamBuka" | "jamTutup";
  label: string;
}) {
  return (
    <Controller
      control={control}
      name={name}
      rules={{ required: `${label} wajib diisi` }}
      render={({ field, fieldState }) => (
        <div className="flex w-full flex-col gap-1.5">
          <label className="flex items-center gap-[3px] text-[13px] font-medium text-[#20242d]">
            {label} <span className="text-[13px] font-semibold text-[#a72131]">*</span>
          </label>
          <DateTimeInput
            type="time"
            size="medium"
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            placeholder={`Pilih ${label.toLowerCase()}`}
            hasError={!!fieldState.error}
          />
          {fieldState.error && <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>}
        </div>
      )}
    />
  );
}

function createSections(
  control: Control<CabangFormValues>,
  options?: CabangFormProps["options"],
): CustomFormSection<CabangFormValues>[] {
  const branchCode = options?.branchCode ?? "";
  const isUpdate = options?.isUpdate ?? false;
  const isHeadOffice = options?.isHeadOffice ?? false;
  const hasExistingManager = options?.hasExistingManager ?? false;

  const sections: CustomFormSection<CabangFormValues>[] = [
    {
      id: "information",
      title: "Informasi Cabang",
      columns: 2,
      fields: [
        {
          id: "name",
          kind: "text",
          name: "name",
          label: "Nama Cabang",
          required: true,
          placeholder: "Masukkan nama cabang",
          rules: { required: "Nama cabang wajib diisi" },
        },
        {
          id: "code",
          kind: "static",
          label: "Kode Cabang",
          value: branchCode,
          placeholder: "Kode cabang dibuat otomatis oleh sistem",
          disabled: true,
        },
        {
          id: "address",
          kind: "text",
          name: "alamat",
          label: "Alamat",
          required: true,
          placeholder: "Masukkan alamat cabang",
          rules: { required: "Alamat wajib diisi" },
        },
        {
          id: "phone",
          kind: "text",
          name: "telepon",
          label: "Nomor Telepon / WhatsApp",
          required: true,
          placeholder: "08xxxxxxxxxx",
          rules: { required: "Nomor telepon wajib diisi" },
        },
        {
          id: "opening-time",
          kind: "render",
          render: () => <TimeField control={control} name="jamBuka" label="Jam Operasional (Buka)" />,
        },
        {
          id: "closing-time",
          kind: "render",
          render: () => <TimeField control={control} name="jamTutup" label="Jam Operasional (Tutup)" />,
        },
        {
          id: "business-type",
          kind: "select",
          name: "businessType",
          label: "Jenis Usaha",
          required: true,
          placeholder: "Pilih jenis usaha",
          options: options?.businessTypeOptions ?? [],
          rules: { required: "Jenis usaha wajib dipilih" },
        },
        {
          id: "tax-rate",
          kind: "text",
          name: "pajak",
          label: "Pajak Penjualan (%)",
          placeholder: "0",
          helperText: "Ditambahkan ke setiap transaksi cabang ini. Kosongkan kalau tidak memungut pajak.",
          rules: { validate: (value) => !Number.isNaN(parseTaxRate(String(value ?? ""))) || TAX_RATE_ERROR },
        },
      ],
    },
  ];

  if (options?.suppliesBulk) sections.push(bankAccountSection(options.suppliesBulk));

  if (isHeadOffice) {
    sections.push({
      id: "access",
      title: "Akses Cabang",
      description: "Pusat dikelola langsung oleh Owner, jadi tidak memiliki akun pengelola cabang.",
      columns: 1,
      divider: true,
      fields: [],
    });
  } else {
    const isManagerVisible = (values: CabangFormValues) => values.managerAccess;

    sections.push({
      id: "access",
      title: "Akses Cabang",
      description: "Atur yang bertanggung jawab mengelola cabang ini.",
      columns: 2,
      divider: true,
      fields: [
        {
          id: "manager-access",
          kind: "switch",
          name: "managerAccess",
          switchLabel: "Aktifkan akun pengelola",
          fullWidth: true,
          // An existing manager account can be edited but not removed from this form
          disabled: hasExistingManager,
          helperText: hasExistingManager ? "Cabang ini sudah memiliki akun pengelola." : undefined,
        },
        {
          id: "username",
          kind: "text",
          name: "username",
          label: "Username",
          required: true,
          placeholder: "Masukkan username",
          visible: isManagerVisible,
          rules: { required: "Username wajib diisi" },
        },
        {
          id: "user-name",
          kind: "text",
          name: "namaPengguna",
          label: "Nama Pengguna",
          required: true,
          placeholder: "Masukkan nama pengguna",
          visible: isManagerVisible,
          rules: { required: "Nama pengguna wajib diisi" },
        },
        {
          id: "email",
          kind: "email",
          name: "email",
          label: "Email",
          required: true,
          placeholder: "nama@email.com",
          visible: isManagerVisible,
          rules: { required: "Email wajib diisi", pattern: { value: /^\S+@\S+\.\S+$/, message: "Format email tidak valid" } },
        },
        {
          id: "manager-phone",
          kind: "text",
          name: "managerPhone",
          label: "Nomor HP Pengelola",
          required: true,
          placeholder: "08xxxxxxxxxx",
          visible: isManagerVisible,
          rules: {
            required: "Nomor HP pengelola wajib diisi",
            pattern: { value: /^[0-9]{10,15}$/, message: "Nomor HP harus 10-15 digit angka" },
          },
        },
        {
          id: "password",
          kind: "password",
          name: "password",
          label: "Password",
          required: !hasExistingManager,
          placeholder: hasExistingManager ? "Kosongkan jika tidak diubah" : "Masukkan password",
          visible: isManagerVisible,
          helperText: hasExistingManager ? "Kosongkan untuk mempertahankan password saat ini." : undefined,
          rules: hasExistingManager ? undefined : { required: "Password wajib diisi" },
        },
        {
          id: "role",
          kind: "select",
          name: "managerRole",
          label: "Role",
          required: true,
          placeholder: "Cari atau pilih role pengelola",
          options: options?.roleOptions ?? [],
          searchable: true,
          noOptionsText: "Role tidak ditemukan",
          onSearchChange: options?.onRoleSearch,
          loading: options?.isRoleLoading,
          visible: isManagerVisible,
          rules: { required: "Role wajib diisi" },
        },
        {
          id: "branch",
          kind: "static",
          label: "Cabang",
          value: (values) => values.name,
          placeholder: "Mengikuti nama cabang",
          disabled: true,
          helperText: isUpdate ? "Otomatis mengikuti cabang ini." : "Otomatis mengikuti cabang yang sedang dibuat.",
          visible: isManagerVisible,
          fullWidth: true,
        },
      ],
    });
  }

  return sections;
}

export default function CabangForm({ control, options }: CabangFormProps) {
  return <CustomForm control={control} sections={createSections(control, options)} />;
}
