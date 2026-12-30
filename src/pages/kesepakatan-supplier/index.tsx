import { Ban, CircleCheck, Clock, Tag } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { downloadPublicAgreement, isPublicAgreementMissing, useAnswerPublicAgreement, usePublicAgreement, type PublicAgreement } from '../../api/publicAgreement'
import { AgreementForm } from '../../components/document/AgreementForm'
import DownloadPdfButton from '../../components/document/DownloadPdfButton'
import { DOCUMENT_COLOR } from '../../components/document/documentStyle'
import { DocumentFacts, DocumentHeading, DocumentSection, PublicDocument } from '../../components/document/PublicDocument'
import EvidencePhoto from '../../components/global/EvidencePhoto'
import InfoNote from '../../components/global/InfoNote'
import LoadState from '../../components/toko/LoadState'
import { formatDay } from '../../components/toko/orderStatus'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatDateTime } from '../../utils/date'

const nameOf = ({ kind }: PublicAgreement) => (kind === 'price' ? 'Kesepakatan Harga' : 'Kesepakatan Biaya')

function describe(agreement: PublicAgreement) {
  const { status, seller, change_request, stopped_at, stop_reason, created_at, approved_at, approved_by } = agreement
  if (status === 'cancelled') return { title: 'Kesepakatan dibatalkan', description: stop_reason ?? `Tanyakan ke ${seller.name}.`, icon: Ban, color: DOCUMENT_COLOR.red }
  if (status === 'stopped') return { title: 'Kesepakatan dihentikan', description: `${formatDay(stopped_at!)}: ${stop_reason}`, icon: Ban, color: DOCUMENT_COLOR.amber }
  if (status === 'revising') return { title: 'Permintaan Anda terkirim', description: `"${change_request}" sudah kami teruskan. Tunggu kabar dari ${seller.name}.`, icon: Clock, color: DOCUMENT_COLOR.amber }
  if (status === 'proposed') return { title: nameOf(agreement), description: `Diajukan ${seller.name}, ${formatDay(created_at)}`, icon: Tag, color: DOCUMENT_COLOR.blue }
  return { title: 'Kesepakatan ini sudah resmi', description: `Disetujui ${approved_by}, ${formatDateTime(approved_at!)}`, icon: CircleCheck, color: DOCUMENT_COLOR.green }
}

/** What a supplier opens from WhatsApp: agree to a price for every order, or to a cost it takes on */
export default function SupplierAgreementPage() {
  const { agreementId = '' } = useParams()
  const { data: agreement, isPending, error, refetch } = usePublicAgreement(agreementId)
  return (
    <PublicDocument>
      {agreement ? <Detail agreement={agreement} /> : <LoadState isPending={isPending} isMissing={isPublicAgreementMissing(error)} onRetry={() => void refetch()} subject="Kesepakatan" missingHint="Periksa lagi link-nya, atau tanyakan ke pengirimnya." />}
    </PublicDocument>
  )
}

function Detail({ agreement }: { agreement: PublicAgreement }) {
  const answer = useAnswerPublicAgreement(agreement.id)
  const { kind, seller, supplier, status, version, terms, proof_url } = agreement
  return (
    <>
      <DocumentHeading number={agreement.agreement_no} {...describe(agreement)} />
      <DocumentSection title={nameOf(agreement)}>
        <DocumentFacts facts={terms.map(({ label, value }): [string, string] => [label, value])} />
        {proof_url && <EvidencePhoto url={proof_url} title="Bukti kesepakatan" />}
        <DownloadPdfButton label="Unduh Surat Kesepakatan" onDownload={() => downloadPublicAgreement(agreement)} />
      </DocumentSection>
      {status === 'proposed' && (
        <>
          <InfoNote title="Kalau Anda setuju">
            {kind === 'price'
              ? `Dengan menekan Saya Setuju, harga ini berlaku untuk semua PO dari ${seller.name} selama tanggal di atas.`
              : `Dengan menekan Saya Setuju, biaya ini Anda tanggung untuk PO dari ${seller.name} selama tanggal di atas. ${seller.name} menagihnya lewat debit note beserta buktinya.`}
          </InfoNote>
          <AgreementForm
            contact={supplier.contact}
            placeholder={kind === 'price' ? 'Contoh: harga Bibit Rose Rp 1.450.000' : 'Contoh: paling banyak Rp 150.000 per PO'}
            error={answer.isError ? getApiErrorMessage(answer.error, 'Jawaban gagal dikirim. Silakan coba lagi.') : null}
            isPending={answer.isPending}
            onAnswer={({ name, change }) => answer.mutateAsync({ step: change === null ? 'approve' : 'change-request', name, note: change ?? undefined, version })}
          />
        </>
      )}
    </>
  )
}
