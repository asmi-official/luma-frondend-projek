import { Ban, ChartColumn, CircleCheck, Clock, Gift } from 'lucide-react'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { downloadSupplierPromoLetter, downloadSupplierPromoReport, isSupplierPromoMissing, useAnswerSupplierPromo, useSupplierPromo, type SupplierPromo as Promo } from '../../api/supplierPromo'
import { AgreementForm } from '../../components/document/AgreementForm'
import DownloadPdfButton from '../../components/document/DownloadPdfButton'
import { DOCUMENT_COLOR } from '../../components/document/documentStyle'
import { DocumentFacts, DocumentHeading, DocumentSection, PublicDocument } from '../../components/document/PublicDocument'
import InfoNote from '../../components/global/InfoNote'
import ReasonForm from '../../components/global/ReasonForm'
import LoadState from '../../components/toko/LoadState'
import { formatDay } from '../../components/toko/orderStatus'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'
import { formatQuantity } from '../../utils/quantity'

const write = ({ form, free_unit }: Promo, value: number) => (form === 'goods' ? `${formatQuantity(value)} ${free_unit} gratis` : formatRupiahWithPrefix(value))

function describe(promo: Promo) {
  const { status, seller, supplier, change_request, stopped_at, stop_reason, report, period } = promo
  if (status === 'cancelled') return { title: 'Promo dibatalkan', description: stop_reason ?? `Tanyakan ke ${seller.name}.`, icon: Ban, color: DOCUMENT_COLOR.red }
  if (status === 'revising') return { title: 'Permintaan Anda terkirim', description: `"${change_request}" sudah kami teruskan. Tunggu kabar dari ${seller.name}.`, icon: Clock, color: DOCUMENT_COLOR.amber }
  if (status === 'proposed') return { title: 'Setujui promo ini?', description: `Diajukan ${seller.name} untuk ditanggung ${supplier.name}`, icon: Gift, color: DOCUMENT_COLOR.blue }
  if (status === 'stopped') return { title: 'Promo dihentikan', description: `${formatDay(stopped_at!)}: ${stop_reason}. Yang sudah dipakai tetap bisa diklaim.`, icon: Ban, color: DOCUMENT_COLOR.amber }
  if (report.spent === 0) return { title: 'Promo ini sudah resmi', description: `Disetujui ${promo.approved_by}, ${formatDateTime(promo.approved_at!)}`, icon: CircleCheck, color: DOCUMENT_COLOR.green }
  const limit = report.rest === null ? 'Tanpa batas' : `Dari limit ${write(promo, report.spent + report.rest)}`
  return { title: `Terpakai ${write(promo, report.spent)}`, description: period === 'ended' ? `${limit}, masa promo selesai` : limit, icon: ChartColumn, color: DOCUMENT_COLOR.blue }
}

/** What a supplier opens from WhatsApp: agree to pay for a promo, then see who uses it */
export default function SupplierPromo() {
  const { promoId = '' } = useParams()
  const { data: promo, isPending, error, refetch } = useSupplierPromo(promoId)
  return (
    <PublicDocument>
      {promo ? <PromoDetail promo={promo} /> : <LoadState isPending={isPending} isMissing={isSupplierPromoMissing(error)} onRetry={() => void refetch()} subject="Promo" missingHint="Periksa lagi link-nya, atau tanyakan ke pengirimnya." />}
    </PublicDocument>
  )
}

function PromoDetail({ promo }: { promo: Promo }) {
  const [isStopping, setIsStopping] = useState(false)
  const answer = useAnswerSupplierPromo(promo.id)
  const { name, version, status, approved_at, approved_by, terms, usages, supplier } = promo
  const isRunning = status === 'active' && promo.period !== 'ended'

  return (
    <>
      <DocumentHeading number={promo.promo_no} {...describe(promo)} />
      {approved_at && <PromoReport promo={promo} />}
      <DocumentSection title={name}>
        <DocumentFacts facts={[...terms.map(({ label, value }): [string, string] => [label, value]), ['Disetujui', approved_at && `${approved_by}, ${formatDateTime(approved_at)}`]]} />
        <DownloadPdfButton label="Unduh Surat Promo" onDownload={() => downloadSupplierPromoLetter(promo)} />
      </DocumentSection>
      {status === 'proposed' && (
        <>
          <InfoNote title="Kalau Anda setuju">
            Isinya terkunci, dan promo ini mulai dipakai sesuai tanggalnya. Pemakaiannya bisa Anda lihat di link ini, lalu ditagihkan lewat debit note.
          </InfoNote>
          <AgreementForm
            contact={supplier.contact}
            placeholder="Contoh: limitnya cukup Rp 1.000.000"
            error={answer.isError ? getApiErrorMessage(answer.error, 'Jawaban gagal dikirim. Silakan coba lagi.') : null}
            isPending={answer.isPending}
            onAnswer={({ name: by, change }) => answer.mutateAsync({ step: change === null ? 'approve' : 'change-request', name: by, note: change ?? undefined, version })}
          />
        </>
      )}
      {isRunning && (
        <button type="button" onClick={() => setIsStopping(true)} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
          Hentikan Promo
        </button>
      )}
      {isStopping && (
        <ReasonForm
          title="Hentikan Promo Ini?"
          subtitle={name}
          submitLabel="Ya, Hentikan"
          placeholder="Contoh: anggaran promonya habis"
          hint={usages.length > 0 ? 'Tidak dipakai lagi untuk pesanan baru. Pesanan yang sudah memakainya tetap Anda tanggung.' : 'Tidak dipakai lagi untuk pesanan baru.'}
          onSend={(note) => answer.mutateAsync({ step: 'stop', name: approved_by ?? supplier.contact, note, version })}
          onClose={() => setIsStopping(false)}
        />
      )}
    </>
  )
}

/** Who used it. The selling price and the contact details of the customers are never here */
function PromoReport({ promo }: { promo: Promo }) {
  return (
    <DocumentSection title="Dipakai siapa saja">
      {promo.usages.length === 0 && <p className="text-[#6a7789]">Belum ada yang memakai. Link ini selalu berisi data terbaru.</p>}
      {promo.usages.length > 0 && (
        <>
          <ul className="flex flex-col divide-y divide-[#f0f1f5]">
            {promo.usages.map((usage) => (
              <li key={usage.id} className="flex justify-between gap-4 py-2.5 first:pt-0">
                <span className="min-w-0 break-words text-[#6a7789]">
                  <span className="block font-semibold text-[#20242d]">{usage.customer}</span>
                  {usage.so_no}
                  <span className="block">{formatDay(usage.used_at)}, {formatQuantity(usage.bought_quantity)} {promo.unit}</span>
                </span>
                <span className="shrink-0 text-right font-semibold text-[#20242d]">{write(promo, usage.discount ?? usage.free_quantity ?? 0)}</span>
              </li>
            ))}
          </ul>
          <DownloadPdfButton label="Unduh Laporan" onDownload={() => downloadSupplierPromoReport(promo)} />
          <p className="text-[#6a7789]">Link ini selalu berisi data terbaru. Ringkasannya dikirim ke WhatsApp Anda setiap Senin kalau ada pemakaian baru.</p>
        </>
      )}
    </DocumentSection>
  )
}
