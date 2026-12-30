import Drawer from '@mui/material/Drawer'
import type { Selling } from '../../api/businessType'
import type { Product } from '../../api/product'
import StatusBadge from '../data-master/category/StatusBadge'
import CloseIcon from '../../icon/CloseIcon'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import ProductThumbnail from '../global/ProductThumbnail'
import InfoNote from '../global/InfoNote'
import { describePack, formatPacked } from '../../utils/pack'
import { formatBulkPrice, formatLeadTime, formatMinOrder, formatPackPrice } from './bulkOrder'
import { costProblem, describeProfit, getProfit, productPrice } from './productCost'
import { soldOutReason } from './productStock'
import { formatMoney, formatNumber } from '../../utils/currency'

function formatPrice(price: string) {
  return `Rp ${Number(price).toLocaleString('id-ID')}`
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex w-full items-center justify-between">
      <p className="text-[#6a7789]">{label}</p>
      <p className="font-medium text-[#20242d]">{value}</p>
    </div>
  )
}

function CostRows({ product, isBulk }: { product: Product; isBulk: boolean }) {
  const cost = Number(product.cost_price)
  const problem = costProblem(product)
  const profit = getProfit(cost, productPrice(product, isBulk))
  return (
    <>
      <DetailRow label="Harga Modal (HPP)" value={cost > 0 ? `${formatMoney(cost)}, ${product.auto_cost ? 'otomatis' : 'diketik'}` : 'Belum diisi'} />
      {problem && <p className="self-end text-[#b97855]">{problem}</p>}
      {profit && <DetailRow label={problem ? 'Untung (perkiraan)' : 'Untung'} value={describeProfit(profit).replace(/^Untung /, '')} />}
    </>
  )
}

type ProductDetailDrawerProps = {
  product: Product | null
  /** null while loading */
  selling: Selling | null
  onClose: () => void
  onToggleActive: () => void
  onEdit: () => void
  onDelete: () => void
}

export default function ProductDetailDrawer({
  product,
  selling,
  onClose,
  onToggleActive,
  onEdit,
  onDelete,
}: ProductDetailDrawerProps) {
  return (
    <Drawer
      anchor="right"
      open={product !== null}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: '420px', maxWidth: '100vw' } } }}
    >
      {product && (
        <div className="flex h-full w-full flex-col items-start bg-white">
          <div className="flex w-full items-start justify-between border-b border-[#dadde1] px-5 py-[18px]">
            <p className="text-base leading-[1.4] font-semibold text-[#20242d]">Detail Produk</p>
            <button
              type="button"
              onClick={onClose}
              className="flex size-[18px] items-center justify-center text-[#6a7789]"
            >
              <CloseIcon size={18} />
            </button>
          </div>

          <div className="flex w-full flex-1 flex-col items-start gap-5 overflow-y-auto p-5">
            <div className="flex w-full items-center gap-3.5">
              <ProductThumbnail src={product.photo_url} alt={product.name} className="size-16 rounded-xl" iconSize={24} />
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                <p className="text-base leading-[normal] font-semibold text-[#20242d]">
                  {product.name}
                </p>
                <div className="flex items-center gap-2">
                  <p className="text-[12.5px] leading-[normal] whitespace-nowrap text-[#8f99a7]">
                    {product.sku}
                  </p>
                  <StatusBadge active={product.active} />
                </div>
              </div>
            </div>

            <div className="h-px w-full bg-[#eceef0]" />

            <div className="flex w-full flex-col items-start gap-3.5 text-xs leading-[1.4]">
              <DetailRow label="Kategori" value={product.category} />
              <CostRows product={product} isBulk={selling?.direct === false} />
              {selling?.direct !== false && (
                <DetailRow label="Harga Jual" value={formatPrice(product.sell_price)} />
              )}
              {selling?.supply && (
                <>
                  {product.pack_unit && <DetailRow label={`Partai per ${product.pack_unit}`} value={formatPackPrice(product)} />}
                  {(!product.pack_price || product.bulk_price) && <DetailRow label={product.pack_unit ? `Partai per ${product.unit}` : 'Harga Partai'} value={formatBulkPrice(product)} />}
                  <DetailRow label="Minimal Order" value={formatMinOrder(product)} />
                  <DetailRow label="Lama Pengerjaan" value={formatLeadTime(product)} />
                </>
              )}
              <DetailRow label="Cara Menyiapkan" value={product.made_to_order ? 'Dibuat saat dipesan' : 'Diproduksi dulu'} />
              <DetailRow label={product.made_to_order ? 'Bisa Dibuat' : 'Stok Tersedia'} value={`${formatNumber(product.stock)} ${product.unit}`} />
              {product.pack_unit && (
                <>
                  {product.stock > 0 && <p className="-mt-2.5 self-end text-[#6a7789]">{formatPacked({ ...product, quantity: product.stock })}</p>}
                  <DetailRow label="Satuan Besar" value={describePack(product)!} />
                </>
              )}
              {product.made_to_order && product.stock <= 0 && <p className="self-end text-[#d1293d]">{soldOutReason(product)}</p>}
              <DetailRow label="Ditambahkan pada" value={formatDate(product.created_at)} />
            </div>

            {product.pack_unit && (
              <InfoNote title={`Isi ${product.pack_unit}nya berubah?`}>Ganti saja isinya. Stok tidak berubah, dan pesanan yang sudah terbit tetap memakai isi yang lama.</InfoNote>
            )}

            <div className="h-px w-full bg-[#eceef0]" />

            <div className="flex w-full flex-col items-start gap-2 text-xs leading-[1.4]">
              <p className="font-medium text-[#8f99a7]">Deskripsi Produk</p>
              <p className="text-[#20242d]">{product.description}</p>
            </div>
          </div>

          <div className="flex w-full flex-col items-start gap-2.5 border-t border-[#eceef0] bg-[#fcfcff] px-5 pt-4 pb-5">
            <div className="flex w-full items-start gap-3">
              <button
                type="button"
                onClick={onToggleActive}
                className="flex h-9 flex-1 items-center justify-center gap-1 rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-4 py-2"
              >
                <DynamicLucideIcon
                  name={product.active ? 'circle-minus' : 'circle-check'}
                  size={18}
                  className="text-[#4e5bd6]"
                />
                <span className="text-sm font-semibold whitespace-nowrap text-[#4e5bd6]">
                  {product.active ? 'Nonaktifkan' : 'Aktifkan'}
                </span>
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="flex h-9 flex-1 items-center justify-center gap-1 rounded-lg bg-[#4e5bd6] px-4 py-2"
              >
                <DynamicLucideIcon name="pencil" size={18} className="text-[#fdfeff]" />
                <span className="text-sm font-semibold whitespace-nowrap text-[#fdfeff]">
                  Ubah Produk
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={onDelete}
              className="flex h-9 w-full items-center justify-center gap-1 rounded-lg border border-[#d1293d] bg-[#fdfeff] px-4 py-2"
            >
              <DynamicLucideIcon name="trash-2" size={18} className="text-[#d1293d]" />
              <span className="text-sm font-semibold whitespace-nowrap text-[#d1293d]">
                Hapus Produk
              </span>
            </button>
          </div>
        </div>
      )}
    </Drawer>
  )
}
