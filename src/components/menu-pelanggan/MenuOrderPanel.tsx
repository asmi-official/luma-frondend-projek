import { ArrowLeft } from 'lucide-react'
import { useState } from 'react'
import type { CustomerPaymentMethod } from '../../api/customerMenu'
import ShoppingCartIcon from '../../icon/ShoppingCartIcon'
import { formatRupiahWithPrefix } from '../../utils/currency'
import ProductThumbnail from '../global/ProductThumbnail'
import { OrderTotals } from '../kasir/OrderTotals'
import CheckoutForm from './CheckoutForm'
import type { MenuOrderLine } from './menuOrder'
import MenuSheet from './MenuSheet'
import PortionStepper from './PortionStepper'
import type { MenuOrder } from './useMenuOrder'

const CHECKOUT_FORM_ID = 'checkout'

type MenuOrderPanelProps = {
  branchId: string
  order: MenuOrder
  /** Empty = the customer shows the order at the cashier instead */
  methods: CustomerPaymentMethod[]
}

/** Bottom bar with the portions and total picked so far, opening the whole order and then its checkout */
export default function MenuOrderPanel({ branchId, order, methods }: MenuOrderPanelProps) {
  const [step, setStep] = useState<'closed' | 'order' | 'checkout'>('closed')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const isEmpty = order.lines.length === 0

  // Close once the order is emptied, so the sheet does not pop open with the next product
  if (step !== 'closed' && isEmpty) setStep('closed')
  if (isEmpty) return null

  const close = () => !isSubmitting && setStep('closed')
  const primaryButton = 'h-12 flex-1 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:opacity-60'

  return (
    <>
      <div className="sticky bottom-0 z-10 border-t border-[#ebedf1] bg-white p-3">
        <button
          type="button"
          onClick={() => setStep('order')}
          className="mx-auto flex h-12 w-full max-w-[912px] items-center gap-3 rounded-xl bg-[#4e5bd6] px-4 text-left text-white hover:bg-[#3f4bc0]"
        >
          <ShoppingCartIcon size={20} />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">
            {order.portions} porsi · {formatRupiahWithPrefix(order.total)}
          </span>
          <span className="shrink-0 text-xs font-medium">Lihat Pesanan</span>
        </button>
      </div>

      <MenuSheet
        open={step !== 'closed'}
        onClose={close}
        title={step === 'checkout' ? 'Data Pemesan' : 'Pesanan Saya'}
        footer={
          methods.length === 0 ? (
            <p className="rounded-xl bg-[#eef0ff] px-4 py-3 text-center text-sm leading-[1.5] font-medium text-[#3a45b0]">
              Tunjukkan layar ini ke kasir untuk memesan dan membayar.
            </p>
          ) : step === 'checkout' ? (
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setStep('order')}
                disabled={isSubmitting}
                aria-label="Kembali ke pesanan"
                className="flex size-12 shrink-0 items-center justify-center rounded-xl border border-[#e4e6ed] text-[#4d5057] disabled:opacity-60"
              >
                <ArrowLeft size={18} />
              </button>
              {/* The keys keep React from turning "Lanjut" into the submit button within the same tap */}
              <button key="submit" type="submit" form={CHECKOUT_FORM_ID} disabled={isSubmitting} className={primaryButton}>
                {isSubmitting ? 'Membuat pesanan...' : 'Pesan dan Bayar'}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <button key="next" type="button" onClick={() => setStep('checkout')} className={`${primaryButton} flex-none`}>
                Lanjut Pesan
              </button>
              <p className="text-center text-xs text-[#6a7789]">Mau bayar tunai? Tunjukkan layar ini ke kasir.</p>
            </div>
          )
        }
      >
        {step === 'checkout' ? (
          <CheckoutForm id={CHECKOUT_FORM_ID} branchId={branchId} methods={methods} order={order} onSubmittingChange={setIsSubmitting} />
        ) : (
          <OrderSummary order={order} />
        )}
      </MenuSheet>
    </>
  )
}

function OrderSummary({ order }: { order: MenuOrder }) {
  return (
    <>
      <ul className="flex flex-col divide-y divide-[#f0f1f5]">
        {order.lines.map((line) => (
          <OrderLine key={line.product.id} line={line} onQuantityChange={(quantity) => order.setQuantity(line.product.id, quantity)} />
        ))}
      </ul>
      <div className="flex flex-col gap-4 border-t border-[#f0f1f5] pt-4">
        <OrderTotals subtotal={order.subtotal} discount={order.savings} taxRate={order.taxRate} tax={order.tax} total={order.total} />
        <button type="button" onClick={order.clear} className="h-10 self-center rounded-xl px-4 text-sm font-semibold text-[#d1293d] hover:bg-[#fdf0f1]">
          Kosongkan Pesanan
        </button>
      </div>
    </>
  )
}

function OrderLine({ line: { product, quantity }, onQuantityChange }: { line: MenuOrderLine; onQuantityChange: (quantity: number) => void }) {
  return (
    <li className="flex items-center gap-3 py-3">
      <ProductThumbnail src={product.photo_url} className="size-14 rounded-xl" iconSize={20} />
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <p className="line-clamp-2 text-sm leading-[1.35] font-semibold text-[#20242d]">{product.name}</p>
        <p className="flex flex-wrap gap-x-2 text-[13px] text-[#6a7789]">
          {formatRupiahWithPrefix(product.price * quantity)}
          {product.promo && <span className="text-xs line-through">{formatRupiahWithPrefix(product.normal_price * quantity)}</span>}
        </p>
      </div>
      <PortionStepper productName={product.name} quantity={quantity} onChange={onQuantityChange} className="w-28 shrink-0" />
    </li>
  )
}
