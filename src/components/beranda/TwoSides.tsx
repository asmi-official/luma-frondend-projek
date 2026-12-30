type Side = { name: string; title: string; items: { title: string; description: string }[] }

const SIDES: Side[] = [
  {
    name: 'ERP',
    title: 'Mengurus barang dan uang',
    items: [
      { title: 'Belanja ke supplier', description: 'Kirim PO lewat WhatsApp, supplier menyetujui dari link, lalu stok bertambah saat barang diterima.' },
      { title: 'Produksi dan modal', description: 'Bahan terpotong sesuai takaran, dan modal per produk dihitung dari harga bahannya.' },
      { title: 'Pesanan partai dan surat jalan', description: 'Terima pesanan per karton, kirim bertahap, dan simpan foto bukti barang diterima.' },
      { title: 'Hutang dan piutang', description: 'Atur bayar lunas, DP, atau tempo, dan lihat siapa yang belum membayar.' },
    ],
  },
  {
    name: 'CRM',
    title: 'Mengurus pelanggan dan penjualan',
    items: [
      { title: 'Kasir', description: 'Terima tunai atau nontunai, promo terhitung sendiri, dan uang di laci dicocokkan saat tutup.' },
      { title: 'Menu QR dan toko online', description: 'Pelanggan memesan dan membayar dari HP, untuk eceran maupun partai.' },
      { title: 'Kabar lewat WhatsApp', description: 'Struk, invoice, dan surat jalan sampai ke WhatsApp pelanggan.' },
      { title: 'Promosi', description: 'Siapkan konten sosial media, jadwalkan, lalu lihat siapa yang menontonnya.' },
    ],
  },
]

/** What each half of Luma does, for visitors who need only one of them */
export default function TwoSides() {
  return (
    <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      {SIDES.map(({ name, title, items }) => (
        <div key={name} className="flex flex-col gap-5">
          <h3 className="flex flex-col gap-1">
            <span className="text-[40px] leading-none font-semibold tracking-[-0.02em] text-[#4752e3] sm:text-[56px]">{name}</span>
            <span className="text-lg font-semibold">{title}</span>
          </h3>
          <dl className="flex flex-col">
            {items.map((item) => (
              <div key={item.title} className="flex flex-col gap-1 border-t border-[#dfe2ee] py-4">
                <dt className="font-semibold">{item.title}</dt>
                <dd className="text-[15px] leading-[1.6] text-[#5a6577]">{item.description}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
