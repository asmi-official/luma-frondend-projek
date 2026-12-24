import { PAYMENT_METHOD_LABELS, VA_BANK_LABELS, VA_BANKS, type PaymentMethod, type VaBank } from '../../pages/kasir/types'
import { PAYMENT_METHOD_ICONS } from './paymentMethodIcons'
import type { KasirPaymentMethodsState } from './useKasirPaymentMethods'

type KasirPaymentMethodPickerProps = {
  value: PaymentMethod | null
  onChange: (method: PaymentMethod) => void
  bank: VaBank
  onBankChange: (bank: VaBank) => void
  methods: KasirPaymentMethodsState
}

const METHODS = Object.keys(PAYMENT_METHOD_LABELS) as PaymentMethod[]

/** The cashier's buttons are narrow, so the long name is shortened there */
const SHORT_LABELS: Record<PaymentMethod, string> = { ...PAYMENT_METHOD_LABELS, va: 'VA' }

const getOptionClass = (isPicked: boolean) =>
  `flex items-center justify-center gap-1.5 rounded-[10px] border py-2.5 text-xs leading-[18px] font-medium disabled:cursor-not-allowed disabled:border-[#eceef0] disabled:bg-[#f5f6f8] disabled:text-[#b0b7c1] ${
    isPicked ? 'border-[#4e5bd6] bg-[#edeffb] text-[#4e5bd6]' : 'border-[#eceef0] bg-white text-[#4d5057] hover:bg-[#f7f8fc]'
  }`

/** Tunai / QRIS / VA, one choice, and the bank for a VA. A method that is off in the Metode Pembayaran menu cannot be picked. */
export function KasirPaymentMethodPicker({ value, onChange, bank, onBankChange, methods }: KasirPaymentMethodPickerProps) {
  const { activeMethods, isError, retry } = methods
  const inactive = activeMethods ? METHODS.filter((method) => !activeMethods.includes(method)) : []

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs leading-[1.4] text-[#6a7789]">Metode Pembayaran</p>
      <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Metode Pembayaran">
        {METHODS.map((method) => {
          const Icon = PAYMENT_METHOD_ICONS[method]
          const isPicked = method === value
          return (
            <button
              key={method}
              type="button"
              role="radio"
              aria-checked={isPicked}
              disabled={!activeMethods?.includes(method)}
              onClick={() => onChange(method)}
              className={getOptionClass(isPicked)}
            >
              <Icon size={16} />
              {SHORT_LABELS[method]}
            </button>
          )
        })}
      </div>
      {value === 'va' && (
        <div className="flex flex-col gap-2">
          <p className="text-xs leading-[1.4] text-[#6a7789]">Bank Virtual Account</p>
          <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Bank Virtual Account">
            {VA_BANKS.map((option) => (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={option === bank}
                onClick={() => onBankChange(option)}
                className={getOptionClass(option === bank)}
              >
                {VA_BANK_LABELS[option]}
              </button>
            ))}
          </div>
        </div>
      )}
      {isError && (
        <p className="text-xs leading-[1.4] text-[#a72131]">
          Metode pembayaran gagal dimuat.{' '}
          <button type="button" onClick={retry} className="font-semibold underline">
            Coba lagi
          </button>
        </p>
      )}
      {inactive.length > 0 && (
        <p className="text-xs leading-[1.4] text-[#8f99a7]">
          {inactive.map((method) => PAYMENT_METHOD_LABELS[method]).join(', ')} nonaktif. Aktifkan di menu Metode Pembayaran.
        </p>
      )}
    </div>
  )
}
