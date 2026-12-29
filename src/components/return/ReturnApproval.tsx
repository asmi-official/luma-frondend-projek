import { MessageSquareText, Pencil, Send } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import type { ReturnDocument } from '../../api/returnOrder'
import { useChangingMutation } from '../../hooks/useChangingMutation'
import { getApiErrorMessage } from '../../lib/apiError'
import { returnApprovalUrl } from '../../lib/publicPaths'
import { formatDateTime } from '../../utils/date'
import DocumentHolders from '../document/DocumentHolders'
import DownloadPdfButton from '../document/DownloadPdfButton'
import CopyButton from '../global/CopyButton'
import EvidencePhoto from '../global/EvidencePhoto'
import { FormErrorMessage } from '../global/FormDrawer'
import PanelButton from '../global/PanelButton'
import { RecordApproval } from './RecordApproval'
import { ReviseReturn } from './ReviseReturn'
import type { ReturnApprovalContext, ReturnParty } from './returnParty'

type ReturnApprovalProps<T extends ReturnDocument> = { order: T; context: ReturnApprovalContext<T> }

/** The document both sides hold: first until the other one agrees, then as the official one */
export function ReturnApproval<T extends ReturnDocument>({ order, context }: ReturnApprovalProps<T>) {
  const resend = useChangingMutation(context.changes, context.api.resend)
  const { party } = context
  const isWaiting = order.status === 'proposed' || order.status === 'revising'
  const resendButton = (
    <div className="flex items-center gap-3">
      <PanelButton isOutlined icon={<Send size={18} />} onClick={() => resend.mutate(order.id)} disabled={resend.isPending}>
        {resend.isPending ? 'Mengirim...' : order.document_sent_at ? 'Kirim Ulang' : 'Kirim ke WhatsApp'}
      </PanelButton>
      <CopyButton value={returnApprovalUrl(order.id)} label="link persetujuan" />
    </div>
  )
  const problem = <FormErrorMessage message={resend.isError ? getApiErrorMessage(resend.error, 'Dokumen gagal dikirim. Silakan coba lagi.') : null} />

  if (order.status === 'cancelled') return null
  if (isWaiting) {
    return (
      <WaitingCard order={order} context={context}>
        {problem}
        {order.status === 'proposed' && resendButton}
      </WaitingCard>
    )
  }
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
      <h3 className="text-sm font-semibold text-[#20242d]">Dokumen resmi</h3>
      <DocumentHolders
        holders={[
          { name: order.company?.company_name ?? 'Usaha Anda', note: 'Tersimpan di menu Return', hasDocument: true },
          { name: party.name, note: describeSent(order, party), hasDocument: order.document_sent_at !== null },
        ]}
      />
      <DownloadPdfButton label="Unduh PDF Resmi" onDownload={() => context.api.download(order)} />
      {problem}
      {resendButton}
      {order.approval_proof_url && <EvidencePhoto url={order.approval_proof_url} title="Bukti persetujuan" />}
    </section>
  )
}

const describeSent = ({ document_sent_at }: ReturnDocument, { phone }: ReturnParty) =>
  document_sent_at ? `Terkirim ke WhatsApp ${phone}, ${formatDateTime(document_sent_at)}` : 'Belum terkirim. Hubungkan WhatsApp usaha di Metode Pembayaran, atau salin link-nya.'

function WaitingCard<T extends ReturnDocument>({ order, context, children }: ReturnApprovalProps<T> & { children: ReactNode }) {
  const [step, setStep] = useState<'revise' | 'record' | null>(null)
  const revise = useChangingMutation(context.changes, context.api.revise)
  const record = useChangingMutation(context.changes, context.api.record)
  const { party, api } = context
  const role = party.role.toLowerCase()
  const isRevising = order.status === 'revising'
  const request = order.history[order.history.length - 1]

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#4e5bd6] p-4 text-[13px] leading-[1.5]">
      <h3 className="text-sm font-semibold text-[#20242d]">Belum resmi</h3>
      {isRevising ? (
        <div className="flex gap-2.5 rounded-lg border border-[#f1d8c5] bg-[#fff4e8] px-3 py-2.5 text-[#8a5a3c]">
          <MessageSquareText size={16} className="mt-0.5 shrink-0" />
          <span className="min-w-0 break-words">
            <b className="block font-semibold">
              {request.by}, {formatDateTime(request.at)}
            </b>
            {request.text}
          </span>
        </div>
      ) : (
        <p className="break-words text-[#6a7789]">
          {describeSent(order, party)}
          {order.document_sent_at && `. Tunggu ${role} setuju dulu sebelum ada uang atau barang yang berpindah.`}
        </p>
      )}
      {children}
      <div className="flex">
        <PanelButton isOutlined={!isRevising} icon={<Pencil size={17} />} onClick={() => setStep('revise')}>
          Ubah Jumlah
        </PanelButton>
      </div>
      {!isRevising && (
        <>
          <DownloadPdfButton label="Unduh PDF Usulan" onDownload={() => api.download(order)} />
          <button type="button" onClick={() => setStep('record')} className="min-h-9 text-center font-semibold text-[#4e5bd6]">
            {party.role} setuju lewat chat? Catat di sini
          </button>
        </>
      )}
      {step === 'revise' && <ReviseReturn order={order} context={context} send={revise} onClose={() => setStep(null)} />}
      {step === 'record' && <RecordApproval order={order} party={party} send={record} onClose={() => setStep(null)} />}
    </section>
  )
}
