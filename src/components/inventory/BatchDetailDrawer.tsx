import { Pencil } from 'lucide-react'
import type { ReactNode } from 'react'
import type { InventoryBatch } from '../../api/inventoryBatch'
import { formatMoney } from '../../utils/currency'
import { describePack, formatPacked } from '../../utils/pack'
import { formatQuantity } from '../../utils/quantity'
import { countPortions } from '../../utils/unit'
import { HeadOfficeBadge } from '../cabang/HeadOfficeBadge'
import DrawerPanel from '../global/DrawerPanel'
import InfoNote from '../global/InfoNote'
import BatchStatusBadge from './BatchStatusBadge'

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col items-start gap-1">
      <dt className="text-xs text-[#6a7789]">{label}</dt>
      <dd className="flex max-w-full flex-wrap items-center gap-1.5 font-medium break-words text-[#20242d]">{children}</dd>
    </div>
  )
}

type BatchDetailDrawerProps = {
  batch: InventoryBatch
  onClose: () => void
  onEdit: () => void
}

/** One purchase in full, with every product that uses it. Mount it only while it is open. */
export default function BatchDetailDrawer({ batch, onClose, onEdit }: BatchDetailDrawerProps) {
  const unit = batch.unit?.value_param ?? ''
  const queue = batch.queue_position
  const pack = { unit, pack_unit: batch.pack_unit, pack_size: batch.pack_size }

  return (
    <DrawerPanel
      open
      onClose={onClose}
      title={batch.name}
      description="Detail stok masuk"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            Tutup
          </button>
          <button
            type="button"
            onClick={onEdit}
            className="flex h-10 items-center justify-center gap-1.5 rounded-lg bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0]"
          >
            <Pencil size={16} />
            Ubah
          </button>
        </>
      }
    >
      <div className="flex flex-col gap-6 p-4 sm:p-6">
        <dl className="grid grid-cols-2 gap-4 rounded-xl border border-[#ebedf1] bg-[#fafafb] p-4 text-sm leading-[1.4]">
          <Fact label="Sisa">
            {formatQuantity(batch.remaining_stock)} {unit}
            {batch.pack_unit && batch.remaining_stock > 0 && <span className="w-full text-xs font-normal text-[#6a7789]">{formatPacked({ ...pack, quantity: batch.remaining_stock })}</span>}
          </Fact>
          <Fact label="Jumlah Masuk">
            {formatQuantity(batch.stock)} {unit}
          </Fact>
          {batch.pack_unit && <Fact label="Satuan Besar">{describePack(pack)}</Fact>}
          <Fact label="Status">
            <BatchStatusBadge batch={batch} />
          </Fact>
          <Fact label="Urutan Pakai">
            {queue === null ? 'Sudah habis' : queue === 1 ? 'Dipakai lebih dulu' : `Antrean ke-${queue}`}
          </Fact>
          <Fact label="Cabang">
            {batch.company?.company_name ?? '-'}
            {batch.company && !batch.company.company_cabang && <HeadOfficeBadge />}
          </Fact>
          <Fact label="Tanggal Masuk">
            {new Date(batch.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
          </Fact>
          <Fact label={`Harga per 1 ${unit}`}>{batch.unit_cost === null ? 'Belum diisi' : formatMoney(batch.unit_cost)}</Fact>
          <Fact label="Total Belanja">{batch.unit_cost === null ? '-' : formatMoney(batch.unit_cost * batch.stock)}</Fact>
          {batch.po_no && <Fact label="Dari Purchase Order">{batch.po_no}</Fact>}
        </dl>
        {batch.pack_unit && (
          <InfoNote title="Supplier lain isinya beda?">
            Isi per {batch.pack_unit} bisa diganti di setiap PO. Stoknya tetap benar karena dihitung per {unit}.
          </InfoNote>
        )}

        <section className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <h3 className="text-sm font-semibold text-[#20242d]">
              Dipakai Produk <span className="font-normal text-[#6a7789]">({batch.items.length})</span>
            </h3>
            <p className="text-xs leading-[1.4] text-[#6a7789]">
              Perkiraan cukupnya dihitung dari sisa stok kalau hanya dipakai produk itu.
            </p>
          </div>

          {batch.items.length === 0 ? (
            <p className="text-sm text-[#6a7789]">Belum dihubungkan ke produk.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-[#ebedf1] rounded-xl border border-[#ebedf1]">
              {batch.items.map((item) => {
                const portions = countPortions(batch.remaining_stock, batch.unit, item.quantity, item.unit)
                return (
                  <li key={item.id} className="flex items-start justify-between gap-4 px-4 py-3 leading-[1.4]">
                    <p className="min-w-0 text-sm font-medium break-words text-[#20242d]">{item.product.name}</p>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-[#3e49ab]">
                        {formatQuantity(item.quantity)} {item.unit?.value_param}
                      </p>
                      {portions !== null && (
                        <p className="text-xs text-[#6a7789]">cukup untuk {formatQuantity(portions)} produk</p>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </DrawerPanel>
  )
}
