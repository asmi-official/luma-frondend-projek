import { LockKeyhole, LockKeyholeOpen } from 'lucide-react'
import { formatShiftTime } from '../tutup-kasir/format'
import type { KasirShiftState } from './useKasirShift'

/** Beside the page title while the kasir is open: since when, and the button to close it */
export function KasirShiftActions({ shift }: { shift: KasirShiftState }) {
  if (!shift.current) return null
  return (
    <>
      <span className="hidden items-center gap-1.5 text-xs whitespace-nowrap text-[#6a7789] sm:flex">
        <span className="size-2 rounded-full bg-[#1fa971]" />
        Dibuka {formatShiftTime(shift.current.opened_at)}
      </span>
      <button
        type="button"
        onClick={shift.startClosing}
        className="flex h-10 items-center gap-2 rounded-lg border border-[#4e5bd6] bg-white px-3 text-sm font-semibold whitespace-nowrap text-[#4e5bd6] hover:bg-[#f7f8fc]"
      >
        <LockKeyhole size={16} />
        Tutup Kasir
      </button>
    </>
  )
}

/** Above the catalog while the kasir is closed */
export function KasirClosedBanner({ shift }: { shift: KasirShiftState }) {
  if (shift.current || shift.isLoading) return null
  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-[#dfe3fb] bg-[#f6f8ff] p-4 sm:flex-row sm:items-center">
      <span className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-[#edeffb] text-[#4e5bd6] sm:flex">
        <LockKeyholeOpen size={20} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm leading-[1.4] font-semibold text-[#20242d]">Kasir belum dibuka</p>
        <p className="text-xs leading-[1.4] text-[#6a7789]">Isi modal di laci dulu, supaya uangnya bisa dicocokkan saat kasir ditutup.</p>
      </div>
      <button
        type="button"
        onClick={shift.startOpening}
        className="h-10 shrink-0 rounded-lg bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0]"
      >
        Buka Kasir
      </button>
    </div>
  )
}
