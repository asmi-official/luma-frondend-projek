import Autocomplete, { createFilterOptions } from "@mui/material/Autocomplete";
import Checkbox from "@mui/material/Checkbox";
import TextField from "@mui/material/TextField";
import { useController, type Control } from "react-hook-form";
import { useCabangs } from "../../api/cabang";
import type { KaryawanFormValues } from "../../pages/karyawan/types";
import { FormField } from "../global/FormSection";
import { textFieldSx } from "../global/inputStyles";

type BranchOption = { label: string; value: string };

const SELECT_ALL: BranchOption = { label: "Pilih semua", value: "__all__" };
const filterByName = createFilterOptions<BranchOption>();

/** The branches an employee may manage: one or more, with search and "Pilih semua" */
export default function BranchSelectField({ control }: { control: Control<KaryawanFormValues> }) {
  const { field, fieldState } = useController({
    control,
    name: "cabangIds",
    rules: { validate: (value) => value.length > 0 || "Pilih minimal 1 cabang" },
  });
  const { data, isLoading } = useCabangs({ sort: "company_name", order: "asc", limit: 100 });

  const options: BranchOption[] = (data?.data ?? []).map((branch) => ({
    // Employees can also work at the head office, so it stays selectable but is labelled
    label: branch.company_cabang ? branch.company_name : `${branch.company_name} (Pusat)`,
    value: branch.id,
  }));
  const selected = options.filter((option) => field.value.includes(option.value));
  const isAllSelected = options.length > 0 && selected.length === options.length;

  const handleChange = (picked: BranchOption[]) => {
    if (picked.includes(SELECT_ALL)) field.onChange(isAllSelected ? [] : options.map((option) => option.value));
    else field.onChange(picked.map((option) => option.value));
  };

  return (
    <FormField label="Cabang" required helperText="Karyawan hanya bisa membuka data cabang yang dipilih di sini.">
      <Autocomplete
        multiple
        disableCloseOnSelect
        limitTags={3}
        options={options}
        value={selected}
        onChange={(_, picked) => handleChange(picked)}
        onBlur={field.onBlur}
        filterOptions={(all, state) => {
          const matches = filterByName(all, state);
          // Only without a search, so it is always clear that it means every branch
          return state.inputValue.trim() || all.length < 2 ? matches : [SELECT_ALL, ...matches];
        }}
        loading={isLoading}
        loadingText="Memuat..."
        noOptionsText="Cabang tidak ditemukan"
        isOptionEqualToValue={(option, value) => option.value === value.value}
        renderOption={({ key, ...props }, option, { selected: isSelected }) => {
          const isSelectAll = option.value === SELECT_ALL.value;
          return (
            <li key={key} {...props} style={isSelectAll ? { fontWeight: 600, borderBottom: "1px solid #ebedf1" } : undefined}>
              <Checkbox
                size="small"
                checked={isSelectAll ? isAllSelected : isSelected}
                indeterminate={isSelectAll && selected.length > 0 && !isAllSelected}
                sx={{ p: 0, mr: 1.25 }}
              />
              {option.label}
            </li>
          );
        }}
        slotProps={{
          listbox: { sx: { fontSize: "14px" } },
          paper: { sx: { borderRadius: "12px", mt: "4px", boxShadow: "0 10px 25px rgba(0,0,0,0.08)" } },
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            inputRef={field.ref}
            placeholder={selected.length ? "" : "Cari atau pilih cabang"}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
            sx={textFieldSx}
          />
        )}
      />
    </FormField>
  );
}
