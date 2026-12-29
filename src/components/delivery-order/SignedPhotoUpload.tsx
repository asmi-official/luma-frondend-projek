import { useMutation } from '@tanstack/react-query'
import { Camera } from 'lucide-react'
import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { getApiErrorMessage } from '../../lib/apiError'
import DialogActions from '../global/DialogActions'
import DialogPanel from '../global/DialogPanel'
import { FormErrorMessage } from '../global/FormDrawer'

const FORM_ID = 'signed-delivery-note'

type PhotoUpload = {
  /** The number of the delivery, to compare with the photo */
  doNo: string
  submitLabel: string
  onUpload: (photo: File) => Promise<unknown>
}

type SignedPhotoUploadProps = PhotoUpload & { label: string; isPrimary?: boolean }

/** Takes or picks the photo of the signed delivery note, and shows it before it is sent */
export function SignedPhotoUpload({ label, isPrimary = true, ...upload }: SignedPhotoUploadProps) {
  const [photo, setPhoto] = useState<File | null>(null)

  const pickPhoto = (event: ChangeEvent<HTMLInputElement>) => {
    setPhoto(event.target.files?.[0] ?? null)
    // So the same photo can be picked again
    event.target.value = ''
  }

  return (
    <>
      <label
        className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-center text-sm font-semibold focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#4e5bd6] ${
          isPrimary ? 'bg-[#4e5bd6] text-white hover:bg-[#3f4bc0]' : 'border border-[#4e5bd6] bg-white text-[#4e5bd6] hover:bg-[#f7f8fc]'
        }`}
      >
        <Camera size={18} className="shrink-0" />
        {label}
        <input type="file" accept="image/*" onChange={pickPhoto} className="sr-only" />
      </label>
      {photo && <ConfirmPhoto {...upload} photo={photo} onClose={() => setPhoto(null)} />}
    </>
  )
}

/** A sent photo cannot be replaced, so it is looked at once more first */
function ConfirmPhoto({ doNo, submitLabel, onUpload, photo, onClose }: PhotoUpload & { photo: File; onClose: () => void }) {
  const [preview, setPreview] = useState<string>()
  useEffect(() => {
    const url = URL.createObjectURL(photo)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [photo])

  const upload = useMutation({ mutationFn: onUpload, onSuccess: onClose })
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    upload.mutate(photo)
  }

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={460}
      title="Pakai foto ini?"
      subtitle={doNo}
      footer={<DialogActions formId={FORM_ID} submitLabel={submitLabel} pendingLabel="Mengunggah..." isPending={upload.isPending} onCancel={onClose} />}
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-3 p-4 sm:px-7 sm:py-5">
        <FormErrorMessage message={upload.isError ? getApiErrorMessage(upload.error, 'Foto gagal diunggah. Silakan coba lagi.') : null} />
        <img src={preview} alt="Foto surat jalan yang dipilih" className="max-h-[50vh] w-full rounded-lg border border-[#ebedf1] object-contain" />
        <p className="text-[13px] leading-[1.5] text-[#6a7789]">Pastikan nomor DO dan tanda tangan penerima terbaca jelas.</p>
      </form>
    </DialogPanel>
  )
}
