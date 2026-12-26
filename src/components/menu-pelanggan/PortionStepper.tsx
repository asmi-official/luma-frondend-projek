import { Minus, Plus } from 'lucide-react'
import { MAX_PORTIONS } from './menuOrder'

type PortionStepperProps = {
  productName: string
  quantity: number
  onChange: (quantity: number) => void
  className?: string
}

/** Minus, portions, plus; minus at 1 takes the product out of the order */
export default function PortionStepper({ productName, quantity, onChange, className = '' }: PortionStepperProps) {
  return (
    <div className={`flex h-10 items-center justify-between rounded-xl bg-[#eef0ff] ${className}`}>
      <button
        type="button"
        onClick={() => onChange(quantity - 1)}
        aria-label={quantity > 1 ? `Kurangi ${productName}` : `Hapus ${productName}`}
        className="flex size-10 items-center justify-center rounded-xl text-[#4e5bd6] hover:bg-[#e0e3ff]"
      >
        <Minus size={16} />
      </button>
      <span aria-live="polite" className="min-w-6 text-center text-sm font-semibold text-[#20242d]">{quantity}</span>
      <button
        type="button"
        onClick={() => onChange(quantity + 1)}
        disabled={quantity >= MAX_PORTIONS}
        aria-label={`Tambah ${productName}`}
        className="flex size-10 items-center justify-center rounded-xl bg-[#4e5bd6] text-white hover:bg-[#3f4bc0] disabled:bg-[#c7cbe9]"
      >
        <Plus size={16} />
      </button>
    </div>
  )
}
