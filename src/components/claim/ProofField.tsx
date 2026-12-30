import { useState } from 'react'
import type { Attachment } from '../../utils/attachment'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import LabeledField from '../global/LabeledField'

type ProofFieldProps = { label: string; hint?: string; error?: string; isOptional?: boolean; value: Attachment | null; onChange: (proof: Attachment | null) => void }

/** A photo or PDF. One that is stored can be replaced but not taken away */
export function ProofField({ label, hint, error, isOptional, value, onChange }: ProofFieldProps) {
  const [preview, setPreview] = useState<Attachment | null>(null)
  return (
    <LabeledField label={label} hint={hint} error={error} isOptional={isOptional}>
      <AttachmentUpload value={value} onChange={onChange} onPreview={setPreview} canRemove={!value || Boolean(value.file)} />
      <AttachmentPreviewModal attachment={preview} title={label} onClose={() => setPreview(null)} />
    </LabeledField>
  )
}
