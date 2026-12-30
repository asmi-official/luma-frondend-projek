import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { SupplyDashboard } from '../../../api/supplyDashboard'
import { routeByLabel } from '../../../lib/menuAccess'
import { SALES_ORDER_TAB_PARAM } from '../../sales-order/tabParam'
import { DashboardCard } from '../DashboardCard'

type Row = { label: string; count: number; unit: string; to: string }

function Rows({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="flex flex-col pt-4">
      <p className="pb-1 text-xs font-medium text-[#8f99a7]">{title}</p>
      {rows.map(({ label, count, unit, to }) => (
        <Link key={label} to={to} className="flex items-center gap-2 border-b border-[#f5f6f8] py-2 text-[13px] leading-[19.5px] no-underline last:border-b-0 hover:bg-[#fafbff]">
          <span className="min-w-0 flex-1 text-[#6a7789]">{label}</span>
          <span className={count > 0 ? 'font-semibold text-[#20242d]' : 'text-[#b0b7c3]'}>
            {count} {unit}
          </span>
          <ChevronRight size={14} className="text-[#b0b7c3]" />
        </Link>
      ))}
    </div>
  )
}

/** How many documents stand at each step, in the words of their own menus */
export function RunningCard({ data: { sales, purchases, debit_notes } }: { data: SupplyDashboard }) {
  const orders = (tab: string) => `${routeByLabel['Sales Order']}?${SALES_ORDER_TAB_PARAM}=${tab}`
  return (
    <DashboardCard title="Sedang Berjalan">
      {sales && (
        <Rows
          title="Pesanan customer"
          rows={[
            { label: 'Baru', count: sales.stages.waiting, unit: 'SO', to: orders('waiting') },
            { label: 'Belum Dibayar', count: sales.stages.confirmed, unit: 'SO', to: orders('confirmed') },
            { label: 'Dikerjakan', count: sales.stages.paid, unit: 'SO', to: orders('paid') },
            { label: 'Dalam Pengiriman', count: sales.stages.delivering, unit: 'SO', to: orders('deliveries') },
            { label: 'Barang Diterima, belum lunas', count: sales.stages.unpaid, unit: 'SO', to: routeByLabel['Hutang Piutang'] },
            { label: 'Produksi', count: sales.productions, unit: 'proses', to: routeByLabel.Produksi },
          ]}
        />
      )}
      <Rows
        title="Belanja ke supplier"
        rows={[
          { label: 'Belum Datang', count: purchases.ordered, unit: 'PO', to: routeByLabel['Purchase Order'] },
          { label: 'Datang Sebagian', count: purchases.partial, unit: 'PO', to: routeByLabel['Purchase Order'] },
          // Debit & Credit Note is a menu of the branches that supply other businesses, the same ones that have sales
          ...(sales ? [{ label: 'Debit note belum diganti', count: debit_notes.open, unit: 'DN', to: routeByLabel['Debit & Credit Note'] }] : []),
        ]}
      />
    </DashboardCard>
  )
}
