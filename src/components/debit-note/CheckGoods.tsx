import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import type { DebitNoteDetail, Repayment } from '../../api/debitNote'
import { productDetailOptions } from '../../api/product'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu } from '../../lib/menuAccess'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import { formatQuantity } from '../../utils/quantity'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import CountInput from '../global/CountInput'
import FactList from '../global/FactList'
import InfoNote from '../global/InfoNote'
import LabeledField from '../global/LabeledField'
import WarningNote from '../global/WarningNote'
import { keepsStock } from '../trade-promo/promoText'

/** Straight from a phone camera */
const PHOTO_MAX_MB = 10

type CheckGoodsProps = {
  note: DebitNoteDetail
  payment: Repayment
  quantity: number
  onQuantity: (quantity: number) => void
  photo: Attachment | null
  onPhoto: (photo: Attachment | null) => void
}

/** Only what came in good condition counts; the rest is still asked for */
export function CheckGoods({ note, payment, quantity, onQuantity, photo, onPhoto }: CheckGoodsProps) {
  const [preview, setPreview] = useState<Attachment | null>(null)
  const { menus } = useAccess()
  const goods = note.promo!.free_product!
  const { id, name, unit } = goods
  const { data: product } = useQuery({ ...productDetailOptions(id ?? ''), enabled: id !== null && canOpenMenu(menus, 'Produk') })
  const write = (count: number) => `${formatQuantity(count)} ${unit}`
  const missing = (note.remaining_quantity ?? 0) - quantity

  return (
    <>
      <LabeledField label="Datang dalam kondisi baik" hint="Yang rusak jangan dihitung. Yang rusak tetap ditagih.">
        <CountInput label="Datang dalam kondisi baik" unit={unit} value={quantity} onChange={onQuantity} max={payment.quantity ?? undefined} />
      </LabeledField>
      <LabeledField label="Foto barang">
        <AttachmentUpload value={photo} onChange={onPhoto} onPreview={setPreview} maxSizeMb={PHOTO_MAX_MB} />
      </LabeledField>
      {product && !product.made_to_order && (
        <FactList facts={[[`Stok ${name}`, write(product.stock)], ['Masuk', `+ ${write(quantity)}`], ['Stok baru', write(product.stock + quantity)]]} />
      )}
      {missing > 0 && quantity > 0 && (
        <WarningNote title={`Masih kurang ${write(missing)}`}>
          Debit note belum Lunas. Supplier memilih lagi lewat link yang sama: kirim {write(missing)}, atau bayar {formatRupiahWithPrefix(missing * (note.unit_value ?? 0))}.
        </WarningNote>
      )}
      {keepsStock(goods) ? (
        <InfoNote title="Belum masuk stok">Stok {id === null ? 'di Inventory ' : ''}baru bertambah setelah kamu menekan Setuju.</InfoNote>
      ) : (
        <InfoNote title="Stoknya tidak dicatat">{name} tidak ada di Inventory, jadi yang tercatat hanya penggantiannya di debit note ini.</InfoNote>
      )}
      <AttachmentPreviewModal attachment={preview} title="Foto barang" onClose={() => setPreview(null)} />
    </>
  )
}
