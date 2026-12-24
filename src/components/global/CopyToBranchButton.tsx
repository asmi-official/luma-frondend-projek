import { Copy } from 'lucide-react'

/** Next to the "Tambah ..." button of a page; like that button it shrinks to its icon on phones */
export default function CopyToBranchButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Salin ke Cabang"
      title="Salin ke Cabang"
      className="flex size-10 items-center justify-center gap-2 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] text-sm font-semibold whitespace-nowrap text-[#4e5bd6] hover:bg-[#f7f8fc] md:w-auto md:px-4"
    >
      <Copy size={18} />
      <span className="hidden md:inline">Salin ke Cabang</span>
    </button>
  )
}
