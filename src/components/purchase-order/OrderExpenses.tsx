import { Link } from 'react-router-dom'
import type { PurchaseOrder } from '../../api/purchaseOrder'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM } from '../../lib/notificationLink'
import { formatRupiahWithPrefix } from '../../utils/currency'
import EvidencePhoto from '../global/EvidencePhoto'
import { formatDay } from '../toko/orderStatus'

/** The payment and money that came back, as they stand in Pengeluaran */
export function OrderExpenses({ order }: { order: PurchaseOrder }) {
  const { menus } = useAccess()
  const canOpen = canOpenMenu(menus, 'Pengeluaran')
  return order.expenses.map(({ id, purchase_number, purchase_date, total_amount, note, attachment_url }) => {
    const total = Number(total_amount)
    return (
      <section key={id} className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
        <h3 className="flex justify-between gap-3 text-sm font-semibold text-[#20242d]">
          {/* Money that came back always has a proof; a cancelled payment never left */}
          <span>{total >= 0 ? 'Dibayar' : attachment_url ? 'Uang kembali' : 'Pembayaran dibatalkan'}</span>
          <span>{formatRupiahWithPrefix(Math.abs(total))}</span>
        </h3>
        <div className="flex justify-between gap-3 text-[#6a7789]">
          <span>{formatDay(purchase_date)}</span>
          {canOpen ? (
            <Link to={`${routeByLabel.Pengeluaran}?${DETAIL_PARAM}=${id}`} className="min-w-0 text-right font-semibold break-all text-[#4e5bd6] hover:underline">{purchase_number}</Link>
          ) : (
            <span className="min-w-0 text-right break-all">{purchase_number}</span>
          )}
        </div>
        {total < 0 && note && <p className="text-[#6a7789]">{note}</p>}
        {attachment_url && <EvidencePhoto url={attachment_url} title="Bukti transfer" />}
      </section>
    )
  })
}
