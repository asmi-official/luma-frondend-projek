import { X } from 'lucide-react'

/** Shown when a notification leads to something that can no longer be opened */
export default function DetailMissingNotice({ onClose }: { onClose: () => void }) {
  return (
    <div role="alert" className="flex w-full items-start gap-3 rounded-xl border border-[#f1d8c5] bg-[#fff4e8] px-4 py-3 text-xs leading-[1.6] text-[#8a5a3c]">
      <p className="min-w-0 flex-1">Data dari notifikasi ini tidak bisa dibuka. Mungkin sudah dihapus.</p>
      <button type="button" onClick={onClose} aria-label="Tutup" className="shrink-0">
        <X size={16} />
      </button>
    </div>
  )
}
