import { useState, type FormEvent } from 'react'
import { useRecordCreditTransfer, type CreditNote } from '../../api/creditNote'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { ProofField } from '../claim/ProofField'
import FactList from '../global/FactList'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'

/** The money went to the account the customer filled in; Luma only keeps the proof */
export function RecordTransfer({ note, onClose }: { note: CreditNote; onClose: () => void }) {
  const [proof, setProof] = useState<Attachment | null>(null)
  const [isChecked, setIsChecked] = useState(false)
  const save = useRecordCreditTransfer()

  const submit = (event: FormEvent) => {
    event.preventDefault()
    setIsChecked(true)
    if (proof?.file) save.mutate({ id: note.id, proof: proof.file }, { onSuccess: onClose })
  }

  return (
    <FormDrawer open onClose={onClose} title="Catat Transfer" width={480} onSubmit={submit} submitLabel={save.isPending ? 'Menyimpan...' : 'Simpan, Selesai'} isSaving={save.isPending}>
      <FormErrorMessage message={save.isError ? getApiErrorMessage(save.error, 'Transfer gagal dicatat. Silakan coba lagi.') : null} />
      <FactList facts={[['Transfer ke', note.refund_account ?? '-'], ['Jumlah', formatRupiahWithPrefix(note.transfer_amount)]]} />
      <ProofField label="Bukti transfer" hint="Foto atau PDF dari aplikasi bank." error={isChecked && !proof?.file ? 'Bukti transfer wajib diunggah' : undefined} value={proof} onChange={setProof} />
      <InfoNote title="Rekeningnya dari customer">Diisi customer saat menekan Saya Setuju, jadi tidak salah ketik. Luma tidak mengirim uang.</InfoNote>
    </FormDrawer>
  )
}
