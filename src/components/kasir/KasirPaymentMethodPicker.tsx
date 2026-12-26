import { KASIR_METHODS, PAYMENT_METHOD_LABELS, type KasirPaymentMethod } from '../../pages/kasir/types'
import { PAYMENT_METHOD_ICONS } from './paymentMethodIcons'
import type { KasirPaymentMethodsState } from './useKasirPaymentMethods'

type KasirPaymentMethodPickerProps = {
  value: KasirPaymentMethod | null
  onChange: (method: KasirPaymentMethod) => void
  methods: KasirPaymentMethodsState
}

/** Tunai / QRIS, one choice. A method that is off in the Metode Pembayaran menu cannot be picked. */
export function KasirPaymentMethodPicker({ value, onChange, methods }: KasirPaymentMethodPickerProps) {
  const { activeMethods, isTestMode, isError, retry } = methods
  const inactive = activeMethods ? KASIR_METHODS.filter((method) => !activeMethods.includes(method)) : []

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs leading-[1.4] text-[#6a7789]">Metode Pembayaran</p>
      <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Metode Pembayaran">
        {KASIR_METHODS.map((method) => {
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
              className={`flex items-center justify-center gap-1.5 rounded-[10px] border py-2.5 text-xs leading-[18px] font-medium disabled:cursor-not-allowed disabled:border-[#eceef0] disabled:bg-[#f5f6f8] disabled:text-[#b0b7c1] ${
                isPicked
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
      {isTestMode && (
        <p className="rounded-lg border border-[#fed07a] bg-[#fff6e6] px-3 py-2 text-xs leading-[1.4] text-[#7a4f00]">
          <span className="font-semibold">Mode tes:</span> QRIS belum menerima uang asli dan tidak dihitung sebagai penjualan. Tunai tetap asli.
        </p>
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
          {inactive.map((method) => PAYMENT_METHOD_LABELS[method]).join(' dan ')} nonaktif. Aktifkan di menu Metode Pembayaran.
        </p>
      )}
    </div>
  )
}
