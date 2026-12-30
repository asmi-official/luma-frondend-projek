import Autocomplete from "@mui/material/Autocomplete";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Switch from "@mui/material/Switch";
import TextField from "@mui/material/TextField";
import { Eye, EyeOff } from "lucide-react";
import { useRef, useState, type ElementType, type ReactNode } from "react";
import { Controller, useWatch, type Control, type FieldValues, type Path, type RegisterOptions } from "react-hook-form";
import { FormField, FormSection } from "./FormSection";
import { textFieldSx, uppercaseInputSx } from "./inputStyles";

export type CustomFormOption = {
  label: string;
  value: string;
  /** select only (not searchable): short explanation under the label in the list */
  description?: string;
};

type BaseField<TValues extends FieldValues> = {
  id: string;
  label?: string;
  required?: boolean;
  helperText?: ReactNode;
  fullWidth?: boolean;
  visible?: (values: TValues) => boolean;
};

type InputField<TValues extends FieldValues> = BaseField<TValues> & {
  kind: "text" | "email" | "password" | "select";
  name: Path<TValues>;
  placeholder?: string;
  /** text only: shown in capitals; the API stores them that way */
  uppercase?: boolean;
  disabled?: boolean | ((values: TValues) => boolean);
  rules?: RegisterOptions<TValues, Path<TValues>>;
  options?: CustomFormOption[];
  selectIcon?: ElementType;
  /** select only: lets the user type to filter the options, for long lists */
  searchable?: boolean;
  /** select + searchable: shown when no option matches the typed text */
  noOptionsText?: string;
  /**
   * select + searchable: searches on the server instead of filtering the loaded options.
   * Called with the typed text (and "" once an option is picked or the text is cleared);
   * the caller refetches and passes the results back as `options`.
   */
  onSearchChange?: (text: string) => void;
  /** select + searchable: shows a loading state while the server search runs */
  loading?: boolean;
};

type SwitchField<TValues extends FieldValues> = BaseField<TValues> & {
  kind: "switch";
  name: Path<TValues>;
  switchLabel: string;
  disabled?: boolean;
};

type StaticField<TValues extends FieldValues> = BaseField<TValues> & {
  kind: "static";
  value: string | ((values: TValues) => string);
  placeholder?: string;
  disabled?: boolean;
};

type RenderField<TValues extends FieldValues> = BaseField<TValues> & {
  kind: "render";
  render: (values: TValues) => ReactNode;
};

export type CustomFormField<TValues extends FieldValues> =
  | InputField<TValues>
  | SwitchField<TValues>
  | StaticField<TValues>
  | RenderField<TValues>;

export type CustomFormSection<TValues extends FieldValues> = {
  id: string;
  title: string;
  description?: string;
  columns?: 1 | 2;
  divider?: boolean;
  visible?: (values: TValues) => boolean;
  fields: Array<CustomFormField<TValues>>;
};

type CustomFormProps<TValues extends FieldValues> = {
  control: Control<TValues>;
  sections: Array<CustomFormSection<TValues>>;
  className?: string;
};

const inputSx = textFieldSx;

