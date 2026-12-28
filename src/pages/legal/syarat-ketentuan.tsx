import LegalPage, { type LegalSection } from '../../components/legal/LegalPage'

const SECTIONS: LegalSection[] = [
  {
    title: 'Tentang Luma',
    intro: 'Luma adalah aplikasi kasir dan pengelolaan usaha dengan bantuan AI. Dengan mendaftar atau memakai Luma, kamu menyetujui syarat di halaman ini dan Kebijakan Privasi.',
  },
  {
    title: 'Akunmu',
    points: [
      'Isi data yang benar dan jaga kerahasiaan passwordmu.',
      'Pemilik usaha mengatur akses karyawan dan bertanggung jawab atas pemakaian di usahanya.',
      'Segera hubungi kami kalau akunmu dipakai orang lain tanpa izin.',
    ],
  },
  {
    title: 'Pemakaian yang tidak diperbolehkan',
    points: [
      'Melanggar hukum, menipu, atau menjual barang terlarang.',
      'Mengunggah konten yang melanggar hak cipta, merek, atau privasi orang lain.',
      'Mengirim spam atau mencoba menembus keamanan Luma.',
    ],
  },
  {
    title: 'Sosial media',
    points: [
      'Hubungkan hanya akun yang kamu miliki atau kamu diberi izin untuk mengelolanya.',
      'Kamu yang menyetujui atau menjadwalkan konten, dan kamu bertanggung jawab atas isinya.',
      'Pemakaiannya juga mengikuti aturan Instagram, Facebook, dan TikTok. Platform bisa menolak, membatasi, atau menghapus postingan.',
    ],
  },
  {
    title: 'Hasil AI',
    intro: 'Jawaban, angka, dan gambar dari AI bisa keliru. Periksa dulu sebelum dipakai mengambil keputusan atau diposting.',
  },
  {
    title: 'Data dan konten',
    intro: 'Data usaha dan kontenmu tetap milikmu. Kamu memberi Luma izin memprosesnya hanya untuk menjalankan layanan.',
  },
  {
    title: 'Layanan dan biaya',
    points: [
      'Kami berusaha menjaga Luma tetap berjalan, tetapi gangguan dan pemeliharaan bisa terjadi.',
      'Biaya pembayaran nontunai mengikuti ketentuan penyedia pembayaran.',
      'Kalau nanti ada biaya langganan, kami memberi tahu lebih dulu sebelum menagih.',
    ],
  },
  {
    title: 'Berhenti memakai Luma',
    intro: 'Kamu bisa berhenti kapan saja dan meminta datamu dihapus. Kami bisa menutup akun yang melanggar syarat ini.',
  },
  {
    title: 'Hukum dan kontak',
    intro: 'Syarat ini mengikuti hukum Republik Indonesia. Perubahan diumumkan di halaman ini. Pertanyaan bisa dikirim ke WhatsApp Luma di 0857-3083-9962.',
  },
]

export default function TermsOfService() {
  return (
    <LegalPage
      title="Syarat & Ketentuan Luma"
      description="Aturan memakai Luma, termasuk saat menghubungkan akun sosial media."
      updatedAt="28 Desember 2026"
      sections={SECTIONS}
    />
  )
}
