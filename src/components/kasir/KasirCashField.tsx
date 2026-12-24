import { getCashSuggestions } from '../../pages/kasir/types'
import { formatRupiah, formatRupiahWithPrefix } from '../../utils/currency'
import RupiahInput from '../global/RupiahInput'

type KasirCashFieldProps = {
  total: number
  /** null = exact money */
  value: number | null
  onChange: (value: number | null) => void
}

/** The money the customer hands over, and the change to give back. Empty counts as exact money. */
export function KasirCashField({ total, value, onChange }: KasirCashFieldProps) {
  const change = value === null ? 0 : value - total

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2 text-xs leading-[1.4]">
        <p className="text-[#6a7789]">Uang Diterima</p>
        {value !== null && (
          <p role="status" className={`font-semibold ${change < 0 ? 'text-[#d1293d]' : 'text-[#149042]'}`}>
            {change < 0 ? 'Kurang' : 'Kembalian'} {formatRupiahWithPrefix(Math.abs(change))}
          </p>
        )}
      </div>
      <RupiahInput label="Uang diterima" value={value} onChange={onChange} placeholder="Uang pas" hasError={change < 0} isCompact />
      <div className="flex gap-1.5">
        {getCashSuggestions(total).map((amount) => (
          <button
            key={amount}
            type="button"
            onClick={() => onChange(amount)}
            className="h-8 min-w-0 flex-1 rounded-lg border border-[#eceef0] bg-white px-1 text-xs font-medium whitespace-nowrap text-[#4d5057] hover:bg-[#f7f8fc]"
          >
            {formatRupiah(amount)}
          </button>
        ))}
      </div>
    </div>
  )
}
