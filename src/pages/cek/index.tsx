import { CircleX, Clock, ShieldCheck } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { isDocumentUnknown, useDocumentCheck, type DocumentCheck as Check } from '../../api/documentCheck'
import logo from '../../assets/logo.svg'
import LoadState from '../../components/toko/LoadState'
import { formatNumber, formatRupiahWithPrefix } from '../../utils/currency'
import { formatDateTime } from '../../utils/date'

const STATES = {
  official: { icon: ShieldCheck, color: 'text-[#149042]', description: 'Ini isi aslinya di Luma' },
  pending: { icon: Clock, color: 'text-[#b5650a]', description: 'Ini isi aslinya di Luma' },
  cancelled: { icon: CircleX, color: 'text-[#d1293d]', description: 'Jangan dipakai lagi' },
}

/** Opened by scanning the QR code on a document, by anyone who holds it */
export default function DocumentCheck() {
  const { kind = '', code = '' } = useParams()
  const { data: check, isPending, error, refetch } = useDocumentCheck(kind, code)

  return (
    <main className="min-h-dvh bg-[#f7f8fc] px-4 py-6">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-4">
        {check ? (
          <CheckResult check={check} />
        ) : (
          <LoadState isPending={isPending} isMissing={isDocumentUnknown(error)} onRetry={() => void refetch()} subject="Dokumen" missingHint="Dokumen ini tidak tercatat di Luma. Tanyakan ke pihak yang memberikannya." />
        )}
        <img src={logo} alt="Luma" className="mx-auto h-5" />
      </div>
    </main>
  )
}

function CheckResult({ check: { title, no, state, status, issuer, facts, items, total, events } }: { check: Check }) {
  const { icon: Icon, color, description } = STATES[state]
  // Proof of a payment has no goods
  const compared = items.length === 0 ? 'isinya' : total ? 'barang, jumlah, dan harganya' : 'barang dan jumlahnya'
  return (
    <>
      <header className="flex flex-col items-center gap-1 rounded-2xl bg-white px-4 py-6 text-center">
        <p className="text-sm font-medium break-all text-[#6a7789]">{no}</p>
        <Icon size={36} className={`my-1 ${color}`} />
        <h1 className="text-xl font-bold text-[#20242d]">
          {title} ini {status}
        </h1>
        <p className="text-[13px] leading-[1.5] text-[#6a7789]">{description}</p>
      </header>

      <section className="flex flex-col gap-3 rounded-2xl border border-[#f0f1f5] bg-white p-4 text-[13px] leading-[1.5] sm:p-6">
        <Rows rows={facts} />
        {items.length > 0 && (
          <ul className="flex flex-col gap-2 border-t border-dashed border-[#e4e6ed] pt-3">
            {items.map(({ name, quantity, unit, price }, index) => (
              <li key={index} className="flex justify-between gap-4 font-medium text-[#20242d]">
                <span className="min-w-0 break-words">{name}</span>
                <span className="shrink-0 text-right">
                  {formatNumber(quantity)} {unit}
                  {price !== undefined && <span className="block font-normal text-[#6a7789]">x {formatRupiahWithPrefix(price)}</span>}
                </span>
              </li>
            ))}
          </ul>
        )}
        {total && <Rows rows={[{ label: total.label, value: formatRupiahWithPrefix(total.amount) }]} />}
        <div className="border-t border-dashed border-[#e4e6ed] pt-3">
          <Rows rows={events.map(({ label, at }) => ({ label, value: formatDateTime(at) }))} />
        </div>
      </section>

      <p className="rounded-xl bg-[#eef0fd] px-4 py-3 text-[13px] leading-[1.5] text-[#4d5057]">
        {state === 'cancelled'
          ? `PDF yang terlanjur dipegang tidak berlaku. Minta dokumen terbaru ke ${issuer}.`
          : `Cocokkan ${compared} dengan PDF yang Anda pegang. Kalau berbeda, PDF itu sudah diubah dan tidak berlaku. Statusnya bisa lebih baru di sini.`}
      </p>
    </>
  )
}

function Rows({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className="flex flex-col gap-2">
      {rows.map(({ label, value }) => (
        <div key={label} className="flex items-start justify-between gap-4">
          <dt className="shrink-0 text-[#6a7789]">{label}</dt>
          <dd className="min-w-0 text-right font-medium break-words text-[#20242d]">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
