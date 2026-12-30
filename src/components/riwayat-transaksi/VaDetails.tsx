import { VA_BANK_LABELS, type VaBank } from '../../pages/kasir/types'
import CopyButton from '../global/CopyButton'

/** "8127 7003 1234": in groups of four, easier to read out and type over. Short codes stay whole */
const groupDigits = (value: string) => (value.length <= 6 ? value : value.replace(/(.{4})(?=.)/g, '$1 '))

type CopyRowProps = { label: string; value: string; /** What is shown when it differs from what is copied, e.g. an amount of money */ display?: string }

/** One value the customer copies into the bank app */
export function CopyRow({ label, value, display }: CopyRowProps) {
  return (
    <div className="flex items-center justify-between gap-2 px-4 py-3">
      <div className="flex min-w-0 flex-col leading-[1.4]">
        <p className="text-xs text-[#6a7789]">{label}</p>
        <p className="text-lg font-semibold break-words text-[#20242d] tabular-nums">{display ?? groupDigits(value)}</p>
      </div>
      <CopyButton value={value} label={label} />
    </div>
  )
}

type VaDetailsProps = { bank: VaBank; vaNumber: string; billerCode?: string | null }

/** What the customer types in at the bank. Mandiri needs a company code next to the number. */
export function VaDetails({ bank, vaNumber, billerCode }: VaDetailsProps) {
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
