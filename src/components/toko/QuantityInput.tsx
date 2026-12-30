import { Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { formatNumber, parseRupiah } from '../../utils/currency'
import { clampQuantity, MAX_UNITS, quantityStep } from './cart'

type QuantityInputProps = {
  productName: string
  /** 0 = it may be left out, because the product is also ordered in another unit */
  minOrder: number
  /** How much one tap adds; left out, it follows the minimum order */
  step?: number
  max?: number
  /** Named behind the number when there is more than one to choose from */
  unit?: string
  quantity: number
  /** Zero = taken out, by pressing minus at the minimum order */
  onChange: (quantity: number) => void
  className?: string
}

/** Minus, the quantity, plus. Bulk orders are large, so the number can also be typed */
export default function QuantityInput({ productName, minOrder, step = quantityStep(minOrder), max = MAX_UNITS, unit, quantity, onChange, className = '' }: QuantityInputProps) {
  // Null = not being typed; half a number must not be raised to the minimum order yet
  const [draft, setDraft] = useState<string | null>(null)
  const isRemoving = quantity > 0 && minOrder > 0 && quantity <= minOrder
  const label = unit ? `${productName}, ${unit}` : productName

  const finish = () => {
    if (draft !== null) onChange(clampQuantity(parseRupiah(draft), minOrder, max))
    setDraft(null)
  }

  const button = 'flex size-10 shrink-0 items-center justify-center rounded-xl text-[#4e5bd6] hover:bg-[#eef0ff] disabled:text-[#c7cbe9]'
  return (
    <div className={`flex h-11 items-center rounded-xl border border-[#dfe3ec] bg-white ${className}`}>
      <button
        type="button"
        onClick={() => onChange(quantity <= minOrder ? 0 : Math.max(minOrder, quantity - step))}
        disabled={quantity === 0}
        aria-label={isRemoving ? `Hapus ${label}` : `Kurangi ${label}`}
        className={button}
      >
        <Minus size={16} />
      </button>
      <input
        inputMode="numeric"
        aria-label={`Jumlah ${label}`}
        value={draft ?? formatNumber(quantity)}
        onFocus={() => setDraft(String(quantity))}
        onChange={(event) => setDraft(event.target.value.replace(/\D/g, '').slice(0, 8))}
        onBlur={finish}
        onKeyDown={(event) => event.key === 'Enter' && event.currentTarget.blur()}
        // 16px keeps iPhones from zooming in on the field
        className={`h-full min-w-0 bg-transparent text-base font-semibold outline-none ${quantity === 0 && draft === null ? 'text-[#8f99a7]' : ''} ${unit ? 'flex-1 pr-1 text-right' : 'w-full text-center'}`}
      />
      {unit && <span className="max-w-[50%] flex-1 truncate text-[13px] text-[#6a7789]">{unit}</span>}
      <button type="button" onClick={() => onChange(Math.min(max, Math.max(minOrder, quantity + step)))} disabled={quantity >= max} aria-label={`Tambah ${label}`} className={button}>
        <Plus size={16} />
      </button>
    </div>
  )
}