function FieldControl<TValues extends FieldValues>({
  field,
  control,
  values,
}: {
  field: CustomFormField<TValues>;
  control: Control<TValues>;
  values: TValues;
}) {
  const [showPassword, setShowPassword] = useState(false);
  // Remembers the picked option, so it stays visible after a server search replaces `options`
  const lastSelectedOptionRef = useRef<CustomFormOption | null>(null);
  const fullWidthClass = field.fullWidth ? "md:col-span-2" : "";

  if (field.visible && !field.visible(values)) return null;

  if (field.kind === "render") {
    return <div className={fullWidthClass}>{field.render(values)}</div>;
  }

  if (field.kind === "switch") {
    return (
      <div className={`flex flex-col gap-1 ${fullWidthClass}`}>
        <div className="flex items-center gap-2">
          <Controller
            control={control}
            name={field.name}
            render={({ field: controllerField }) => (
              <Switch
                checked={Boolean(controllerField.value)}
                disabled={field.disabled}
                onChange={(event) => controllerField.onChange(event.target.checked)}
              />
            )}
          />
          <span className="text-[13.5px] font-medium text-[#20242d]">{field.switchLabel}</span>
        </div>
        {field.helperText && <p className="text-xs leading-[1.4] text-[#8f99a7]">{field.helperText}</p>}
      </div>
    );
  }

  if (field.kind === "static") {
    const value = typeof field.value === "function" ? field.value(values) : field.value;
    return (
      <FormField label={field.label ?? ""} required={field.required} helperText={field.helperText} className={fullWidthClass}>
        <TextField
          fullWidth
          disabled={field.disabled}
          value={value}
          placeholder={field.placeholder}
          slotProps={{ input: { readOnly: !field.disabled } }}
          sx={{
            ...inputSx,
            "& .MuiOutlinedInput-root.Mui-disabled": { backgroundColor: "#f6f7f8" },
            "& .MuiOutlinedInput-input.Mui-disabled": { WebkitTextFillColor: "#8f99a7" },
          }}
        />
      </FormField>
    );
  }

  const disabled = typeof field.disabled === "function" ? field.disabled(values) : field.disabled;

  if (field.kind === "select" && field.searchable) {
    const options = field.options ?? [];
    const searchOnServer = Boolean(field.onSearchChange);
    return (
      <Controller
        control={control}
        name={field.name}
        rules={field.rules}
        render={({ field: controllerField, fieldState }) => (
          <FormField label={field.label ?? ""} required={field.required} helperText={field.helperText} className={fullWidthClass}>
            <Autocomplete
              options={options}
              value={(() => {
                const matched = options.find((option) => option.value === controllerField.value);
                if (matched) lastSelectedOptionRef.current = matched;
                const lastSelected = lastSelectedOptionRef.current;
                return matched ?? (lastSelected?.value === controllerField.value ? lastSelected : null);
              })()}
              onChange={(_, option) => {
                lastSelectedOptionRef.current = option;
                controllerField.onChange(option?.value ?? "");
              }}
              onInputChange={(_, text, reason) => {
                if (!field.onSearchChange) return;
                // "reset" fires when the input is filled with the picked option's label; that is not a search
                field.onSearchChange(reason === "input" ? text : "");
              }}
              // Server results are already filtered; filtering them again here would hide valid matches
              filterOptions={searchOnServer ? (loadedOptions) => loadedOptions : undefined}
              loading={field.loading}
              loadingText="Mencari..."
              onBlur={controllerField.onBlur}
              getOptionLabel={(option) => option.label}
              isOptionEqualToValue={(option, selected) => option.value === selected.value}
              disabled={disabled}
              fullWidth
              noOptionsText={field.noOptionsText ?? "Tidak ada data ditemukan"}
              slotProps={{
                listbox: { sx: { fontSize: "14px" } },
                paper: { sx: { borderRadius: "12px", mt: "4px", boxShadow: "0 10px 25px rgba(0,0,0,0.08)" } },
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  inputRef={controllerField.ref}
                  placeholder={field.placeholder}
                  error={!!fieldState.error}
                  helperText={fieldState.error?.message}
                  sx={{
                    ...inputSx,
                    "& .MuiAutocomplete-endAdornment .MuiSvgIcon-root": { color: "#8f99a7" },
                  }}
                />
              )}
            />
          </FormField>
        )}
      />
    );
  }

  return (
    <Controller
      control={control}
      name={field.name}
      rules={field.rules}
      render={({ field: controllerField, fieldState }) => (
        <FormField label={field.label ?? ""} required={field.required} helperText={field.helperText} className={fullWidthClass}>
          <TextField
            {...controllerField}
            select={field.kind === "select"}
            fullWidth
            disabled={disabled}
            type={field.kind === "password" ? (showPassword ? "text" : "password") : field.kind === "email" ? "email" : "text"}
            placeholder={field.placeholder}
            error={!!fieldState.error}
            helperText={fieldState.error?.message}
            sx={{
              ...inputSx,
              ...(field.uppercase ? uppercaseInputSx : {}),
              ...(field.kind === "select" ? { "& .MuiSelect-icon": { color: "#8f99a7" } } : {}),
            }}
            slotProps={{
              select: field.kind === "select" ? {
                displayEmpty: true,
                IconComponent: field.selectIcon,
                renderValue: (selected: unknown) => {
                  if (!selected) return <span className="text-[#8f99a7]">{field.placeholder}</span>;
                  // Show the option's label rather than its raw value (e.g. a branch name instead of its id)
                  return field.options?.find((option) => option.value === selected)?.label ?? String(selected);
                },
              } : undefined,
              input: field.kind === "password" ? {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"} edge="end" onClick={() => setShowPassword((visible) => !visible)} size="small" sx={{ color: "#8f99a7" }}>
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </IconButton>
                  </InputAdornment>
                ),
              } : undefined,
            }}
          >
            {field.kind === "select" && field.options?.map((option) => (
              <MenuItem key={option.value} value={option.value} sx={{ fontSize: "14px", whiteSpace: "normal" }}>
                <span className="flex flex-col">
                  {option.label}
                  {option.description && <span className="text-xs leading-[1.4] text-[#8f99a7]">{option.description}</span>}
                </span>
              </MenuItem>
            ))}
          </TextField>
        </FormField>
      )}
    />
  );
}

export default function CustomForm<TValues extends FieldValues>({ control, sections, className = "" }: CustomFormProps<TValues>) {
  const values = useWatch({ control }) as TValues;

  return (
    <FormSection className={className} contentClassName="flex flex-col gap-5">
      {sections.filter(({ visible }) => !visible || visible(values)).map((section) => (
        <div key={section.id} className={section.divider ? "mt-1 border-t border-[#edf0f3] pt-5" : ""}>
          <h2 className="text-[15px] font-semibold text-[#20242d]">{section.title}</h2>
          {section.description && <p className="mt-1 text-xs leading-[1.4] text-[#8f99a7]">{section.description}</p>}
          {section.fields.length > 0 && (
            <div className={`mt-4 grid grid-cols-1 gap-x-3.5 gap-y-4 ${section.columns === 1 ? "" : "md:grid-cols-2"}`}>
              {section.fields.map((field) => <FieldControl key={field.id} field={field} control={control} values={values} />)}
            </div>
          )}
        </div>
      ))}
    </FormSection>
  );
}
