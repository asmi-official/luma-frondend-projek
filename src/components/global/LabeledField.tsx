import type { ReactNode } from 'react'
import FieldLabel from './FieldLabel'

type LabeledFieldProps = {
  label: string
  isOptional?: boolean
  /** Takes the place of the hint */
  error?: string
  hint?: string
  children: ReactNode
}

/** A field of a form with its label above it, and what is wrong with it below */
export default function LabeledField({ label, isOptional = false, error, hint, children }: LabeledFieldProps) {
  return (
    <div className="flex w-full min-w-0 flex-col gap-2">
      <FieldLabel required={!isOptional}>{label}</FieldLabel>
      {children}
      {error ? <p role="alert" className="text-xs text-[#d32f2f]">{error}</p> : hint && <p className="text-xs leading-[1.4] text-[#6a7789]">{hint}</p>}
    </div>
  )
}
