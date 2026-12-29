import { Eye, FileText, RefreshCw, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { formatFileSize, isPdfAttachment, type Attachment } from '../../utils/attachment'

const ACCEPTED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']

/** File icon or a small thumbnail of the photo */
export function AttachmentThumbnail({ attachment }: { attachment: Attachment }) {
  if (isPdfAttachment(attachment)) {
    return (
      <span className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-[#fdedef] text-[#d1293d]">
        <FileText size={22} strokeWidth={1.5} />
      </span>
    )
  }
  return <img src={attachment.url} alt="" className="size-11 shrink-0 rounded-lg border border-[#ebedf1] object-cover" />
}

type AttachmentUploadProps = {
  value: Attachment | null
  onChange: (attachment: Attachment | null) => void
  onPreview: (attachment: Attachment) => void
  /** False when the API can replace a stored file but not remove it, so a stored file offers "Ganti" only */
  canRemove?: boolean
  /** More for a photo straight from a phone camera, when the API takes it */
  maxSizeMb?: number
}

/** Drop zone for one attachment (invoice, receipt, screenshot, ...): a photo (JPG, PNG, WEBP) or a PDF, max 5 MB unless told otherwise */
export default function AttachmentUpload({ value, onChange, onPreview, canRemove = true, maxSizeMb = 5 }: AttachmentUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [isDragActive, setIsDragActive] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const applyFile = (file: File | undefined | null) => {
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Format file harus JPG, PNG, WEBP, atau PDF')
      return
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`Ukuran file maksimal ${maxSizeMb} MB`)
      return
    }
    setError(null)
    // Shown through an object URL until it is uploaded with the form
    onChange({ name: file.name, mimeType: file.type, size: file.size, url: URL.createObjectURL(file), file })
  }

  const openFilePicker = () => inputRef.current?.click()

  const fileInput = (
    <input
      ref={inputRef}
      type="file"
      accept={ACCEPTED_TYPES.join(',')}
      className="hidden"
      onChange={(e) => {
        applyFile(e.target.files?.[0])
        // Allows picking the same file again after removing it
        e.target.value = ''
      }}
    />
  )

  return (
    <div className="flex w-full flex-col gap-2">
      {value ? (
        <div className="flex w-full items-center gap-3 rounded-xl border border-[#ebedf1] bg-white p-3">
          <AttachmentThumbnail attachment={value} />
          <div className="flex min-w-0 flex-1 flex-col leading-[1.4]">
            <p className="truncate text-sm font-medium text-[#20242d]" title={value.name}>
              {value.name}
            </p>
            <p className="text-xs text-[#8f99a7]">
              {isPdfAttachment(value) ? 'PDF' : 'Foto'} · {formatFileSize(value.size)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onPreview(value)}
            aria-label="Lihat lampiran"
            title="Lihat"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[#4e5bd6] hover:bg-[#f0f1fc]"
          >
            <Eye size={18} />
          </button>
          <button
            type="button"
            onClick={openFilePicker}
            aria-label="Ganti lampiran"
            title="Ganti"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[#6a7789] hover:bg-[#f0f1f5]"
          >
            <RefreshCw size={18} />
          </button>
          {canRemove && (
          <button
            type="button"
            onClick={() => {
              setError(null)
              onChange(null)
            }}
            aria-label="Hapus lampiran"
            title="Hapus"
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-[#d1293d] hover:bg-[#fdedef]"
          >
            <Trash2 size={18} />
          </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={openFilePicker}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragActive(true)
          }}
          onDragLeave={() => setIsDragActive(false)}
          onDrop={(e) => {
            e.preventDefault()
            setIsDragActive(false)
            applyFile(e.dataTransfer.files?.[0])
          }}
          className={`flex w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed px-4 py-6 text-center ${
            isDragActive ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#d0d5dc] bg-[#fafafb] hover:border-[#4e5bd6]'
          }`}
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-[#edeffb] text-[#4e5bd6]">
            <Upload size={18} />
          </span>
          <p className="text-sm leading-[1.4] font-medium text-[#20242d]">
            <span className="text-[#4e5bd6]">Klik untuk upload</span> atau seret file ke sini
          </p>
          <p className="text-xs leading-[1.4] text-[#8f99a7]">Foto (JPG, PNG, WEBP) atau PDF, maksimal {maxSizeMb} MB</p>
        </button>
      )}

      {error && <p className="text-xs text-[#d32f2f]">{error}</p>}
      {fileInput}
    </div>
  )
}
