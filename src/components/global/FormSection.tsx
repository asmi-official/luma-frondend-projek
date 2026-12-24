import type { ReactNode } from "react";

type FormSectionProps = {
  children: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  /** Buttons beside the title, below it on phones */
  actions?: ReactNode;
  className?: string;
  contentClassName?: string;
};

type FormFieldProps = {
  children: ReactNode;
  label: ReactNode;
  required?: boolean;
  helperText?: ReactNode;
  className?: string;
};

export function FormSection({
  children,
  title,
  description,
  actions,
  className = "",
  contentClassName = "",
}: FormSectionProps) {
  return (
    <section className={`w-full rounded-xl bg-white p-5 ${className}`}>
      {(title || description || actions) && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            {title && <h2 className="text-[15px] font-semibold text-[#20242d]">{title}</h2>}
            {description && <p className="mt-1 text-xs leading-[1.4] text-[#8f99a7]">{description}</p>}
          </div>
          {actions && <div className="flex shrink-0 flex-col gap-2 sm:flex-row">{actions}</div>}
        </div>
      )}
      <div className={contentClassName}>{children}</div>
    </section>
  );
}

export function FormField({
  children,
  label,
  required = false,
  helperText,
  className = "",
}: FormFieldProps) {
  return (
    <div className={`flex min-w-0 flex-col gap-1.5 ${className}`}>
      <label className="flex items-center gap-[3px] text-[13px] font-medium text-[#20242d]">
        {label}
        {required && <span className="text-[13px] font-semibold text-[#a72131]">*</span>}
      </label>
      {children}
      {helperText && <p className="text-xs leading-[1.4] text-[#8f99a7]">{helperText}</p>}
    </div>
  );
}
