import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { createPurchaseReturn, returnableOrdersOptions, type PurchaseReturn, type ReturnableOrder } from '../../api/purchaseReturn'
import DrawerPanel from '../global/DrawerPanel'
import { usePurchaseAction } from '../purchase-order/usePurchaseAction'
import { ReturnForm, type ReturnProposal } from '../return/ReturnForm'
import { SourcePicker, type ReturnSource } from '../return/SourcePicker'

const describeOrder = ({ po_no, supplier_name, items }: ReturnableOrder): ReturnSource => ({ no: po_no, party: supplier_name, goods: items })

type CreatePurchaseReturnProps = {
  companyId?: string
  /** Set when it starts from an order, so there is nothing to pick */
  poNo?: string
  onClose: () => void
  onCreated: (order: PurchaseReturn) => void
}

/** First the purchase order, then what was wrong with its goods */
export function CreatePurchaseReturn({ companyId, poNo, onClose, onCreated }: CreatePurchaseReturnProps) {
  const [picked, setPicked] = useState<ReturnableOrder | null>(null)
  const linked = useQuery({ ...returnableOrdersOptions({ search: poNo, page: 1, limit: 1 }), enabled: Boolean(poNo) })
  const order = picked ?? (poNo ? linked.data?.data[0] : undefined)
  const create = usePurchaseAction((proposal: ReturnProposal) => createPurchaseReturn({ purchase_order_id: order!.id, ...proposal }), onCreated)

  if (order) {
    return (
      <ReturnForm
        title="Buat Return Pembelian"
        subtitle={`${order.po_no}, ${order.supplier_name}`}
        goods={order.items}
        hasDecimals
        otherParty="Supplier"
        resolutionHints={{
          replacement: 'Stoknya bertambah lagi saat barang pengganti datang, tanpa tagihan baru.',
          refund: order.remaining > 0 ? 'PO ini belum lunas, jadi nilainya memotong hutang ke supplier.' : 'Pengeluaran berkurang saat uangnya diterima.',
        }}
        remaining={order.remaining}
        note="Supplier menerima usulannya di WhatsApp. Return baru resmi, dan stok di Inventory baru berkurang, setelah supplier setuju."
        send={create}
        onClose={onClose}
      />
    )
  }
  if (poNo) {
    let message = 'Semua barang yang datang dari PO ini sudah dikembalikan.'
    if (linked.isPending) message = 'Memuat barang...'
    else if (linked.isError) message = 'Barang gagal dimuat. Silakan coba lagi.'
    return (
      <DrawerPanel open onClose={onClose} title="Buat Return Pembelian" description={poNo} width={520}>
        <p className="px-6 py-14 text-center text-sm text-[#6a7789]">{message}</p>
      </DrawerPanel>
    )
  }
  return (
    <SourcePicker
      companyId={companyId}
      options={returnableOrdersOptions}
      describe={describeOrder}
      noun="PO"
      description="Pilih PO yang barangnya rusak."
      placeholder="Cari nomor PO atau supplier..."
      emptyText="Belum ada barang yang datang dari PO. Return dibuat dari PO yang barangnya sudah diterima."
      onPick={setPicked}
      onClose={onClose}
    />
  )
}
