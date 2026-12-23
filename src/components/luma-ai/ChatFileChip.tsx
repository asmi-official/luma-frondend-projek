import { FileSpreadsheet, FileText, Image, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { fileExtension, isImageName } from '../../utils/chatFiles'
import { formatFileSize } from '../../utils/attachment'

type ChatFileChipProps = {
  name: string
  /** Missing in a chat opened again later: the server keeps only the name */
  file?: File
  /** Shown as an X; leave out once the message is sent */
  onRemove?: () => void
}

function PhotoPreview({ file }: { file: File }) {
  const imageRef = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const url = URL.createObjectURL(file)
    if (imageRef.current) imageRef.current.src = url
    return () => URL.revokeObjectURL(url)
  }, [file])
  return <img ref={imageRef} alt={file.name} className="size-16 rounded-xl border border-[#e1e4ea] bg-white object-cover" />
}

/** One attachment of Chat AI: a photo as a thumbnail, a document with its name and size */
export default function ChatFileChip({ name, file, onRemove }: ChatFileChipProps) {
  const extension = fileExtension(name)
  const Icon = isImageName(name) ? Image : extension === 'xlsx' || extension === 'csv' ? FileSpreadsheet : FileText

  return (
    <div className="relative max-w-full shrink-0">
      {file && isImageName(name) ? (
        <PhotoPreview file={file} />
      ) : (
        <div className="flex h-16 w-[200px] max-w-full items-center gap-2.5 rounded-xl border border-[#e1e4ea] bg-white px-3">
          <Icon size={22} strokeWidth={1.5} className="shrink-0 text-[#4e5bd6]" />
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-xs font-medium text-[#20242d]">{name}</span>
            <span className="text-[11px] text-[#8f99a7]">
              {extension.toUpperCase()}
              {file && ` · ${formatFileSize(file.size)}`}
            </span>
          </span>
        </div>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Hapus ${name}`}
          className="absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full border-2 border-white bg-[#4a5361] text-white"
        >
          <X size={12} strokeWidth={3} />
        </button>
      )}
    </div>
  )
}
