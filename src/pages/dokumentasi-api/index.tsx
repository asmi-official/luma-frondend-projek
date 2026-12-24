import logo from '../../assets/logo.svg'
import CodeBlock from '../../components/dokumentasi-api/CodeBlock'
import DocSection from '../../components/dokumentasi-api/DocSection'
import EndpointList from '../../components/dokumentasi-api/EndpointList'
import { api } from '../../lib/axios'

// the address may be relative ("/api") when the frontend and backend share a domain
const API_URL = new URL(api.defaults.baseURL ?? '/api', window.location.origin).toString().replace(/\/+$/, '')

const FIRST_REQUEST = `curl "${API_URL}/products?limit=10" \\
  -H "X-Api-Key: KEY_KAMU"`

const FILTER_REQUEST = `curl --get "${API_URL}/products" \\
  -H "X-Api-Key: KEY_KAMU" \\
  --data-urlencode 'filter=[{"key":"active","operator":"equal","value":true}]' \\
  --data-urlencode "sort=created_at" --data-urlencode "order=desc"`

const LIST_REPLY = `{
  "status": "success",
  "message": "...",
  "data": [ { "id": "...", "name": "Es Teh", "sell_price": "5000.00", "stock": 9 } ],
  "meta": { "page": 1, "limit": 10, "total": 1, "total_pages": 1 }
}`

const ORDER_REQUEST = `curl -X POST "${API_URL}/transactions" \\
  -H "X-Api-Key: KEY_KAMU" \\
  -H "Content-Type: application/json" \\
  -d '{
    "company_id": "ID_CABANG",
    "payment_method": "QRIS",
    "total": 11000,
    "items": [ { "product_id": "ID_PRODUK", "quantity": 2 } ]
  }'`

const ERROR_REPLY = `{
  "status": "fail",
  "message": "Validasi gagal",
  "errors": [ { "field": "name", "message": "Nama wajib diisi" } ]
}`

const ERRORS = [
  ['400', 'Isian salah. Rinciannya ada di errors.'],
  ['401', 'Key salah, sudah kedaluwarsa, atau sudah dicabut.'],
  ['403', 'Key tidak punya izin untuk data atau tindakan itu.'],
  ['404', 'Data tidak ada, atau ada di cabang yang tidak dibuka untuk key ini.'],
  ['409', 'Bentrok dengan data lain, misalnya stok kurang atau harga sudah berubah.'],
  ['429', 'Lebih dari 120 permintaan per menit. Tunggu sesuai detik di header Retry-After.'],
]

/** Public page: an Owner sends its link to whoever builds their app */
export default function ApiDocs() {
  return (
    <main className="min-h-screen bg-[#f7f8fc] px-4 py-6 sm:py-10">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <header className="flex flex-col gap-2">
          <img src={logo} alt="Luma" className="h-8 self-start" />
          <h1 className="pt-3 text-2xl leading-[1.3] font-semibold text-[#20242d]">Dokumentasi API Luma</h1>
          <p className="text-sm leading-[1.6] text-[#6a7789]">
            Untuk developer yang menghubungkan aplikasi khusus atau aplikasi lain ke data usaha di Luma.
          </p>
        </header>

        <DocSection title="Mulai">
          <ol className="flex list-decimal flex-col gap-1 pl-5">
            <li>Minta x-api-key ke Owner usaha. Owner membuatnya di halaman Profil, bagian API Integrasi.</li>
            <li>Kirim key itu di header X-Api-Key pada setiap permintaan.</li>
            <li>Simpan key di server. Jangan menaruhnya di kode website atau aplikasi HP, karena siapa pun bisa membacanya.</li>
          </ol>
          <CodeBlock title="Alamat API" code={API_URL} />
          <CodeBlock title="Permintaan pertama" code={FIRST_REQUEST} />
          <p>Key hanya membuka data dan cabang yang dipilih Owner, dan bisa dicabut kapan saja.</p>
        </DocSection>

        <DocSection title="Mencoba tanpa mengubah data asli">
          <p>
            Minta key uji coba dulu ke Owner. Key ini berawalan luma_test_ dan membuka salinan sebagian usahanya, jadi kamu bebas menambah,
            mengubah, dan menghapus data dari laptop sendiri. Alamat dan bentuk balasannya sama dengan key asli.
          </p>
          <ul className="flex list-disc flex-col gap-1 pl-5">
            <li>Pembayaran QRIS, VA, dan e-wallet hanya simulasi. Pesanan berstatus pending, lalu lunas saat kamu memanggil check-payment.</li>
            <li>Isinya paling banyak 3 cabang dan 20 produk yang mewakili tiap kategori, promo, dan stok menipis.</li>
            <li>Harga modal, data karyawan, transaksi, dan pengeluarannya data contoh, bukan yang sebenarnya.</li>
            <li>Konten AI dan posting ke sosial media tidak jalan dengan key uji coba.</li>
            <li>Owner bisa menyalin data terbaru kapan saja lewat Salin Ulang Data di Profil. Perubahanmu hilang dan ID datanya berubah.</li>
          </ul>
          <p>
            Kalau aplikasinya sudah siap, ganti dengan key asli yang berawalan luma_api_. ID produk, cabang, dan data lain berbeda, jadi ambil
            dari API, jangan ditulis tetap di kode.
          </p>
        </DocSection>

        <DocSection title="Membaca daftar">
          <p>
            Semua daftar dibagi per halaman dengan page dan limit (maksimal 100). Banyak daftar juga menerima search, sort, order, dan filter
            berupa JSON. Operator filter: equal, notEqual, like, in, gt, gte, lt, lte.
          </p>
          <CodeBlock title="Contoh filter" code={FILTER_REQUEST} />
          <CodeBlock title="Bentuk balasan" code={LIST_REPLY} />
        </DocSection>

        <DocSection title="Membuat pesanan">
          <p>
            payment_method diisi TUNAI, QRIS, VA (tambah bank), atau E-WALLET (tambah ewallet, dan phone untuk OVO). Metodenya harus aktif di
            usaha itu.
          </p>
          <p>
            total adalah harga setelah promo ditambah pajak cabang itu (tax_rate di /cabangs, dalam persen; dibulatkan ke rupiah). Luma menghitung ulang dari harga di server, dan menolak dengan 409 kalau hasilnya
            berbeda. TUNAI langsung lunas dan mengurangi stok; metode lain berstatus pending sampai dibayar.
          </p>
          <p>Khusus TUNAI, cash_received (uang yang diterima dari pelanggan) boleh ikut dikirim supaya kembaliannya tercatat.</p>
          <CodeBlock title="Contoh pesanan QRIS" code={ORDER_REQUEST} />
        </DocSection>

        <DocSection title="Kalau gagal">
          <CodeBlock title="Bentuk error" code={ERROR_REPLY} />
          <dl className="flex flex-col divide-y divide-[#f0f1f5]">
            {ERRORS.map(([status, meaning]) => (
              <div key={status} className="flex gap-4 py-2">
                <dt className="w-10 shrink-0 font-semibold text-[#20242d]">{status}</dt>
                <dd className="min-w-0">{meaning}</dd>
              </div>
            ))}
          </dl>
        </DocSection>

        <DocSection title="Daftar alamat">
          <p>Nama kelompok sama dengan pilihan izin saat Owner membuat key.</p>
          <EndpointList />
        </DocSection>
      </div>
    </main>
  )
}
