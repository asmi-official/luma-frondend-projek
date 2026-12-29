import { Camera } from 'lucide-react'
import type { ChangeEvent } from 'react'

type PhotoPickButtonProps = { label: string; isPrimary?: boolean; onPick: (photo: File) => void }

/** Opens the camera or the photos of the phone */
export function PhotoPickButton({ label, isPrimary = true, onPick }: PhotoPickButtonProps) {
  const pickPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const photo = event.target.files?.[0]
    if (photo) onPick(photo)
    // So the same photo can be picked again
    event.target.value = ''
  }

  return (
    <label
      className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-center text-sm font-semibold focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#4e5bd6] ${
        isPrimary ? 'bg-[#4e5bd6] text-white hover:bg-[#3f4bc0]' : 'border border-[#4e5bd6] bg-white text-[#4e5bd6] hover:bg-[#f7f8fc]'
      }`}
    >
      <Camera size={18} className="shrink-0" />
      {label}
      <input type="file" accept="image/*" onChange={pickPhoto} className="sr-only" />
    </label>
  )
}
