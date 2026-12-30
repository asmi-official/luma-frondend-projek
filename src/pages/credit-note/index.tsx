import { Ban, CircleCheck, Clock, ReceiptText, Wallet } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { downloadPublicCredit, isPublicCreditMissing, useApproveCredit, usePublicCredit, useRequestCreditChange, type PublicCredit } from '../../api/creditNote'
import { ApprovalForm } from '../../components/document/ApprovalForm'
import DownloadPdfButton from '../../components/document/DownloadPdfButton'
import { DOCUMENT_COLOR } from '../../components/document/documentStyle'
import { DocumentFacts, DocumentHeading, DocumentSection, PublicDocument } from '../../components/document/PublicDocument'
import EvidencePhoto from '../../components/global/EvidencePhoto'
import InfoNote from '../../components/global/InfoNote'
import LoadState from '../../components/toko/LoadState'
import { formatDay } from '../../components/toko/orderStatus'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'
import { formatQuantity } from '../../utils/quantity'

const rp = formatRupiahWithPrefix

function describe(note: PublicCredit) {
  const { status, seller, change_request, cancel_reason, approved_at, amount } = note
  if (status === 'cancelled') return { title: 'Credit note dibatalkan', description: cancel_reason ?? `Tanyakan ke ${seller.name}.`, icon: Ban, color: DOCUMENT_COLOR.red }
  if (status === 'revising') return { title: 'Permintaan Anda terkirim', description: `"${change_request}" sudah kami teruskan. Tunggu kabar dari ${seller.name}.`, icon: Clock, color: DOCUMENT_COLOR.amber }
  if (status === 'proposed') return { title: `Potongan ${rp(amount)}`, description: `Dari ${seller.name}, ${formatDay(note.created_at)}`, icon: ReceiptText, color: DOCUMENT_COLOR.blue }
  if (status === 'transfer') return { title: `${rp(note.transfer_amount)} akan ditransfer`, description: `Sudah Anda setujui ${formatDateTime(approved_at!)}. ${seller.name} mentransfer ke rekening Anda.`, icon: Wallet, color: DOCUMENT_COLOR.blue }
  return { title: 'Potongan sudah berlaku', description: `Disetujui ${note.approved_by}, ${formatDateTime(approved_at!)}.`, icon: CircleCheck, color: DOCUMENT_COLOR.green }
}

/** What a customer opens from WhatsApp: why they get money off, what their bill becomes, then agree */
export default function CustomerCreditNote() {
  const { noteId = '' } = useParams()
  const { data: note, isPending, error, refetch } = usePublicCredit(noteId)
  return (
    <PublicDocument>
      {note ? <NoteDetail note={note} /> : <LoadState isPending={isPending} isMissing={isPublicCreditMissing(error)} onRetry={() => void refetch()} subject="Credit note" missingHint="Periksa lagi link-nya, atau tanyakan ke pengirimnya." />}
    </PublicDocument>
  )
}

function NoteDetail({ note }: { note: PublicCredit }) {
  const approve = useApproveCredit(note)
  const change = useRequestCreditChange(note)
  return (
    <>
      <DocumentHeading number={note.note_no} {...describe(note)} />
      <Reason note={note} />
      <Result note={note} />
      {note.status === 'proposed' && (
        <>
          <InfoNote title="Hanya uang">Barang yang sudah Anda terima tidak berubah. Potongan ini mengurangi tagihan{note.balance_amount > 0 ? ', dan sisanya tersimpan untuk pesanan berikutnya' : ''}.</InfoNote>
          <ApprovalForm approve={approve} change={change} needsAccount={note.needs_account} accountLabel="Rekening untuk menerima transfer" notePlaceholder="Contoh: potongannya Rp 250.000" />
        </>
      )}
      {note.transfer_proof_url && <EvidencePhoto url={note.transfer_proof_url} title="Bukti transfer" />}
      <DownloadPdfButton label="Unduh Credit Note" onDownload={() => downloadPublicCredit(note)} />
    </>
  )
}

function Reason({ note }: { note: PublicCredit }) {
  return (
    <DocumentSection title="Kenapa dapat potongan">
      <DocumentFacts facts={[['Alasan', note.type_label], ['Pesanan', note.sales_order.so_no], ['Penjelasan', note.description]]} />
      {note.items.map((item) => (
        <div key={item.sales_order_item_id} className="flex flex-col gap-1 border-t border-[#f0f1f5] pt-3">
          <span className="font-semibold text-[#20242d]">{item.name}, {formatQuantity(item.quantity)} {item.unit}</span>
          <DocumentFacts facts={[['Harga di invoice', rp(item.billed_price)], ['Harga yang benar', rp(item.correct_price)], ['Potongan', rp(item.amount)]]} />
        </div>
      ))}
    </DocumentSection>
  )
}

/** Before agreeing: what will happen. After: what happened */
function Result({ note }: { note: PublicCredit }) {
  const { bill, bill_amount, balance_amount, transfer_amount, refund_account, rest_balance, status } = note
  const isWaiting = status === 'proposed' || status === 'revising'
  return (
    <DocumentSection title={isWaiting ? 'Kalau Anda setuju' : 'Yang sudah terjadi'}>
      <DocumentFacts
        facts={[
          ...(bill.before !== null && bill.before > 0 ? [['Tagihan sebelumnya', rp(bill.before)] as [string, string]] : []),
          ...(bill_amount > 0 ? [['Tagihan dipotong', `- ${rp(bill_amount)}`] as [string, string], [isWaiting ? 'Jadi' : 'Sisa tagihan', rp(bill.after)] as [string, string]] : []),
          ...(balance_amount > 0 ? [['Disimpan jadi saldo', isWaiting ? rp(balance_amount) : `${rp(balance_amount)}, sisa ${rp(rest_balance)}`] as [string, string]] : []),
          ...(transfer_amount > 0 ? [['Ditransfer ke Anda', rp(transfer_amount)] as [string, string]] : []),
          ['Rekening', refund_account],
        ]}
      />
    </DocumentSection>
  )
}
