import { Gift } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { downloadBonusReport, type PurchaseBonus } from '../../api/bonusShare'
import { useBusinessTypes } from '../../api/businessType'
import type { PurchaseOrder } from '../../api/purchaseOrder'
import { useAccess } from '../../hooks/useAccess'
import { useActiveBranch } from '../../hooks/useActiveBranch'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { DETAIL_PARAM } from '../../lib/notificationLink'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import DownloadPdfButton from '../document/DownloadPdfButton'
import InfoNote from '../global/InfoNote'
import PanelButton from '../global/PanelButton'
import { CancelShare } from './CancelShare'
import { ShareBonus } from './ShareBonus'
import { groupShares, partAmount, partName } from './shareText'

/** Only a branch that sells in bulk has Sales Orders to share it with */
function useCanShare(order: PurchaseOrder) {
  const { menus } = useAccess()
  const { branches } = useActiveBranch()
  const { suppliesBulk } = useBusinessTypes()
  const branch = branches.find(({ id }) => id === order.company?.id)
  return canOpenMenu(menus, 'Sales Order') && Boolean(branch && suppliesBulk(branch.business_type_id))
}

/** What the supplier gave for free with this order, and which customers got it */
export function BonusSection({ order, bonus }: { order: PurchaseOrder; bonus: PurchaseBonus }) {
  const [isSharing, setIsSharing] = useState(false)
  const canShare = useCanShare(order)
  const { items, discount, shares } = bonus
  const hasRest = discount.rest > 0 || items.some(({ rest }) => rest > 0)

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-sm font-semibold text-[#20242d]">Bonus dari supplier</h3>
      {items.map(({ item_id, name, unit, arrived, shared, rest }) => (
        <Balance key={item_id} title={name} given={['Bonus yang datang', `${formatQuantity(arrived)} ${unit}`]} shared={`${formatQuantity(shared)} ${unit}`} rest={`${formatQuantity(rest)} ${unit}`} />
      ))}
      {discount.amount > 0 && (
        <Balance title="Potongan harga" given={['Potongan dari supplier', formatRupiahWithPrefix(discount.amount)]} shared={formatRupiahWithPrefix(discount.shared)} rest={formatRupiahWithPrefix(discount.amount - discount.shared)} />
      )}
      {canShare && hasRest && (
        <div className="flex">
          <PanelButton icon={<Gift size={18} />} onClick={() => setIsSharing(true)}>
            {shares.length > 0 ? 'Bagikan Lagi' : 'Bagikan ke Customer'}
          </PanelButton>
        </div>
      )}
      {canShare && !hasRest && order.receipts.length === 0 && <InfoNote>Bisa dibagikan ke customer sesudah barangnya datang.</InfoNote>}
      {canShare && hasRest && shares.length === 0 && <InfoNote title="Tidak dibagikan juga boleh">Bonusnya tetap jadi stok sendiri, dan potongannya jadi keuntungan sendiri.</InfoNote>}
      {shares.length > 0 && <SharedWith order={order} shares={shares} canShare={canShare} />}
      {isSharing && <ShareBonus order={order} bonus={bonus} onClose={() => setIsSharing(false)} />}
    </section>
  )
}

function Balance({ title, given: [label, amount], shared, rest }: { title: string; given: [label: string, amount: string]; shared: string; rest: string }) {
  return (
    <dl className="flex flex-col gap-1.5 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <div className="font-semibold break-words text-[#20242d]">{title}</div>
      {[[label, amount], ['Sudah dibagikan', shared]].map(([name, value]) => (
        <div key={name} className="flex justify-between gap-4">
          <dt className="text-[#6a7789]">{name}</dt>
          <dd className="shrink-0 font-semibold text-[#20242d]">{value}</dd>
        </div>
      ))}
      <div className="flex justify-between gap-4 text-sm font-semibold text-[#20242d]">
        <dt>Belum dibagikan</dt>
        <dd className="shrink-0">{rest}</dd>
      </div>
    </dl>
  )
}

function SharedWith({ order, shares, canShare }: { order: PurchaseOrder; shares: PurchaseBonus['shares']; canShare: boolean }) {
  const [cancelling, setCancelling] = useState<PurchaseBonus['shares'][number] | null>(null)
  const isReported = shares.some(({ sales_order }) => sales_order)
  return (
    <>
      <h3 className="pt-2 text-sm font-semibold text-[#20242d]">Sudah dibagikan ke</h3>
      {groupShares(shares).map(({ key, customer, sales_order, parts }) => (
        <div key={key} className="flex flex-col gap-1.5 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
          <p className="font-semibold break-words text-[#20242d]">{customer}</p>
          {sales_order ? (
            <Link to={`${routeByLabel['Sales Order']}?${DETAIL_PARAM}=${sales_order.id}`} className="self-start break-all text-[#4e5bd6] hover:underline">{sales_order.so_no}</Link>
          ) : (
            <p className="text-[#b97855]">Menunggu Sales Order berikutnya</p>
          )}
          {parts.map((part) => (
            <div key={part.id} className="flex items-center justify-between gap-3">
              <span className="min-w-0 flex-1 break-words text-[#6a7789]">{partName(part)}</span>
              <span className="shrink-0 font-semibold text-[#20242d]">{partAmount(part)}</span>
              {canShare && (
                <button type="button" onClick={() => setCancelling(part)} aria-label={`Tarik ${partName(part)} dari ${customer}`} className="-my-1 -mr-2 h-9 shrink-0 px-2 font-semibold text-[#d1293d]">
                  Tarik
                </button>
              )}
            </div>
          ))}
        </div>
      ))}
      {isReported && (
        <>
          <InfoNote title="Supplier menerima laporannya">Isinya nomor SO, nama customer, dan jumlahnya. Harga jual dan nomor WhatsApp customer tidak ikut. Dikirim setiap Senin kalau ada pembagian baru.</InfoNote>
          <DownloadPdfButton label="Unduh Laporan Bonus" onDownload={() => downloadBonusReport(order)} />
        </>
      )}
      {cancelling && <CancelShare orderId={order.id} share={cancelling} onClose={() => setCancelling(null)} />}
    </>
  )
}
