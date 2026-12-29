import type { ReturnDocument } from '../../api/returnOrder'
import { formatRupiahWithPrefix } from '../../utils/currency'
import DocumentRecord from '../global/DocumentRecord'
import EvidencePhoto from '../global/EvidencePhoto'
import { cashOf } from './returnStatus'

/** Who did what, on both sides */
export function ReturnRecord({ order, otherParty }: { order: ReturnDocument; otherParty: string }) {
  const { approved_by, approval_recorded_by } = order
  const approver = approved_by && `${approved_by} (${otherParty}) ${approval_recorded_by ? `dicatat ${approval_recorded_by}` : 'lewat link'}`
  return (
    <DocumentRecord
      steps={[
        { label: 'Dibuat', by: order.issued_by, at: order.created_at },
        { label: 'Disetujui', by: approver, at: order.approved_at },
        { label: 'Diselesaikan', by: order.finished_by, at: order.finished_at },
        { label: 'Dibatalkan', by: order.cancelled_by, at: order.cancelled_at },
      ]}
      reason={order.cancel_reason}
    />
  )
}

/** The money that went back, once its proof is saved */
export function RefundProof({ order, label, title }: { order: ReturnDocument; label: string; title: string }) {
  if (!order.refund_proof_url) return null
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[#ebedf1] p-4">
      <h3 className="flex justify-between gap-3 text-sm font-semibold text-[#20242d]">
        <span>{label}</span>
        <span>{formatRupiahWithPrefix(cashOf(order))}</span>
      </h3>
      <EvidencePhoto url={order.refund_proof_url} title={title} />
    </section>
  )
}
