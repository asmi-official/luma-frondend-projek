import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import type { ArrivalPayload } from '../../api/purchaseOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatQuantity } from '../../utils/quantity'
import AmountInput from '../global/AmountInput'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import StatusPill from '../global/StatusPill'
import { describeGoods, restOf } from './purchaseOrderStatus'
import { usePurchaseAction } from './usePurchaseAction'

type ExpectedGoods = { id: string; name: string; unit: string; note: string; rest: number }

type ArrivalFormProps = {
  title: string
  subtitle: string
  submitLabel: string
  /** What can still arrive; filled in as if all of it did */
  goods: ExpectedGoods[]
  onSend: (arrival: Omit<ArrivalPayload, 'id'>) => Promise<unknown>
  onClose: () => void
}

/** Goods from a supplier: how many came, their delivery note, and who took them in */
export function ArrivalForm({ title, subtitle, submitLabel, goods, onSend, onClose }: ArrivalFormProps) {
  const [amounts, setAmounts] = useState(() => Object.fromEntries(goods.map(({ id, rest }) => [id, rest])))
  const [photo, setPhoto] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const [receivedBy, setReceivedBy] = useState('')
  const [problems, setProblems] = useState<{ items?: string; photo?: string; name?: string }>({})
  const send = usePurchaseAction(onSend, onClose)

  const arriving = goods.flatMap(({ id, name, unit }) => (amounts[id] > 0 ? [{ id, name, unit, quantity: amounts[id] }] : []))
  const isPartial = goods.some(({ id, rest }) => amounts[id] < rest)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const found = {
      items: arriving.length === 0 ? 'Isi jumlah yang datang minimal untuk 1 barang' : undefined,
      photo: photo?.file ? undefined : 'Foto surat jalan supplier wajib diunggah',
      name: receivedBy.trim() ? undefined : 'Nama penerima wajib diisi',
    }
    setProblems(found)
    if (Object.values(found).some(Boolean)) return
    send.mutate({ items: arriving.map(({ id, quantity }) => ({ item_id: id, quantity })), received_by: receivedBy.trim(), photo: photo!.file! })
  }

  return (
    <FormDrawer open onClose={onClose} title={title} width={520} onSubmit={handleSubmit} submitLabel={send.isPending ? 'Menyimpan...' : submitLabel} isSaving={send.isPending}>
      <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Gagal disimpan. Silakan coba lagi.') : (problems.items ?? null)} />
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{subtitle}</p>
      {goods.map(({ id, name, unit, note, rest }) => {
        const missing = restOf({ quantity: rest, received: amounts[id] })
        return (
          <div key={id} className="flex w-full flex-col gap-3 rounded-xl border border-[#ebedf1] p-3.5">
            <div className="flex items-start justify-between gap-3 text-[13px] leading-[1.5]">
              <div className="min-w-0">
                <p className="text-sm font-semibold break-words text-[#20242d]">{name}</p>
                <p className="text-xs text-[#6a7789]">{note}</p>
              </div>
              <StatusPill tone={missing > 0 ? 'amber' : 'green'}>{missing > 0 ? `Kurang ${formatQuantity(missing)}` : 'Lengkap'}</StatusPill>
            </div>
            <LabeledField label="Jumlah datang">
              <AmountInput label={`Jumlah datang ${name}`} unit={unit} value={amounts[id]} max={rest} onChange={(quantity) => setAmounts((current) => ({ ...current, [id]: quantity }))} />
            </LabeledField>
          </div>
        )
      })}
      <LabeledField label="Foto surat jalan supplier" error={problems.photo}>
        <AttachmentUpload value={photo} onChange={setPhoto} onPreview={setPreview} maxSizeMb={10} />
      </LabeledField>
      <LabeledField label="Diterima oleh" error={problems.name}>
        <TextField value={receivedBy} onChange={(event) => setReceivedBy(event.target.value)} placeholder="Nama yang menerima barang" error={Boolean(problems.name)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 100, 'aria-label': 'Diterima oleh' } }} />
      </LabeledField>
      {arriving.length > 0 && (
        <InfoNote title="Stok langsung bertambah">
          {describeGoods(arriving)} masuk ke Inventory.{isPartial && ' Sisanya bisa diterima nanti.'}
        </InfoNote>
      )}
      <AttachmentPreviewModal attachment={preview} title="Foto surat jalan supplier" onClose={() => setPreview(null)} />
    </FormDrawer>
  )
}
