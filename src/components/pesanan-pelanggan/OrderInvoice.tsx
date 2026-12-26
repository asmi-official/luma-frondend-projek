import type { CustomerOrder } from '../../api/customerOrder'
import { PAYMENT_METHOD_LABELS, toPaymentMethod, VA_BANK_LABELS } from '../../pages/kasir/types'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { OrderTotals } from '../kasir/OrderTotals'

const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })

/** The invoice itself: who ordered what, when it was paid and how */
export default function OrderInvoice({ order }: { order: CustomerOrder }) {
  const { payment, customer, branch } = order
  const method = toPaymentMethod(payment.method ?? undefined)
  const provider = payment.bank ? VA_BANK_LABELS[payment.bank] : null
  const rows = [
    { label: 'No. Invoice', value: order.invoice_no },
    { label: 'Tanggal pesan', value: formatDateTime(order.created_at) },
    { label: 'Tanggal bayar', value: order.paid_at && formatDateTime(order.paid_at) },
    { label: 'Pemesan', value: `${customer.name} (${customer.phone})` },
    { label: 'Pembayaran', value: [method && PAYMENT_METHOD_LABELS[method], provider].filter(Boolean).join(' ') },
    { label: 'Tempat', value: [branch.name, branch.address].filter(Boolean).join(', ') },
  ]

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-[#f0f1f5] bg-white p-4 sm:p-6">
      <h2 className="text-base font-semibold text-[#20242d]">Invoice</h2>
      <dl className="flex flex-col gap-2 text-[13px] leading-[1.5]">
        {rows.map(
          ({ label, value }) =>
            value && (
              <div key={label} className="flex items-start justify-between gap-4">
                <dt className="shrink-0 text-[#6a7789]">{label}</dt>
                <dd className="text-right font-medium break-words text-[#20242d]">{value}</dd>
              </div>
            ),
        )}
      </dl>
      <ul className="flex flex-col gap-2 border-t border-dashed border-[#e4e6ed] pt-4 text-sm leading-[1.4]">
        {order.items.map((item) => (
          <li key={item.name} className="flex items-start justify-between gap-4">
            <span className="min-w-0 break-words text-[#20242d]">
              {item.name} <span className="text-[#6a7789]">x{item.quantity}</span>
            </span>
            <span className="shrink-0 text-[#20242d]">{formatRupiahWithPrefix(item.price * item.quantity)}</span>
          </li>
        ))}
      </ul>
      <OrderTotals
        subtotal={order.subtotal}
        discount={order.discount}
        taxRate={order.tax_rate}
        tax={order.tax}
        total={order.total}
        isVoid={order.status === 'cancelled' || order.status === 'refunded'}
      />
    </section>
  )
}
