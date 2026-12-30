import type { SupplyDashboard } from '../../../api/supplyDashboard'
import type { PeriodSelection } from '../../../utils/period'
import { formatRupiahWithPrefix } from '../../../utils/currency'
import AccentSummaryCard from '../../global/AccentSummaryCard'
import { CashCard } from './CashCard'
import { OrderSalesCard } from './OrderSalesCard'
import { RunningCard } from './RunningCard'
import { TasksCard } from './TasksCard'

const warning = (text: string) => <span className="font-semibold text-[#c83e50]">{text}</span>

function SummaryCards({ data: { sales, payables, purchases } }: { data: SupplyDashboard }) {
  return (
    <div className={`grid grid-cols-2 gap-3 sm:gap-4 ${sales ? 'xl:grid-cols-4' : ''}`}>
      {sales && (
        <>
          <AccentSummaryCard
            label="Piutang"
            value={formatRupiahWithPrefix(sales.receivables.total)}
            accentColor="#8792ff"
            description={sales.receivables.late > 0 ? warning(`${formatRupiahWithPrefix(sales.receivables.late)} telat`) : 'Tidak ada yang telat'}
          />
          <AccentSummaryCard
            label="Pesanan Berjalan"
            value={`${sales.running.count} SO`}
            accentColor="#87ffe3"
            description={`Senilai ${formatRupiahWithPrefix(sales.running.amount)}`}
          />
        </>
      )}
      <AccentSummaryCard
        label="Hutang"
        value={formatRupiahWithPrefix(payables.total)}
        accentColor="#ffd187"
        description={payables.late > 0 ? warning(`${formatRupiahWithPrefix(payables.late)} telat`) : `${formatRupiahWithPrefix(payables.due_soon)} minggu ini`}
      />
      <AccentSummaryCard
        label="PO Belum Lengkap"
        value={`${purchases.open} PO`}
        accentColor="#f587ff"
        description={purchases.late > 0 ? warning(`${purchases.late} lewat tanggal`) : 'Belum ada yang telat'}
      />
    </div>
  )
}

type SupplyContentProps = { data: SupplyDashboard; period: PeriodSelection; onPeriodChange: (period: PeriodSelection) => void }

/** The Supply Chain tab: how it stands now, what to do about it, and the paid Sales Orders of a period */
export function SupplyContent({ data, period, onPeriodChange }: SupplyContentProps) {
  return (
    <>
      <SummaryCards data={data} />
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <TasksCard tasks={data.tasks} />
        <RunningCard data={data} />
      </div>
      <div className={`grid grid-cols-1 items-start gap-4 ${data.sales ? 'xl:grid-cols-2' : ''}`}>
        <CashCard cash={data.cash} hasSales={data.sales !== null} />
        {data.sales && <OrderSalesCard sales={data.sales} period={period} onPeriodChange={onPeriodChange} />}
      </div>
    </>
  )
}
