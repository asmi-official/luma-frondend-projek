const CELL = 'shrink-0 px-4 py-2.5 text-xs font-medium text-[#797c81]'

/** Column titles above ProductTableRow; the widths are the same there */
export default function ProductTableHeader({ isBulk }: { isBulk: boolean }) {
  return (
    <div className="flex w-full items-center border-b border-[#ebedf1] bg-[#fafafb]">
      <p className="flex-1 px-4 py-2.5 text-xs font-medium text-[#797c81]">Produk</p>
      <p className={`w-[130px] ${CELL}`}>Kategori</p>
      <p className={`w-[160px] ${CELL}`}>Modal</p>
      <p className={`w-[120px] ${CELL}`}>{isBulk ? 'Harga Partai' : 'Harga Jual'}</p>
      <p className={`w-[130px] ${CELL}`}>Untung</p>
      {isBulk && <p className={`w-[130px] ${CELL}`}>Minimal Order</p>}
      <p className={`w-[110px] ${CELL}`}>Stok</p>
      <p className={`w-[110px] ${CELL}`}>Status</p>
      <p className={`w-[56px] text-right ${CELL}`}>Aksi</p>
    </div>
  )
}
