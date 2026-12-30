import { useMutation } from '@tanstack/react-query'
import { Ban, CircleCheck, Clock, ReceiptText, Wallet } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import type { RepaymentMethod } from '../../api/debitNote'
import { downloadSupplierDebitNote, downloadSupplierUsageProof, isSupplierDebitNoteMissing, useAnswerDebitNote, useSupplierDebitNote, type SupplierDebitNote as Note } from '../../api/supplierDebitNote'
import { AgreementForm } from '../../components/document/AgreementForm'
import DownloadPdfButton from '../../components/document/DownloadPdfButton'
import { DOCUMENT_COLOR } from '../../components/document/documentStyle'
import { DocumentFacts, DocumentHeading, DocumentSection, PublicDocument } from '../../components/document/PublicDocument'
import EvidencePhoto from '../../components/global/EvidencePhoto'
import { FormErrorMessage } from '../../components/global/FormDrawer'
import InfoNote from '../../components/global/InfoNote'
import WarningNote from '../../components/global/WarningNote'
import { RepaymentForm } from '../../components/supplier-claim/RepaymentForm'
import LoadState from '../../components/toko/LoadState'
import { formatDay } from '../../components/toko/orderStatus'
import { getApiErrorMessage } from '../../lib/apiError'
import { SUPPLIER_PROMO_PATH } from '../../lib/publicPaths'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime, formatShortMonthDate } from '../../utils/date'
import { formatQuantity } from '../../utils/quantity'

const METHOD_LABEL: Record<RepaymentMethod, string> = { goods: 'Barang', transfer: 'Transfer', offset: 'Potong tagihan' }

const writeClaim = ({ unit }: Note, amount: number, quantity: number | null) => (quantity === null ? formatRupiahWithPrefix(amount) : `${formatQuantity(quantity)} ${unit} gratis`)

function describe(note: Note) {
  const { status, seller, change_request, cancel_reason, paid_at, created_at, payments, pay_by } = note
  if (status === 'cancelled') return { title: 'Klaim dibatalkan', description: cancel_reason ?? `Tanyakan ke ${seller.name}.`, icon: Ban, color: DOCUMENT_COLOR.red }
  if (status === 'revising') return { title: 'Permintaan Anda terkirim', description: `"${change_request}" sudah kami teruskan. Tunggu kabar dari ${seller.name}.`, icon: Clock, color: DOCUMENT_COLOR.amber }
  if (status === 'paid') return { title: 'Klaim ini lunas', description: `Disetujui ${seller.name}, ${formatDateTime(paid_at!)}. Terima kasih.`, icon: CircleCheck, color: DOCUMENT_COLOR.green }
  const title = `Klaim ${writeClaim(note, note.remaining, note.remaining_quantity)}`
  if (status === 'proposed') return { title, description: `Dari ${seller.name}, ${formatDay(created_at)}`, icon: ReceiptText, color: DOCUMENT_COLOR.blue }
  if (payments.some((payment) => payment.status === 'waiting')) return { title: 'Menunggu dicek', description: `Jawaban Anda sudah dikirim ke ${seller.name}. Klaimnya lunas setelah mereka setujui.`, icon: Clock, color: DOCUMENT_COLOR.amber }
  return { title: note.paid_amount > 0 ? title.replace('Klaim', 'Sisa klaim') : title, description: `Sudah Anda setujui. Ganti paling lambat ${formatShortMonthDate(pay_by!)}.`, icon: Wallet, color: DOCUMENT_COLOR.blue }
}

/** What a supplier opens from WhatsApp: check the claim and its proof, agree, then pay it */
export default function SupplierDebitNote() {
  const { noteId = '' } = useParams()
  const { data: note, isPending, error, refetch } = useSupplierDebitNote(noteId)
  return (
    <PublicDocument>
      {note ? <NoteDetail note={note} /> : <LoadState isPending={isPending} isMissing={isSupplierDebitNoteMissing(error)} onRetry={() => void refetch()} subject="Klaim" missingHint="Periksa lagi link-nya, atau tanyakan ke pengirimnya." />}
    </PublicDocument>
  )
}

