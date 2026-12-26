import { Camera } from 'lucide-react'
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
  /** Why the picked file was refused; null once a good one is picked */
  onError: (message: string | null) => void
}

/** The user's photo; tapping it picks another one */
export default function ProfilePhotoField({ name, photoUrl, value, onChange, onError }: ProfilePhotoFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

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
    if (!ACCEPTED_TYPES.includes(file.type)) return onError('Foto harus JPG, PNG, atau WEBP')
    if (file.size > MAX_SIZE_BYTES) return onError('Ukuran foto maksimal 5MB')
    onError(null)
    onChange(file)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        aria-label="Ubah Foto"
        title="Ubah Foto"
        className="group relative shrink-0 rounded-full border-4 border-white bg-white"
      >
        <UserAvatar name={name} photoUrl={previewUrl ?? photoUrl} className="size-24 text-4xl sm:size-28" />
        <span className="absolute right-0 bottom-0 flex size-9 items-center justify-center rounded-full border-[3px] border-white bg-[#4e5bd6] text-white group-hover:bg-[#3f4bc0]">
          <Camera size={16} />
        </span>
      </button>
      <input ref={inputRef} type="file" accept={ACCEPTED_TYPES.join(',')} className="hidden" onChange={pickFile} />
    </>
  )
}
