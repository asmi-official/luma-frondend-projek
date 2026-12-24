import { Copy, LoaderCircle } from 'lucide-react'
import { useRunningCopies, type CopyKind } from '../../api/copyJob'

type CopyToBranchButtonProps = {
  kind: CopyKind
  onClick: () => void
}

/** Next to the "Tambah ..." button of a page; like that button it shrinks to its icon on phones */
export default function CopyToBranchButton({ kind, onClick }: CopyToBranchButtonProps) {
  // The server runs one copy of a kind at a time
  const isCopying = useRunningCopies().data?.some((copy) => copy.kind === kind) ?? false
  const label = isCopying ? 'Sedang Menyalin' : 'Salin ke Cabang'

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isCopying}
      aria-label={label}
      title={label}
      className="flex size-10 items-center justify-center gap-2 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] text-sm font-semibold whitespace-nowrap text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:cursor-not-allowed disabled:opacity-60 md:w-auto md:px-4"
    >
      {isCopying ? <LoaderCircle size={18} className="animate-spin" /> : <Copy size={18} />}
      <span className="hidden md:inline">{label}</span>
    </button>
  )
}
