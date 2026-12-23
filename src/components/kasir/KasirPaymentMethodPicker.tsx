import { Banknote, CreditCard, QrCode, type LucideIcon } from 'lucide-react'
import { PAYMENT_METHOD_LABELS, type PaymentMethod } from '../../pages/kasir/types'

const METHOD_ICONS: Record<PaymentMethod, LucideIcon> = { cash: Banknote, qris: QrCode, card: CreditCard }

type KasirPaymentMethodPickerProps = {
  value: PaymentMethod
  onChange: (method: PaymentMethod) => void
}

/** Tunai / QRIS / Kartu, one choice */
export function KasirPaymentMethodPicker({ value, onChange }: KasirPaymentMethodPickerProps) {
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs leading-[1.4] text-[#6a7789]">Metode Pembayaran</p>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Metode Pembayaran">
        {(Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]).map((method) => {
          const Icon = METHOD_ICONS[method]
          const isActive = method === value
          return (
            <button
              key={method}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => onChange(method)}
              className={`flex items-center justify-center gap-1.5 rounded-[10px] border py-2.5 text-xs leading-[18px] font-medium ${
                isActive
                  ? 'border-[#4e5bd6] bg-[#edeffb] text-[#4e5bd6]'
                  : 'border-[#eceef0] bg-white text-[#4d5057] hover:bg-[#f7f8fc]'
              }`}
            >
              <Icon size={16} />
              {PAYMENT_METHOD_LABELS[method]}
            </button>
          )
        })}
      </div>
    </div>
  )
}
