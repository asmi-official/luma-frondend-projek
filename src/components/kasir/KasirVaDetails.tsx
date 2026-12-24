import { Check, Copy } from 'lucide-react'
import { useState } from 'react'
import { VA_BANK_LABELS, type VaBank } from '../../pages/kasir/types'

/** "8127 7003 1234": in groups of four, easier to read out and type over. Short codes stay whole */
const groupDigits = (value: string) => (value.length <= 6 ? value : value.replace(/(.{4})(?=.)/g, '$1 '))

function CopyRow({ label, value }: { label: string; value: string }) {
  const [isCopied, setIsCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setIsCopied(true)
    } catch {
      // The number stays on screen to be typed over
    }
  }

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="flex min-w-0 flex-col leading-[1.4]">
        <p className="text-xs text-[#6a7789]">{label}</p>
        <p className="text-xl font-semibold break-words text-[#20242d] tabular-nums">{groupDigits(value)}</p>
      </div>
      <button
        type="button"
        onClick={() => void copy()}
        aria-label={`Salin ${label}`}
        className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#4e5bd6] bg-white px-3 text-xs font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
      >
        {isCopied ? <Check size={14} /> : <Copy size={14} />}
        {isCopied ? 'Tersalin' : 'Salin'}
      </button>
    </div>
  )
}

type KasirVaDetailsProps = { bank: VaBank; vaNumber: string; billerCode?: string | null }

/** What the customer types in at the bank. Mandiri needs a company code next to the number. */
export function KasirVaDetails({ bank, vaNumber, billerCode }: KasirVaDetailsProps) {
  return (
    <div className="flex w-full flex-col divide-y divide-[#ebedf1] rounded-xl border border-[#ebedf1]">
      <p className="px-4 py-3 text-sm font-semibold text-[#20242d]">
        Bank {VA_BANK_LABELS[bank]}{billerCode && ' (Bill Payment)'}
      </p>
      {billerCode && <CopyRow label="Kode Perusahaan" value={billerCode} />}
      <CopyRow label={billerCode ? 'Kode Bayar' : 'Nomor Virtual Account'} value={vaNumber} />
    </div>
  )
}
