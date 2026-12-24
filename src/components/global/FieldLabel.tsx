import type { ReactNode } from 'react'

type FieldLabelProps = {
  children: ReactNode
  required?: boolean
  /** Small explanation under the label */
  hint?: string
}

/** Label above a form field, with the red star of a required one */
export default function FieldLabel({ children, required = false, hint }: FieldLabelProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <label className="flex items-center gap-1 text-sm leading-[1.4] font-medium text-[#20242d]">
        {children}
        {required && <span className="text-xs text-[#a72131]">*</span>}
      </label>
      {hint && <p className="text-xs leading-[1.4] text-[#8f99a7]">{hint}</p>}
    </div>
  )
}
