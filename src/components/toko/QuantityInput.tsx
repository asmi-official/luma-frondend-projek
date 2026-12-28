import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { formatNumber, parseRupiah } from '../../utils/currency'
import { clampQuantity, MAX_UNITS, quantityStep } from './cart'

type QuantityInputProps = {
  productName: string
  minOrder: number
  quantity: number
  /** Zero = taken out, by pressing minus at the minimum order */
  onChange: (quantity: number) => void
  className?: string
}

/** Minus, the quantity, plus. Bulk orders are large, so the number can also be typed */
export default function QuantityInput({ productName, minOrder, quantity, onChange, className = '' }: QuantityInputProps) {
  // Null = not being typed; half a number must not be raised to the minimum order yet
  const [draft, setDraft] = useState<string | null>(null)
  const step = quantityStep(minOrder)

  const finish = () => {
    if (draft !== null) onChange(clampQuantity(parseRupiah(draft), minOrder))
    setDraft(null)
  }

  const button = 'flex size-10 shrink-0 items-center justify-center rounded-xl text-[#4e5bd6] hover:bg-[#eef0ff] disabled:text-[#c7cbe9]'
  return (
    <div className={`flex h-11 items-center rounded-xl border border-[#dfe3ec] bg-white ${className}`}>
      <button
        type="button"
        onClick={() => onChange(quantity <= minOrder ? 0 : Math.max(minOrder, quantity - step))}
        aria-label={quantity <= minOrder ? `Hapus ${productName}` : `Kurangi ${productName}`}
        className={button}
      >
        <Minus size={16} />
      </button>
      <input
        inputMode="numeric"
        aria-label={`Jumlah ${productName}`}
        value={draft ?? formatNumber(quantity)}
        onFocus={() => setDraft(String(quantity))}
        onChange={(event) => setDraft(event.target.value.replace(/\D/g, '').slice(0, 8))}
        onBlur={finish}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        // 16px keeps iPhones from zooming in on the field
        className="h-full w-full min-w-0 bg-transparent text-center text-base font-semibold outline-none"
      />
      <button type="button" onClick={() => onChange(Math.min(MAX_UNITS, quantity + step))} disabled={quantity >= MAX_UNITS} aria-label={`Tambah ${productName}`} className={button}>
        <Plus size={16} />
      </button>
    </div>
  )
}
