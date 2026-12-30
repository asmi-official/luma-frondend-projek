import { Banknote, Camera, Factory, FileInput, HandCoins, PackageSearch, ReceiptText, ShoppingBag, Truck, Wallet, type LucideIcon } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { SupplyTask, SupplyTaskKind } from '../../../api/supplyDashboard'
import { routeByLabel } from '../../../lib/menuAccess'
import { PAYABLE_TYPE, TAB_PARAM } from '../../../lib/notificationLink'
import { formatRupiahWithPrefix } from '../../../utils/currency'
import { SALES_ORDER_TAB_PARAM } from '../../sales-order/tabParam'
import { DashboardCard } from '../DashboardCard'

const FIRST_TASKS = 5
const URGENT = 'bg-[#fdedef] text-[#c83e50]'
const WAITING = 'bg-[#fef3e2] text-[#e08a00]'

const PAYABLES = `${routeByLabel['Hutang Piutang']}?${TAB_PARAM}=${PAYABLE_TYPE}`
const orders = (tab: string) => `${routeByLabel['Sales Order']}?${SALES_ORDER_TAB_PARAM}=${tab}`

const TASKS: Record<SupplyTaskKind, { title: (count: number) => string; action: string; to: string; icon: LucideIcon; tone: string }> = {
  late_receivable: { title: (n) => `${n} tagihan customer telat dibayar`, action: 'Tagih', to: routeByLabel['Hutang Piutang'], icon: HandCoins, tone: URGENT },
  late_purchase: { title: (n) => `${n} PO belum datang, lewat tanggalnya`, action: 'Lihat PO', to: routeByLabel['Purchase Order'], icon: ShoppingBag, tone: URGENT },
  stock_short: { title: (n) => `Stok kurang untuk ${n} pesanan`, action: 'Produksi', to: routeByLabel.Produksi, icon: Factory, tone: URGENT },
  late_payable: { title: (n) => `${n} hutang ke supplier telat dibayar`, action: 'Bayar', to: PAYABLES, icon: Wallet, tone: URGENT },
  due_payable: { title: (n) => `${n} hutang jatuh tempo minggu ini`, action: 'Bayar', to: PAYABLES, icon: Banknote, tone: WAITING },
  check_transfer: { title: (n) => `${n} bukti transfer menunggu dicek`, action: 'Cek Bukti', to: orders('confirmed'), icon: PackageSearch, tone: WAITING },
  check_receipt: { title: (n) => `${n} foto surat jalan menunggu dicek`, action: 'Cek Foto', to: orders('deliveries'), icon: Camera, tone: WAITING },
  new_order: { title: (n) => `${n} pesanan baru belum dijawab`, action: 'Jawab', to: orders('waiting'), icon: FileInput, tone: WAITING },
  missing_proof: { title: (n) => `${n} kiriman belum ada bukti terima`, action: 'Lihat DO', to: orders('deliveries'), icon: Truck, tone: WAITING },
  check_debit_note: { title: (n) => `${n} penggantian supplier menunggu dicek`, action: 'Cek', to: routeByLabel['Debit & Credit Note'], icon: ReceiptText, tone: WAITING },
}

/** The work of today over all Supply Chain menus, each row opening the menu where it is done */
export function TasksCard({ tasks }: { tasks: SupplyTask[] }) {
  const [isOpen, setIsOpen] = useState(false)
  const shown = isOpen ? tasks : tasks.slice(0, FIRST_TASKS)

  return (
    <DashboardCard title="Perlu Ditindak" titleSuffix={tasks.length > 0 ? `(${tasks.length})` : undefined} subtitle="Yang paling mendesak di atas">
      {tasks.length === 0 && <p className="py-8 text-center text-[13px] text-[#8f99a7]">Aman, tidak ada yang perlu ditindak sekarang</p>}
      <ul className="flex flex-col pt-2">
        {shown.map(({ kind, count, amount, detail }) => {
          const { title, action, to, icon: Icon, tone } = TASKS[kind]
          return (
            <li key={kind} className="border-b border-[#f5f6f8] last:border-b-0">
              <Link to={to} className="flex items-center gap-3 rounded-xl py-3 no-underline hover:bg-[#fafbff]">
                <span className={`flex size-9 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                  <Icon size={18} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm leading-[21px] font-semibold text-[#20242d]">{title(count)}</span>
                  <span className="text-[13px] leading-[19.5px] text-[#6a7789]">
                    {amount !== null && <b className="font-semibold text-[#20242d]">{formatRupiahWithPrefix(amount)}</b>}
                    {amount !== null && ', '}
                    {detail}
                  </span>
                </span>
                <span className="shrink-0 rounded-lg bg-[#edeffb] px-3 py-1.5 text-xs font-semibold text-[#4e5bd6]">{action}</span>
              </Link>
            </li>
          )
        })}
      </ul>
      {tasks.length > FIRST_TASKS && (
        <button type="button" onClick={() => setIsOpen(!isOpen)} className="self-start pt-2 text-[13px] font-semibold text-[#4e5bd6]">
          {isOpen ? 'Tampilkan lebih sedikit' : `Tampilkan ${tasks.length - FIRST_TASKS} lainnya`}
        </button>
      )}
    </DashboardCard>
  )
}
