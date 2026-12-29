import { formatQuantity } from '../../utils/quantity'
import AmountInput from '../global/AmountInput'
import CountInput from '../global/CountInput'

type QuantityFieldProps = {
  name: string
  unit: string
  rest: number
  value: number
  onChange: (quantity: number) => void
  restLabel?: string
  hasDecimals?: boolean
  /** What can be sent now; leave out when it does not matter */
  stock?: number | null
}

/** How much of one product goes along, never more than what is left */
export function QuantityField({ name, unit, rest, value, onChange, restLabel = 'sisa', hasDecimals = false, stock = null }: QuantityFieldProps) {
  const isShort = stock !== null && value > stock
  const label = `Jumlah ${name}`
  return (
    <div className="flex flex-col gap-2 text-[13px] leading-[1.4]">
      <div className="flex justify-between gap-3">
        <span className="min-w-0 font-medium break-words text-[#20242d]">{name}</span>
        <span className="shrink-0 text-[#6a7789]">{stock === null ? `${restLabel} ${formatQuantity(rest)} ${unit}` : `${restLabel} ${formatQuantity(rest)}, stok ${formatQuantity(stock)}`}</span>
      </div>
      {hasDecimals ? <AmountInput label={label} unit={unit} value={value} max={rest} onChange={onChange} /> : <CountInput label={label} unit={unit} value={value} max={rest} onChange={onChange} hasError={isShort} />}
      {isShort && (
        <p role="alert" className="flex items-center justify-between gap-3 text-xs text-[#d32f2f]">
          Stok tinggal {formatQuantity(stock)} {unit}
          <button type="button" onClick={() => onChange(stock)} className="-my-2 h-8 shrink-0 px-1 font-semibold text-[#4e5bd6]">
            Isi {formatQuantity(stock)}
          </button>
        </p>
      )}
    </div>
  )
}
