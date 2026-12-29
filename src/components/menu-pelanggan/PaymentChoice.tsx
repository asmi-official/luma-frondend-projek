import { PAYMENT_METHOD_ICONS } from '../kasir/paymentMethodIcons'
import type { CustomerPaymentMethod } from '../../api/customerMenu'
import type { Ewallet } from '../../api/customerOrder'
import { PAYMENT_METHOD_LABELS, toPaymentMethod, VA_BANK_LABELS, type VaBank } from '../../pages/kasir/types'

export const EWALLET_LABELS: Record<Ewallet, string> = { gopay: 'GoPay', shopeepay: 'ShopeePay', ovo: 'OVO' }

export type PaymentSelection = { method: CustomerPaymentMethod; bank?: VaBank; ewallet?: Ewallet }

const DESCRIPTIONS: Record<CustomerPaymentMethod, string> = {
  QRIS: 'Scan dari semua aplikasi bank dan e-wallet',
  'E-WALLET': 'GoPay, ShopeePay, atau OVO',
  VA: 'Transfer ke nomor Virtual Account',
}

type PaymentChoiceProps = {
  methods: CustomerPaymentMethod[]
  /** Null while something outside this list is picked */
  value: PaymentSelection | null
  onChange: (value: PaymentSelection) => void
  /** Only these banks and e-wallets, when the others cannot take the amount; all of them by default */
  banks?: VaBank[]
  ewallets?: Ewallet[]
}

/** Keeps the order of the labels */
const pickLabels = <T extends string>(labels: Record<T, string>, allowed: T[] | undefined) =>
  allowed ? (Object.fromEntries(Object.entries(labels).filter(([key]) => allowed.includes(key as T))) as Record<T, string>) : labels

/** The payment methods the business switched on, and the bank or e-wallet under the picked one */
export default function PaymentChoice({ methods, value, onChange, banks, ewallets }: PaymentChoiceProps) {
  return (
    <div role="radiogroup" aria-label="Metode pembayaran" className="flex flex-col gap-2">
      {methods.map((method) => {
        const key = toPaymentMethod(method)!
        const Icon = PAYMENT_METHOD_ICONS[key]
        const isPicked = value?.method === method
        return (
          <div key={method} className={`rounded-xl border ${isPicked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] bg-white'}`}>
            <button type="button" role="radio" aria-checked={isPicked} onClick={() => onChange({ method })} className="flex w-full items-center gap-3 px-4 py-3 text-left">
              <Icon size={20} className="shrink-0 text-[#4e5bd6]" />
              <span className="flex min-w-0 flex-col leading-[1.4]">
                <span className="text-sm font-semibold text-[#20242d]">{PAYMENT_METHOD_LABELS[key]}</span>
                <span className="text-xs text-[#6a7789]">{DESCRIPTIONS[method]}</span>
              </span>
            </button>
            {isPicked && method === 'VA' && (
              <ProviderButtons label="Bank" options={pickLabels(VA_BANK_LABELS, banks)} value={value?.bank} onChange={(bank) => onChange({ method, bank })} />
            )}
            {isPicked && method === 'E-WALLET' && (
              <ProviderButtons label="E-wallet" options={pickLabels(EWALLET_LABELS, ewallets)} value={value?.ewallet} onChange={(ewallet) => onChange({ method, ewallet })} />
            )}
          </div>
        )
      })}
    </div>
  )
}

type ProviderButtonsProps<T extends string> = {
  label: string
  options: Record<T, string>
  value: T | undefined
  onChange: (value: T) => void
}

function ProviderButtons<T extends string>({ label, options, value, onChange }: ProviderButtonsProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className="grid grid-cols-3 gap-2 px-4 pb-4">
      {(Object.keys(options) as T[]).map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={value === option}
          onClick={() => onChange(option)}
          className={`h-10 rounded-lg border bg-white px-1 text-[13px] font-medium ${
            value === option ? 'border-[#4e5bd6] text-[#4e5bd6]' : 'border-[#e4e6ed] text-[#4d5057]'
          }`}
        >
          {options[option]}
        </button>
      ))}
    </div>
  )
}
