import { downloadSupplierBonusReport, type SupplierOrder } from '../../api/supplierOrder'
import { partAmount, partName } from '../bonus-share/shareText'
import DownloadPdfButton from '../document/DownloadPdfButton'
import { DocumentSection } from '../document/PublicDocument'
import { formatDay } from '../toko/orderStatus'

/** Where the free goods and the discount of the supplier went */
export function BonusReport({ order }: { order: SupplierOrder }) {
  return (
    <DocumentSection title="Bonus Anda sudah dibagikan">
      <ul className="flex flex-col divide-y divide-[#f0f1f5]">
        {order.bonus_report.map((row) => (
          <li key={row.id} className="flex justify-between gap-4 py-2.5 first:pt-0">
            <span className="min-w-0 break-words text-[#6a7789]">
              <span className="block font-semibold text-[#20242d]">{row.customer}</span>
              {row.so_no}
              <span className="block">{formatDay(row.shared_at)}</span>
            </span>
            <span className="shrink-0 text-right font-semibold text-[#20242d]">
              {partAmount(row)}
              <span className="block font-normal text-[#6a7789]">{partName(row)}</span>
            </span>
          </li>
        ))}
      </ul>
      <DownloadPdfButton label="Unduh Laporan" onDownload={() => downloadSupplierBonusReport(order)} />
      <p className="text-[#6a7789]">Link ini selalu berisi data terbaru. Ringkasannya dikirim ke WhatsApp Anda setiap Senin kalau ada pembagian baru.</p>
    </DocumentSection>
  )
}