function NoteDetail({ note }: { note: Note }) {
  const answer = useAnswerDebitNote(note.id)
  const { promo, status, options, quantity, amount, usages, payments, supplier, version } = note
  const lastRejected = options && payments[payments.length - 1]?.status === 'rejected' ? payments[payments.length - 1] : null
  return (
    <>
      <DocumentHeading number={note.note_no} {...describe(note)} />
      {lastRejected && <WarningNote title={`${note.seller.name} belum menyetujui jawaban Anda`}>“{lastRejected.reject_reason}”. Silakan kirim lagi di bawah ini.</WarningNote>}
      {options && <RepaymentForm key={payments.length} note={note} options={options} />}
      <DocumentSection title="Klaim untuk">
        <DocumentFacts
          facts={[
            ['Promo', promo.name],
            ['Surat Promo', promo.promo_no],
            ['Promonya disetujui', `${promo.approved_by}, ${formatDay(promo.approved_at)}`],
            ['Dipakai di', `${usages.length} Sales Order`],
            ['Barang gratis', quantity !== null && `${formatQuantity(quantity)} ${note.unit} ${note.goods_name}`],
            [quantity === null ? 'Jumlah klaim' : 'Kalau diganti uang', formatRupiahWithPrefix(amount)],
          ]}
        />
        <Link to={SUPPLIER_PROMO_PATH.replace(':promoId', promo.id)} className="self-start font-semibold text-[#4e5bd6] hover:underline">Lihat Surat Promo</Link>
      </DocumentSection>
      {usages.length > 0 && <Proofs note={note} />}
      <Payments note={note} />
      {status === 'proposed' && (
        <>
          <InfoNote title="Setelah setuju">Anda memilih sendiri cara menggantinya: {quantity !== null && 'barang, '}transfer, atau dipotong dari tagihan. Buktinya dikirim lewat link ini.</InfoNote>
          <AgreementForm
            contact={supplier.contact}
            placeholder="Contoh: Toko Dahlia belum menerima barangnya"
            error={answer.isError ? getApiErrorMessage(answer.error, 'Jawaban gagal dikirim. Silakan coba lagi.') : null}
            isPending={answer.isPending}
            onAnswer={({ name, change }) => answer.mutateAsync({ step: change === null ? 'approve' : 'change-request', name, note: change ?? undefined, version })}
          />
        </>
      )}
      <DownloadPdfButton label="Unduh Debit Note" onDownload={() => downloadSupplierDebitNote(note)} />
    </>
  )
}

/** Who got the promo, each with a document that has no price in it */
function Proofs({ note }: { note: Note }) {
  const proof = useMutation({ mutationFn: (usage: Note['usages'][number]) => downloadSupplierUsageProof(note, usage) })
  return (
    <DocumentSection title="Bukti pemakaian">
      <ul className="flex flex-col divide-y divide-[#f0f1f5]">
        {note.usages.map((usage) => (
          <li key={usage.id} className="flex justify-between gap-4 py-2.5 first:pt-0 last:pb-0">
            <span className="min-w-0 break-words text-[#6a7789]">
              <span className="block font-semibold text-[#20242d]">{usage.customer}</span>
              {usage.so_no}
              <span className="block">{formatQuantity(usage.bought_quantity)} {note.bought_unit}{usage.received_at && `, diterima ${formatDay(usage.received_at)}`}</span>
            </span>
            <span className="flex shrink-0 flex-col items-end">
              <span className="font-semibold text-[#20242d]">{writeClaim(note, usage.amount, note.quantity === null ? null : usage.quantity)}</span>
              <button type="button" disabled={proof.isPending} onClick={() => proof.mutate(usage)} className="font-semibold text-[#4e5bd6] hover:underline disabled:opacity-60">
                {proof.isPending && proof.variables.id === usage.id ? 'Mengunduh...' : 'Unduh bukti'}
              </button>
            </span>
          </li>
        ))}
      </ul>
      <FormErrorMessage message={proof.isError ? 'Bukti gagal diunduh. Silakan coba lagi.' : null} />
    </DocumentSection>
  )
}

const PAYMENT_STATUS = { waiting: 'Menunggu dicek', accepted: 'Disetujui', rejected: 'Tidak sesuai' }

function Payments({ note }: { note: Note }) {
  if (note.payments.length === 0) return null
  return (
    <DocumentSection title="Penggantian">
      {note.payments.map(({ id, method, status, amount, quantity, accepted_amount, accepted_quantity, sent_on, sent_by, po_no, proof_url, reject_reason }) => (
        <div key={id} className="flex flex-col gap-2 border-b border-[#f0f1f5] pb-3 last:border-b-0 last:pb-0">
          <DocumentFacts
            facts={[
              [METHOD_LABEL[method], method === 'goods' ? `${formatQuantity(accepted_quantity ?? quantity ?? 0)} ${note.unit}` : formatRupiahWithPrefix(accepted_amount ?? amount)],
              ['Dipotong dari', po_no],
              ['Dikirim', `${sent_by}, ${formatShortMonthDate(sent_on)}`],
              ['Status', PAYMENT_STATUS[status]],
              ['Alasan', reject_reason],
            ]}
          />
          {proof_url && <EvidencePhoto url={proof_url} title="Bukti" />}
        </div>
      ))}
    </DocumentSection>
  )
}
