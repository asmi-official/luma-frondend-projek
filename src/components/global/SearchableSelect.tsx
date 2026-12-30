import Autocomplete from "@mui/material/Autocomplete";
import TextField from "@mui/material/TextField";
import type { SxProps, Theme } from "@mui/material/styles";
import { useRef } from "react";

export type SearchableSelectOption = {
  value: string;
  label: string;
  /** Small text at the right of the option in the list, e.g. its stock */
  note?: string;
};

type SearchableSelectProps<TOption extends SearchableSelectOption> = {
  value: string;
  onChange: (value: string, option: TOption | null) => void;
  onBlur?: () => void;
  options: TOption[];
  placeholder?: string;
  /** Called with the typed text ("" once an option is picked or the text is cleared); the caller refetches `options` */
  onSearchChange: (text: string) => void;
  loading?: boolean;
  disabled?: boolean;
  error?: string;
  noOptionsText?: string;
  /** Used when `value` is not in `options` yet, e.g. a preselected item outside the first page of results */
  fallbackOption?: TOption | null;
  /** Heading above each option; options of one group must follow each other */
  groupBy?: (option: TOption) => string;
  sx?: SxProps<Theme>;
};

/** Dropdown that searches on the server while typing (results are not filtered again on the client). */
export default function SearchableSelect<TOption extends SearchableSelectOption>({
  value,
  onChange,
  onBlur,
  options,
  placeholder,
  onSearchChange,
  loading = false,
  disabled = false,
  error,
  noOptionsText = "Tidak ada data ditemukan",
  fallbackOption = null,
  groupBy,
  sx,
}: SearchableSelectProps<TOption>) {
  // Remembers the picked option, so it stays visible after a search replaces `options`
  const lastSelectedRef = useRef<TOption | null>(null);

  const matched = options.find((option) => option.value === value);
  if (matched) lastSelectedRef.current = matched;
  const selected =
    matched ??
    (lastSelectedRef.current?.value === value ? lastSelectedRef.current : null) ??
    (fallbackOption?.value === value ? fallbackOption : null);

  // MUI expects the value among the options; a preselected item outside the loaded results is added back
  const optionsWithSelected =
    selected && !matched ? [selected, ...options.filter((option) => option.value !== selected.value)] : options;

  return (
    <Autocomplete
      options={optionsWithSelected}
      value={value ? selected : null}
      onChange={(_, option) => {
        lastSelectedRef.current = option;
        onChange(option?.value ?? "", option);
      }}
      onInputChange={(_, text, reason) => onSearchChange(reason === "input" ? text : "")}
      onBlur={onBlur}
      getOptionLabel={(option) => option.label}
      isOptionEqualToValue={(option, current) => option.value === current.value}
      filterOptions={(loadedOptions) => loadedOptions}
      groupBy={groupBy}
      renderOption={({ key, ...props }, option) => (
        <li key={option.value || key} {...props}>
          <span className="min-w-0 flex-1 break-words">{option.label}</span>
          {option.note && <span className="ml-3 shrink-0 text-xs text-[#6a7789]">{option.note}</span>}
        </li>
      )}
      loading={loading}
      loadingText="Mencari..."
      noOptionsText={noOptionsText}
      disabled={disabled}
      fullWidth
      slotProps={{
        listbox: { sx: { fontSize: "14px" } },
        paper: { sx: { borderRadius: "12px", mt: "4px", boxShadow: "0 10px 25px rgba(0,0,0,0.08)" } },
      }}
      renderInput={(params) => (
        <TextField {...params} placeholder={placeholder} error={!!error} helperText={error} sx={sx} />
      )}
    />
  );
}
