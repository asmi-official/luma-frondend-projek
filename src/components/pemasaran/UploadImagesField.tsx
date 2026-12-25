import { ChevronLeft, ChevronRight, ImagePlus, X } from 'lucide-react'
import { useRef } from 'react'
import { MAX_UPLOAD_IMAGES, UPLOAD_IMAGE_TYPES, type PickedImage } from './useUploadImages'

type UploadImagesFieldProps = {
  images: PickedImage[]
  /** Shape of the previews: posts are 4:5 or wider, Stories are 9:16 */
  isStory: boolean
  onAdd: (files: File[]) => void
  onRemove: (id: string) => void
  /** Swap an image with its neighbour: -1 = earlier, 1 = later */
  onMove: (index: number, step: -1 | 1) => void
}

const orderButtonClass = 'flex size-9 items-center justify-center rounded-lg text-[#4e5bd6] hover:bg-[#f6f7fe] disabled:text-[#c7c9ce]'

/** Finished images in the order they are posted, with buttons to reorder (drag and drop does not work well on phones) */
export default function UploadImagesField({ images, isStory, onAdd, onRemove, onMove }: UploadImagesFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const shape = isStory ? 'aspect-[9/16]' : 'aspect-[4/5]'

  return (
    <div className="grid w-full grid-cols-3 gap-3 sm:grid-cols-4">
      {images.map((image, index) => (
        <div key={image.id} className="flex min-w-0 flex-col gap-1">
          <div className={`relative w-full overflow-hidden rounded-xl border border-[#ebedf1] bg-[#f7f8fc] ${shape}`}>
            <img src={image.previewUrl} alt={`Gambar ${index + 1}: ${image.file.name}`} className="size-full object-contain" />
            <span className="absolute top-1.5 left-1.5 flex size-6 items-center justify-center rounded-full bg-black/60 text-xs font-medium text-white">
              {index + 1}
            </span>
            <button
              type="button"
              onClick={() => onRemove(image.id)}
              aria-label={`Hapus gambar ${index + 1}`}
              className="absolute top-1 right-1 flex size-7 items-center justify-center rounded-full bg-black/60 text-white"
            >
              <X size={14} />
            </button>
          </div>
          {images.length > 1 && (
            <div className="flex items-center justify-center gap-1">
              <button type="button" disabled={index === 0} onClick={() => onMove(index, -1)} aria-label={`Majukan gambar ${index + 1}`} className={orderButtonClass}>
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                disabled={index === images.length - 1}
                onClick={() => onMove(index, 1)}
                aria-label={`Mundurkan gambar ${index + 1}`}
                className={orderButtonClass}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          )}
        </div>
      ))}
      {images.length < MAX_UPLOAD_IMAGES && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className={`flex w-full flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#c7c9ce] text-xs text-[#4e5bd6] hover:bg-[#f7f8fc] ${shape}`}
        >
          <ImagePlus size={20} />
          {images.length === 0 ? 'Pilih gambar' : 'Tambah'}
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={UPLOAD_IMAGE_TYPES.join(',')}
        multiple
        hidden
        onChange={(event) => {
          onAdd([...(event.target.files ?? [])])
          // the same file can be picked again after it was removed
          event.target.value = ''
        }}
      />
    </div>
  )
}
