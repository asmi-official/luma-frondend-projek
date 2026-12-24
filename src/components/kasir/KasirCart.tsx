import { Trash2 } from 'lucide-react'
import ShoppingCartIcon from '../../icon/ShoppingCartIcon'
import type { PaymentMethod, VaBank } from '../../pages/kasir/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import EmptyState from '../global/EmptyState'
import { KasirCartItem } from './KasirCartItem'
import { KasirPaymentMethodPicker } from './KasirPaymentMethodPicker'
import type { KasirCartState } from './useKasirCart'
import type { KasirPaymentMethodsState } from './useKasirPaymentMethods'

type KasirCartProps = {
  cart: KasirCartState
  /** null = no method is on */
  paymentMethod: PaymentMethod | null
  paymentMethods: KasirPaymentMethodsState
  onPaymentMethodChange: (method: PaymentMethod) => void
  /** Bank of the virtual account */
  bank: VaBank
  onBankChange: (bank: VaBank) => void
  onPay: () => void
  /** The payment is being processed (stock check and update) */
  isPaying?: boolean
  /** Why the last payment did not go through */
  error?: string | null
}

/** "Pesanan Baru" panel: the order being built, its totals, the payment method and the pay button */
export function KasirCart({
  cart,
  paymentMethod,
  paymentMethods,
  onPaymentMethodChange,
  bank,
  onBankChange,
  onPay,
  isPaying = false,
  error,
}: KasirCartProps) {
  return (
    <div className="flex h-full w-full flex-col bg-[#fdfeff]">
      <div className="flex shrink-0 items-center justify-between gap-3 border-b border-[#f0f1f5] px-5 pt-5 pb-4">
        <div className="flex flex-col gap-0.5">
          <p className="text-base leading-5 font-semibold text-[#20242d]">Pesanan Baru</p>
          <p className="text-xs leading-[15px] text-[#8f99a7]">
            {cart.itemCount > 0 ? `${cart.itemCount} item ditambahkan` : 'Belum ada item'}
          </p>
        </div>
        {cart.items.length > 0 && (
          <button
            type="button"
            onClick={cart.clear}
            className="flex items-center gap-1 rounded-md px-1.5 py-1 text-xs leading-[18px] font-medium text-[#d1293d] hover:bg-[#fdedef]"
          >
            <Trash2 size={14} />
            Kosongkan
          </button>
        )}
      </div>

      {cart.items.length === 0 ? (
        <div className="flex flex-1 items-center">
          <EmptyState
            icon={<ShoppingCartIcon size={24} />}
            title="Keranjang kosong"
            description="Tambah produk dari katalog"
          />
        </div>
      ) : (
        <>
          <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-5 py-3">
            {cart.items.map((item) => (
              <KasirCartItem
                key={item.product.id}
                item={item}
                onIncrease={() => cart.increase(item.product.id)}
                onDecrease={() => cart.decrease(item.product.id)}
                onRemove={() => cart.remove(item.product.id)}
              />
            ))}
          </div>

          <div className="flex shrink-0 flex-col gap-5 border-t border-[#f0f1f5] px-5 pt-4 pb-5">
            <div className="flex flex-col gap-3 text-sm leading-[1.4]">
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <span className="text-[#8f99a7]">Subtotal</span>
                  <span className="text-[#20242d]">{formatRupiahWithPrefix(cart.subtotal)}</span>
                </div>
                {cart.savings > 0 && (
                  <div className="flex items-center justify-between text-[#149042]">
                    <span>Hemat dari promo</span>
                    <span>{formatRupiahWithPrefix(cart.savings)}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-[#8f99a7]">PPN 10%</span>
                  <span className="text-[#20242d]">{formatRupiahWithPrefix(cart.tax)}</span>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-dashed border-[#e4e6ed] pt-3 text-base font-semibold">
                <span className="text-[#20242d]">Total</span>
                <span className="text-[#4e5bd6]">{formatRupiahWithPrefix(cart.total)}</span>
              </div>
            </div>

            <KasirPaymentMethodPicker
              value={paymentMethod}
              onChange={onPaymentMethodChange}
              bank={bank}
              onBankChange={onBankChange}
              methods={paymentMethods}
            />

            <div className="flex flex-col gap-2">
              {error && (
                <p role="alert" className="rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs leading-[1.4] text-[#a72131]">
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={onPay}
                disabled={isPaying || !paymentMethod}
                className="flex h-10 w-full items-center justify-center rounded-xl bg-[#4e5bd6] px-4 text-sm leading-[1.4] font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPaying ? 'Memproses...' : `Pembayaran - ${formatRupiahWithPrefix(cart.total)}`}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
