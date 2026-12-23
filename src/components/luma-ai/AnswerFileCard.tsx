import { Download, FileSpreadsheet, FileText, LoaderCircle } from 'lucide-react'
import { useDownloadAnswerFile, type AnswerFile } from '../../api/aiChat'
import { fileExtension } from '../../utils/chatFiles'

const TYPE_LABELS: Record<string, string> = { pdf: 'PDF', docx: 'Word', xlsx: 'Excel', csv: 'CSV', md: 'Markdown' }

/** A file made by Chat AI: tap to download it */
export default function AnswerFileCard({ file }: { file: AnswerFile }) {
  const download = useDownloadAnswerFile()
  const extension = fileExtension(file.name)
  const Icon = extension === 'xlsx' || extension === 'csv' ? FileSpreadsheet : FileText
  const ActionIcon = download.isPending ? LoaderCircle : Download

  return (
    <div className="flex w-full max-w-sm flex-col gap-1.5">
      <button
        type="button"
        onClick={() => download.mutate(file)}
        disabled={download.isPending}
        aria-label={`Unduh ${file.name}`}
        className="flex min-h-16 w-full items-center gap-3 rounded-2xl border border-[#e1e4ea] bg-white px-3.5 py-2.5 text-left hover:border-[#c9cef3] hover:bg-[#f7f8fc]"
      >
        <Icon size={26} strokeWidth={1.5} className="shrink-0 text-[#4e5bd6]" />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-sm font-medium text-[#20242d]">{file.name}</span>
          <span className="text-xs text-[#8f99a7]">{TYPE_LABELS[extension] ?? 'File'}</span>
        </span>
        <ActionIcon size={20} className={`shrink-0 text-[#4e5bd6] ${download.isPending ? 'animate-spin' : ''}`} />
      </button>
      {download.isError && (
        <p role="alert" className="text-xs text-[#c83e50]">
          File gagal diunduh. Coba lagi.
        </p>
      )}
    </div>
  )
}
