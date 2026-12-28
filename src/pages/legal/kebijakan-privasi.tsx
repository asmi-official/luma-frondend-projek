import LegalPage, { type LegalSection } from '../../components/legal/LegalPage'

const SECTIONS: LegalSection[] = [
  {
    title: 'Data yang kami simpan',
    points: [
      'Akun: nama, email, nomor telepon, foto profil, dan password dalam bentuk acak yang tidak bisa dibaca.',
      'Usaha: cabang, produk, stok, promo, karyawan, transaksi, pengeluaran, dan file yang kamu unggah.',
      'Pelanggan usahamu: nama dan nomor WhatsApp yang diisi saat memesan atau meminta struk.',
      'Percakapan dengan Chat AI dan konten yang dibuat lewat Luma.',
    ],
  },
  {
    title: 'Data dari Instagram, Facebook, dan TikTok',
    intro: 'Data ini hanya diambil setelah kamu menghubungkan akunmu dan menyetujui izinnya di halaman resmi platform. Luma tidak pernah meminta password sosial mediamu.',
    points: [
      'Profil akun atau Halaman: ID, nama, username, dan foto profil, supaya kamu tahu akun mana yang terhubung.',
      'Token akses, disimpan terenkripsi, untuk memposting konten yang kamu setujui atau jadwalkan.',
      'Statistik Instagram dan Facebook: hasil postingan serta ringkasan umur, gender, dan daerah audiens. Bentuknya angka gabungan, bukan data orang per orang.',
      'Kami tidak menjual data ini dan tidak memakainya untuk menargetkan iklan pihak lain.',
    ],
  },
  {
    title: 'Untuk apa data dipakai',
    points: [
      'Menjalankan fitur yang kamu pakai: kasir, stok, laporan, pesanan, dan jadwal konten.',
      'Membuat jawaban, ringkasan, dan konten AI yang kamu minta.',
      'Mengirim struk, notifikasi, dan kode untuk mengganti password.',
      'Menjaga keamanan dan memperbaiki gangguan.',
    ],
  },
  {
    title: 'Pihak yang ikut memproses data',
    intro: 'Data hanya dikirim sebatas yang dibutuhkan fiturnya.',
    points: [
      'Meta dan TikTok, saat kamu menghubungkan akun atau memposting konten.',
      'Penyedia layanan AI, termasuk akun AI yang kamu sambungkan sendiri, saat kamu memakai fitur AI.',
      'Midtrans, untuk pembayaran nontunai.',
      'WhatsApp dan layanan email, untuk mengirim struk dan kode.',
      'Aplikasi lain yang kamu beri akses lewat API Integrasi atau Luma MCP.',
      'Pihak berwenang, jika diwajibkan oleh hukum.',
    ],
  },
  {
    title: 'Penyimpanan dan keamanan',
    points: [
      'Koneksi ke Luma memakai HTTPS. Token sosial media disimpan terenkripsi.',
      'Karyawan hanya melihat menu dan cabang yang dibuka oleh pemilik usaha.',
      'Data disimpan selama akunmu aktif atau selama diwajibkan oleh hukum.',
      'Luma menyimpan sesi login di browsermu supaya kamu tidak perlu masuk berulang kali.',
    ],
  },
  {
    title: 'Hakmu',
    intro: 'Kamu bisa melihat dan memperbaiki datamu di Luma, memutus akun sosial media kapan saja, serta meminta salinan atau penghapusan data. Caranya ada di halaman Hapus Data. Pelanggan dari usaha yang memakai Luma bisa menghubungi usaha tersebut atau kami.',
  },
  {
    title: 'Perubahan dan kontak',
    intro: 'Perubahan kebijakan diumumkan di halaman ini beserta tanggal berlakunya. Pertanyaan soal privasi bisa dikirim ke WhatsApp Luma di 0857-3083-9962.',
  },
  {
    title: 'Summary in English',
    intro:
      'Luma is a point of sale and business management app. When a business owner connects Instagram, Facebook, or TikTok, Luma stores the account ID, name, username, profile picture, and an encrypted access token, and uses them only to publish content the owner approved or scheduled. For Instagram and Facebook, Luma also shows aggregated insights to the owner. We do not sell this data. Owners can disconnect an account at any time in Luma, which deletes its token, and can request deletion of all their data on the Hapus Data page.',
  },
]

export default function PrivacyPolicy() {
  return (
    <LegalPage
      title="Kebijakan Privasi Luma"
      description="Data apa yang disimpan Luma, untuk apa dipakai, dan bagaimana kamu mengendalikannya."
      updatedAt="28 Desember 2026"
      sections={SECTIONS}
    />
  )
}
