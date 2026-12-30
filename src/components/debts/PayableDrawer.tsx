import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { payableOptions, type OpenNote } from '../../api/debt'
import type { DebitNoteDetail } from '../../api/debitNote'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM } from '../../lib/notificationLink'
import { formatRupiahWithPrefix } from '../../utils/currency'
import DrawerPanel from '../global/DrawerPanel'
import InfoNote from '../global/InfoNote'
import MoneySummary from '../global/MoneySummary'
import PanelButton from '../global/PanelButton'
import { PayPurchaseOrder } from '../purchase-order/PayPurchaseOrder'
import { CheckDeduction } from './CheckDeduction'
import { billRows } from './payable'
import { SettledNotes } from './SettledNotes'
import { UnansweredNotes } from './UnansweredNotes'

const TITLE = 'Bayar Hutang'

/** One bill of a supplier: why it is this much, which debit notes can still lower it, and then paying it */
export function PayableDrawer({ orderId, onClose }: { orderId: string; onClose: () => void }) {
  const { data, isError } = useQuery(payableOptions(orderId))
  const { menus } = useAccess()
  const [isPaying, setIsPaying] = useState(false)
  // Approved here, so the user sees what it did before paying
  const [settled, setSettled] = useState<DebitNoteDetail[]>([])
  const canPay = canOpenMenu(menus, 'Purchase Order')

  if (!data) {
    return (
      <DrawerPanel open onClose={onClose} title={TITLE}>
        <p className="py-14 text-center text-sm text-[#6a7789]">{isError ? 'Hutang gagal dimuat. Silakan coba lagi.' : 'Memuat hutang...'}</p>
      </DrawerPanel>
    )
  }

  const { order, deductions, debit_notes } = data
  const checking = debit_notes.filter(({ state }) => state === 'checking')
  const unanswered = debit_notes.filter(({ state }) => state === 'unanswered')
  const isOpen = order.remaining > 0 && order.status !== 'cancelled'
  if (canPay && isOpen && (isPaying || debit_notes.length === 0)) return <PayPurchaseOrder order={order} deductions={deductions} settled={settled} onClose={onClose} />

  return (
    <DrawerPanel
      open
      onClose={onClose}
      title={TITLE}
      description={`${order.po_no}, ${order.supplier_name}`}
      footer={
        canPay && isOpen ? (
          <PanelButton isOutlined onClick={() => setIsPaying(true)}>{checking.length === 0 ? 'Tetap Bayar' : 'Bayar'} {formatRupiahWithPrefix(order.due_now)}</PanelButton>
        ) : undefined
      }
    >
      <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
        <MoneySummary title="Kenapa sisanya segini?" rows={billRows(data)} total={['Sisa hutang', order.remaining]} />
        <SettledNotes notes={settled} />
        {checking.map((note: OpenNote) => <CheckDeduction key={note.id} note={note} canDecide={canOpenMenu(menus, 'Debit & Credit Note')} onSettled={(result) => setSettled((notes) => [...notes, result])} />)}
        {checking.length > 0 && <InfoNote title="Cek potongannya dulu">Sesudah disetujui, sisa hutangnya langsung berkurang.</InfoNote>}
        {unanswered.length > 0 && <UnansweredNotes notes={unanswered} canRemind={canOpenMenu(menus, 'Debit & Credit Note')} />}
        {!canPay && isOpen && <InfoNote>Hutang dibayar oleh yang punya akses menu Purchase Order.</InfoNote>}
        {canPay && <Link to={`${routeByLabel['Purchase Order']}?${DETAIL_PARAM}=${order.id}`} className="self-center text-[13px] font-semibold text-[#4e5bd6] hover:underline">Lihat PO</Link>}
      </div>
    </DrawerPanel>
  )
}
