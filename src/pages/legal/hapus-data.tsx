import DocSection from '../../components/dokumentasi-api/DocSection'
import LegalPage, { type LegalSection } from '../../components/legal/LegalPage'
import { dataDeletionUrl } from '../../lib/consultation'

const SECTIONS: LegalSection[] = [
  {
    title: 'Memutus akun sosial media',
    intro: 'Pemilik usaha bisa melakukannya sendiri tanpa menghubungi kami.',
    points: [
      'Buka Pemasaran, lalu Akun Sosial Media.',
      'Pilih Putuskan pada akun Instagram, Facebook, atau TikTok itu. Token aksesnya langsung dihapus dari Luma.',
      'Kamu juga bisa mencabut izin Luma dari pengaturan aplikasi terhubung di Facebook, Instagram, atau TikTok.',
      'Postingan yang sudah tayang tetap ada di platformnya. Hapus dari sana kalau tidak diinginkan.',
    ],
  },
  {
    title: 'Setelah permintaan dikirim',
    points: [
      'Kami memastikan permintaan benar datang dari pemilik akun.',
      'Data akun, data usaha, dan data sosial media yang tersimpan dihapus paling lama 30 hari setelah itu.',
      'Data yang wajib disimpan menurut hukum bisa disimpan lebih lama, dan kami memberi tahu alasannya.',
      'Kami mengabari lewat WhatsApp setelah selesai.',
    ],
  },
  {
    title: 'In English',
    intro:
      'To delete data obtained from Facebook, Instagram, or TikTok, open Pemasaran, then Akun Sosial Media in Luma and choose Putuskan (disconnect) on the account. Its access token is removed immediately. To delete all your data, send a request with your Luma account email to WhatsApp +62 857-3083-9962. We complete it within 30 days after confirming you own the account.',
  },
]

export default function DataDeletion() {
  return (
    <LegalPage
      title="Hapus Data dari Luma"
      description="Cara memutus akun sosial media dan meminta semua datamu dihapus."
      updatedAt="28 Desember 2026"
      sections={SECTIONS}
    >
      <DocSection title="Menghapus semua data">
        <p>Kirim permintaan lewat WhatsApp dan sebutkan email akun Lumamu.</p>
        <a
          href={dataDeletionUrl()}
          target="_blank"
          rel="noreferrer"
          className="self-start rounded-xl bg-[#4e5bd6] px-4 py-2.5 font-medium text-white no-underline"
        >
          Minta hapus data
        </a>
      </DocSection>
    </LegalPage>
  )
}
