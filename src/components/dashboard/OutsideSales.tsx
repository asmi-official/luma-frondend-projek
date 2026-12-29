import { Link } from 'react-router-dom'
import type { DashboardData } from '../../api/dashboard'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { formatRupiahWithPrefix } from '../../utils/currency'

/** Money around the Sales Orders that is not in the sales: goods that left unpaid, and deposits that were kept */
export function OutsideSales({ dashboard: { unpaid_goods, forfeited_deposits } }: { dashboard: DashboardData }) {
  const { menus } = useAccess()
  if (unpaid_goods.amount <= 0 && forfeited_deposits <= 0) return null

  return (
    <section className="flex flex-col gap-2 rounded-2xl border border-[#ebedf1] bg-white px-4 py-3 text-[13px] leading-[1.5] text-[#6a7789] sm:px-6">
      {unpaid_goods.amount > 0 && (
        <p>
          Barang keluar, belum dibayar <b className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(unpaid_goods.amount)}</b> dari {unpaid_goods.orders} Sales Order. Masuk Penjualan setelah lunas.{' '}
          {canOpenMenu(menus, 'Hutang Piutang') && (
            <Link to={routeByLabel['Hutang Piutang']} className="font-semibold whitespace-nowrap text-[#4e5bd6]">Lihat Piutang</Link>
          )}
        </p>
      )}
      {forfeited_deposits > 0 && (
        <p>
          DP hangus <b className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(forfeited_deposits)}</b> dalam periode ini. Tidak dihitung sebagai Penjualan.
        </p>
      )}
    </section>
  )
}
