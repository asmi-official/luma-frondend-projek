import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import UserAvatar from '../global/UserAvatar'

const MAX_SIZE_BYTES = 5 * 1024 * 1024
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/webp']

type ProfilePhotoFieldProps = {
  name: string
  photoUrl: string | null
  /** The newly picked photo, uploaded on save */
  value: File | null
  onChange: (file: File) => void
}

export default function ProfilePhotoField({ name, photoUrl, value, onChange }: ProfilePhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!value) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(value)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [value])

  const pickFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    // Lets the same file be picked again after an error
    event.target.value = ''
    if (!file) return
    if (!ACCEPTED_TYPES.includes(file.type)) return setError('Foto harus JPG, PNG, atau WEBP')
    if (file.size > MAX_SIZE_BYTES) return setError('Ukuran foto maksimal 5MB')
    setError(null)
    onChange(file)
  }

  return (
    <div className="flex items-center gap-4">
      <UserAvatar name={name} photoUrl={previewUrl ?? photoUrl} className="size-[72px] text-2xl" />
      <div className="flex min-w-0 flex-col items-start gap-1.5">
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="h-9 rounded-lg border border-[#4e5bd6] px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
        >
          Ubah Foto
        </button>
        <p className={`text-xs leading-[1.4] ${error ? 'text-[#c83e50]' : 'text-[#8f99a7]'}`}>
          {error ?? 'JPG, PNG, atau WEBP, maksimal 5MB'}
        </p>
      </div>
      <input ref={inputRef} type="file" accept={ACCEPTED_TYPES.join(',')} className="hidden" onChange={pickFile} />
    </div>
  )
}
