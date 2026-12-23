import Autocomplete from "@mui/material/Autocomplete";
import Checkbox from "@mui/material/Checkbox";
import TextField from "@mui/material/TextField";
import { useController, type Control } from "react-hook-form";
import { useCabangs } from "../../api/cabang";
import type { KaryawanFormValues } from "../../pages/karyawan/types";
import { FormField } from "../global/FormSection";
import { textFieldSx } from "../global/inputStyles";

type BranchAccessFieldProps = {
  control: Control<KaryawanFormValues>;
  /** Where the employee works: always included, so it is not offered here */
  homeBranchId: string;
};

/** Other branches this employee may manage, next to the one they work at */
export default function BranchAccessField({ control, homeBranchId }: BranchAccessFieldProps) {
  const { field } = useController({ control, name: "cabangIds" });
  const { data, isLoading } = useCabangs({ sort: "company_name", order: "asc", limit: 100 });

  const options = (data?.data ?? [])
    .filter((branch) => branch.id !== homeBranchId)
    .map((branch) => ({
      label: branch.company_cabang ? branch.company_name : `${branch.company_name} (Pusat)`,
      value: branch.id,
    }));
  const selected = options.filter((option) => field.value.includes(option.value));
  const isAllSelected = options.length > 0 && selected.length === options.length;

  return (
    <FormField
      label={
        <span className="flex w-full items-center justify-between gap-3">
          Cabang lain yang boleh dikelola
          {options.length > 1 && (
            <button
              type="button"
              onClick={() => field.onChange(isAllSelected ? [] : options.map((option) => option.value))}
              className="shrink-0 text-xs font-semibold text-[#4e5bd6]"
            >
              {isAllSelected ? "Kosongkan" : "Pilih semua"}
            </button>
          )}
        </span>
      }
      helperText="Kosongkan kalau karyawan hanya boleh membuka cabang tempat kerjanya."
    >
      <Autocomplete
        multiple
        disableCloseOnSelect
        options={options}
        value={selected}
        onChange={(_, picked) => field.onChange(picked.map((option) => option.value))}
        onBlur={field.onBlur}
        loading={isLoading}
        loadingText="Memuat..."
        noOptionsText="Tidak ada cabang lain"
        isOptionEqualToValue={(option, value) => option.value === value.value}
        renderOption={({ key, ...props }, option, { selected: isSelected }) => (
          <li key={key} {...props}>
            <Checkbox size="small" checked={isSelected} sx={{ p: 0, mr: 1.25 }} />
            {option.label}
          </li>
        )}
        slotProps={{
          listbox: { sx: { fontSize: "14px" } },
          paper: { sx: { borderRadius: "12px", mt: "4px", boxShadow: "0 10px 25px rgba(0,0,0,0.08)" } },
        }}
        renderInput={(params) => (
          <TextField {...params} placeholder={selected.length ? "" : "Pilih cabang"} sx={textFieldSx} />
        )}
      />
    </FormField>
  );
}
