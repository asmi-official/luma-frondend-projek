import { CircleCheck, Circle, Package, ReceiptText, Wallet } from 'lucide-react'
import type { RepaymentMethod } from '../../api/debitNote'

const METHODS = {
  goods: { label: 'Ganti Barang', icon: Package },
  transfer: { label: 'Transfer', icon: Wallet },
  offset: { label: 'Potong Tagihan', icon: ReceiptText },
}

type MethodChoiceProps = { options: { method: RepaymentMethod; description: string }[]; value: RepaymentMethod; onChange: (method: RepaymentMethod) => void }

/** The supplier decides how it pays the claim */
export function MethodChoice({ options, value, onChange }: MethodChoiceProps) {
  return (
    <div role="radiogroup" aria-label="Diganti dengan apa?" className="flex flex-col gap-2">
      {options.map(({ method, description }) => {
        const { label, icon: Icon } = METHODS[method]
        const isPicked = method === value
        const Mark = isPicked ? CircleCheck : Circle
        return (
          <button key={method} type="button" role="radio" aria-checked={isPicked} onClick={() => onChange(method)} className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left leading-[1.4] ${isPicked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e4e6ed] bg-white'}`}>
            <Icon size={22} className={`shrink-0 ${isPicked ? 'text-[#4e5bd6]' : 'text-[#6a7789]'}`} />
            <span className="min-w-0 flex-1 break-words">
              <span className="block text-sm font-semibold text-[#20242d]">{label}</span>
              <span className="text-[13px] text-[#6a7789]">{description}</span>
            </span>
            <Mark size={22} className={`shrink-0 ${isPicked ? 'text-[#4e5bd6]' : 'text-[#cbced2]'}`} />
          </button>
        )
      })}
    </div>
  )
}
