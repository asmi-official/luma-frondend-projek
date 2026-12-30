import TextField from '@mui/material/TextField'
import { useState, type FormEvent } from 'react'
import type { ArrivalPayload } from '../../api/purchaseOrder'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import InfoNote from '../global/InfoNote'
import { dialogInputSx } from '../global/inputStyles'
import LabeledField from '../global/LabeledField'
import { allArrived, lineProblem, splitArrival, toArrivalItems, type ArrivedLine, type ExpectedGoods } from './arrival'
import { ArrivalLine } from './ArrivalLine'
import { describeGoods } from './purchaseOrderStatus'
import { usePurchaseAction } from './usePurchaseAction'

type ArrivalFormProps = {
  title: string
  subtitle: string
  submitLabel: string
  /** What can still arrive; filled in as if all of it did */
  goods: ExpectedGoods[]
  /** Goods of an order can be refused or be more than ordered; new goods of a return cannot */
  isFlexible?: boolean
  onSend: (arrival: Omit<ArrivalPayload, 'id'>) => Promise<unknown>
  onClose: () => void
}

/** Goods from a supplier: how many came, their delivery note, and who took them in */
export function ArrivalForm({ title, subtitle, submitLabel, goods, isFlexible = false, onSend, onClose }: ArrivalFormProps) {
  const [lines, setLines] = useState<Record<string, ArrivedLine>>(() => Object.fromEntries(goods.map((item) => [item.id, allArrived(item)])))
  const [photo, setPhoto] = useState<Attachment | null>(null)
  const [rejectPhoto, setRejectPhoto] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const [receivedBy, setReceivedBy] = useState('')
  const [problems, setProblems] = useState<{ items?: string; photo?: string; rejectPhoto?: string; name?: string }>({})
  const send = usePurchaseAction(onSend, onClose)

  const items = toArrivalItems(goods, lines)
  const hasRejected = items.some(({ rejected }) => rejected)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const found = {
      items: items.length === 0 ? 'Isi jumlah yang datang minimal untuk 1 barang' : goods.map((item) => lineProblem(item, lines[item.id])).find((problem) => problem !== null),
      rejectPhoto: hasRejected && !rejectPhoto?.file ? 'Foto barang yang ditolak wajib diunggah' : undefined,
      photo: photo?.file ? undefined : 'Foto surat jalan supplier wajib diunggah',
      name: receivedBy.trim() ? undefined : 'Nama penerima wajib diisi',
    }
    setProblems(found)
    if (Object.values(found).some(Boolean)) return
    send.mutate({ items, received_by: receivedBy.trim(), photo: photo!.file!, reject_photo: hasRejected ? rejectPhoto!.file : undefined })
  }

  return (
    <FormDrawer open onClose={onClose} title={title} width={520} onSubmit={handleSubmit} submitLabel={send.isPending ? 'Menyimpan...' : submitLabel} isSaving={send.isPending}>
      <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{subtitle}</p>
      {goods.map((item) => (
        <ArrivalLine key={item.id} goods={item} value={lines[item.id]} onChange={(line) => setLines((current) => ({ ...current, [item.id]: line }))} isFlexible={isFlexible} />
      ))}
      {hasRejected && (
        <LabeledField label="Foto barang ditolak" error={problems.rejectPhoto}>
          <AttachmentUpload value={rejectPhoto} onChange={setRejectPhoto} onPreview={setPreview} maxSizeMb={10} />
        </LabeledField>
      )}
      <LabeledField label="Foto surat jalan supplier" error={problems.photo}>
        <AttachmentUpload value={photo} onChange={setPhoto} onPreview={setPreview} maxSizeMb={10} />
      </LabeledField>
      <LabeledField label="Diterima oleh" error={problems.name}>
        <TextField value={receivedBy} onChange={(event) => setReceivedBy(event.target.value)} placeholder="Nama yang menerima barang" error={Boolean(problems.name)} fullWidth sx={dialogInputSx} slotProps={{ htmlInput: { maxLength: 100, 'aria-label': 'Diterima oleh' } }} />
      </LabeledField>
      <StockNote goods={goods} lines={lines} />
      {/* Next to the button, because the fields above can be a long scroll away */}
      <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Gagal disimpan. Silakan coba lagi.') : (problems.items ?? null)} />
      <AttachmentPreviewModal attachment={preview} title="Foto" onClose={() => setPreview(null)} />
    </FormDrawer>
  )
}

function StockNote({ goods, lines }: { goods: ExpectedGoods[]; lines: Record<string, ArrivedLine> }) {
  // The stock is counted in the small unit, whatever it was bought in
  const loose = goods.map((item) => ({ ...item, pack_unit: null }))
  const stocked = loose.map((item) => ({ ...item, quantity: splitArrival(item, lines[item.id]).stocked })).filter(({ quantity }) => quantity > 0)
  const rejected = loose.map((item) => ({ ...item, quantity: lines[item.id].rejected ?? 0 })).filter(({ quantity }) => quantity > 0)
  const isPartial = goods.some((item) => splitArrival(item, lines[item.id]).missing > 0)
  if (stocked.length === 0 && rejected.length === 0) return null
  return (
    <InfoNote title={rejected.length > 0 ? 'Yang masuk stok hanya yang baik' : 'Stok langsung bertambah'}>
      {stocked.length > 0 && `${describeGoods(stocked)} masuk ke Inventory. `}
      {rejected.length > 0 && `${describeGoods(rejected)} dibawa pulang supplier. `}
      {isPartial && 'Sisanya masih ditunggu dan bisa diterima nanti.'}
    </InfoNote>
  )
}
