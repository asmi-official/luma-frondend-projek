import { useState } from 'react'
import { splitPacks, type Pack } from '../../utils/pack'
import AmountInput from './AmountInput'
import CountInput from './CountInput'

type PackedInputProps = Pack & {
  /** For screen readers */
  label: string
  /** The small unit, which `value` and `max` are counted in */
  unit: string
  value: number
  onChange: (value: number) => void
  max?: number
  hasError?: boolean
  /** Amounts like 2,5 liter */
  hasDecimals?: boolean
}

/** An amount of goods: one field, or a field for the karton and one for what is loose */
export default function PackedInput({ pack_unit, pack_size, ...field }: PackedInputProps) {
  return pack_unit && pack_size ? <PackFields {...field} packUnit={pack_unit} size={pack_size} /> : <LooseInput {...field} />
}

const LooseInput = ({ hasDecimals, ...field }: Omit<PackedInputProps, keyof Pack>) => (hasDecimals ? <AmountInput {...field} /> : <CountInput {...field} />)

type PackFieldsProps = Omit<PackedInputProps, keyof Pack> & { packUnit: string; size: number }

function PackFields({ label, unit, packUnit, size, value, onChange, max = Number.MAX_SAFE_INTEGER, hasError, hasDecimals }: PackFieldsProps) {
  // Kept as typed, so 30 loose ones do not turn into a karton halfway
  const [typed, setTyped] = useState(() => splitPacks(value, size))
  const toValue = ({ packs, loose }: typeof typed) => Math.round((packs * size + loose) * 100) / 100
  const { packs, loose } = toValue(typed) === value ? typed : splitPacks(value, size)

  const change = (next: typeof typed) => {
    setTyped(next)
    onChange(toValue(next))
  }

  return (
    <div className="flex gap-3">
      <CountInput label={`${label}, ${packUnit}`} unit={packUnit} value={packs} max={splitPacks(max, size).packs} onChange={(next) => change({ packs: next, loose: Math.min(loose, max - next * size) })} hasError={hasError} />
      <LooseInput
        label={`${label}, ${unit}`}
        unit={unit}
        value={loose}
        max={max}
        // With everything in full karton, typing a loose amount opens one
        onChange={(next) => change({ packs: Math.min(packs, splitPacks(max - next, size).packs), loose: next })}
        hasError={hasError}
        hasDecimals={hasDecimals}
      />
    </div>
  )
}
