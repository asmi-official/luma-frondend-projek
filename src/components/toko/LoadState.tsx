import { SearchX, WifiOff } from 'lucide-react'
import EmptyState from '../global/EmptyState'

type LoadStateProps = {
  isPending: boolean
  isMissing: boolean
  onRetry: () => void
  /** What was opened, e.g. "Toko" */
  subject: string
  missingHint: string
}

/** Instead of the content: still loading, not there, or no connection */
export default function LoadState({ isPending, isMissing, onRetry, subject, missingHint }: LoadStateProps) {
  if (isPending) return <p className="py-20 text-center text-sm text-[#5d6979]">Memuat...</p>
  if (isMissing) return <EmptyState icon={<SearchX size={22} />} title={`${subject} tidak ditemukan`} description={missingHint} />
  return (
    <EmptyState
      icon={<WifiOff size={22} />}
      title={`${subject} gagal dimuat`}
      description="Periksa koneksi internet, lalu coba lagi."
      action={
        <button type="button" onClick={onRetry} className="h-10 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white">
          Coba Lagi
        </button>
      }
    />
  )
}
