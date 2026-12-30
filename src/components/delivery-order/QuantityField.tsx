import type { ReactNode } from 'react'
import type { Pack } from '../../utils/pack'
import LabeledField from '../global/LabeledField'
import PackedInput from '../global/PackedInput'

type QuantityFieldProps = Pack & {
  name: string
  unit: string
  /** The most that can be filled in */
  max: number
  /** Where the maximum comes from, e.g. "Sisa 10 karton, isi 24 botol" */
  note: string
  /** What the amount means, e.g. "Dikirim" */
  label: string
  value: number
  onChange: (quantity: number) => void
  hasDecimals?: boolean
  hasError?: boolean
  pill?: ReactNode
  /** What the amount leads to */
  children?: ReactNode
}

/** How much of one product goes along, or comes back */
export function QuantityField({ name, note, label, pill, children, ...input }: QuantityFieldProps) {
  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] p-3.5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 leading-[1.5]">
          <p className="text-sm font-semibold break-words text-[#20242d]">{name}</p>
          <p className="text-xs text-[#6a7789]">{note}</p>
        </div>
        {pill}
      </div>
      <LabeledField label={label}>
        <PackedInput label={`${label} ${name}`} {...input} />
      </LabeledField>
      {children}
    </div>
  )
}
