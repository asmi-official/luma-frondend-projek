import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import type { Cabang } from '../../api/cabang'
import { useAccess } from '../../hooks/useAccess'
import ShoppingCartIcon from '../../icon/ShoppingCartIcon'
import { formatRupiahWithPrefix } from '../../utils/currency'
import EmptyState from '../global/EmptyState'
import { KasirCartItem } from './KasirCartItem'
import { KasirCashField } from './KasirCashField'
import { KasirPaymentMethodPicker } from './KasirPaymentMethodPicker'
import { OrderTotals } from './OrderTotals'
import { TaxRateDialog } from './TaxRateDialog'
import type { KasirCartState } from './useKasirCart'
import type { KasirCheckoutState } from './useKasirCheckout'
import type { KasirShiftState } from './useKasirShift'

type KasirCartProps = {
  branch: Cabang
  cart: KasirCartState
  checkout: KasirCheckoutState
  shift: KasirShiftState
}

const PAY_BUTTON =
  'flex h-10 w-full items-center justify-center rounded-xl bg-[#4e5bd6] px-4 text-sm leading-[1.4] font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:cursor-not-allowed disabled:opacity-60'

/** "Pesanan Baru" panel: the order being built, its totals, the payment method and the pay button */
export function KasirCart({ branch, cart, checkout, shift }: KasirCartProps) {
  const { isOwner } = useAccess()
  const [isTaxOpen, setIsTaxOpen] = useState(false)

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

          <div className="flex shrink-0 flex-col gap-4 border-t border-[#f0f1f5] px-5 pt-4 pb-5">
            <OrderTotals
              subtotal={cart.subtotal}
              discount={cart.savings}
              taxRate={cart.taxRate}
              tax={cart.tax}
              total={cart.total}
              taxAction={
                isOwner && (
                  <button type="button" onClick={() => setIsTaxOpen(true)} className="text-xs font-semibold text-[#4e5bd6] hover:underline">
                    Atur
                  </button>
                )
              }
            />

            <KasirPaymentMethodPicker value={checkout.paymentMethod} onChange={checkout.setPaymentMethod} methods={checkout.paymentMethods} />
            {checkout.paymentMethod === 'cash' && (
              <KasirCashField total={cart.total} value={checkout.cashReceived} onChange={checkout.setCashReceived} />
            )}

            <div className="flex flex-col gap-2">
              {checkout.error && (
                <p role="alert" className="rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs leading-[1.4] text-[#a72131]">
                  {checkout.error}
                </p>
              )}
              {shift.current ? (
                <button type="button" onClick={checkout.pay} disabled={!checkout.canPay} className={PAY_BUTTON}>
                  {checkout.isPaying ? 'Memproses...' : `Pembayaran - ${formatRupiahWithPrefix(cart.total)}`}
                </button>
              ) : (
                <button type="button" onClick={shift.startOpening} disabled={shift.isLoading} className={PAY_BUTTON}>
                  {shift.isLoading ? 'Memuat...' : 'Buka Kasir Dulu'}
                </button>
              )}
            </div>
          </div>
        </>
      )}

      {isTaxOpen && <TaxRateDialog branch={branch} onClose={() => setIsTaxOpen(false)} />}
    </div>
  )
}
