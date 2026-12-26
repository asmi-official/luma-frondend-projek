import type { GuideTopic } from '../types'

export const AI_TOPICS: GuideTopic[] = [
  {
    id: 'memilih-ai',
    title: 'AI mana yang dipakai?',
    summary: 'Beda Chat AI, AI Connect, dan Luma MCP',
    ownerOnly: true,
    sections: [
      {
        title: 'Tiga menu, tiga kegunaan',
        points: [
          '**Chat AI**: bertanya soal usahamu langsung di Luma. Bisa langsung dicoba 20 pertanyaan tanpa menyambungkan apa pun.',
          '**AI Connect**: menghubungkan akun AI milikmu ke Luma. Dipakai lebih dulu untuk Chat AI dan Insight, juga untuk membuat gambar dan video.',
          '**Luma MCP**: kebalikannya. Claude atau ChatGPT yang biasa kamu pakai jadi bisa membaca data usahamu di Luma, dan mengubah yang kamu izinkan.',
        ],
      },
      {
        title: 'Tanpa AI pun Luma tetap jalan',
        points: ['Kasir, produk, stok, pengeluaran, dan laporan tidak memakai AI. Kamu bisa jualan seperti biasa walau AI sedang limit.'],
      },
    ],
  },
  {
    id: 'chat-ai',
    title: 'Chat AI, dan saat AI limit',
    summary: 'Cara bertanya, dan yang dilakukan kalau gagal menjawab',
    menu: 'Chat AI',
    ownerOnly: true,
    sections: [
      {
        title: 'Bertanya',
        steps: [
          'Tulis pertanyaannya, misalnya "Berapa omzet hari ini?" atau "Produk mana yang stoknya habis?".',
          'Lampirkan foto, PDF, atau Excel kalau perlu.',
          'Minta hasilnya jadi PDF, Word, atau Excel kalau mau disimpan.',
        ],
        note: 'Chat AI hanya membaca data, tidak mengubahnya. Periksa lagi angka yang penting.',
      },
      {
        title: 'Kalau muncul "AI sedang limit"',
        steps: [
          'Tunggu sebentar, lalu tekan **Coba Lagi**. Pertanyaanmu tidak hilang.',
          'Hubungkan akun AI milikmu di **AI Connect** supaya tidak bergantung pada AI bawaan Luma.',
          'Butuh angka sekarang? Lihat **Dashboard**, **Riwayat Transaksi**, atau **Pengeluaran**. Semuanya jalan tanpa AI.',
        ],
      },
      {
        title: 'Kalau muncul "Jatah coba AI sudah habis"',
        points: [
          'AI bawaan Luma hanya untuk mencoba: 20 pertanyaan Chat AI dan 20 Insight Dashboard untuk satu usaha.',
          'Untuk melanjutkan, klik **Sambungkan AI** lalu hubungkan akun AI milikmu. Pemakaiannya mengikuti batas akun itu.',
          'Pertanyaan yang dijawab akun AI milikmu tidak mengurangi jatah coba.',
        ],
      },
    ],
  },
  {
    id: 'ai-connect',
    title: 'AI Connect',
    summary: 'Menghubungkan akun AI milikmu ke Luma',
    menu: 'AI Connect',
    ownerOnly: true,
    sections: [
      {
        title: 'Menghubungkan akun dengan login (Gemini)',
        steps: [
          'Buka **Luma AI → AI Connect**.',
          'Klik **Hubungkan** di Google Gemini.',
          'Login seperti biasa di jendela yang muncul, lalu tunggu sampai statusnya **Terhubung**.',
        ],
      },
      {
        title: 'Menghubungkan ChatGPT atau Claude dengan API key',
        steps: [
          'Buka **Luma AI → AI Connect**, lalu klik **Hubungkan** di ChatGPT atau Claude.',
          'Ikuti langkah di layar untuk membuat API key di situs penyedianya.',
          'Tempel key-nya, lalu klik **Simpan Key**. Key dites dulu, disimpan terenkripsi, dan tidak ditampilkan lagi.',
        ],
        points: ['Biayanya ditagih penyedianya ke akunmu, terpisah dari langganan ChatGPT Plus atau Claude Pro.', 'Claude hanya untuk teks. ChatGPT bisa teks dan gambar.'],
      },
      {
        title: 'Kalau ada masalah',
        points: [
          '**Key ditolak**: buat key baru di situs penyedianya, lalu klik **Ganti Key**.',
          '**Perlu login ulang**: buka titik tiga di akunnya, lalu klik **Login Ulang**.',
          '**Luma AI belum disambungkan**: ini dari sisi server Luma. Laporkan lewat **Bantuan & Feedback**.',
        ],
      },
    ],
  },
  {
    id: 'luma-mcp',
    title: 'Luma MCP',
    summary: 'Pakai Claude atau ChatGPT milikmu untuk membaca dan mengerjakan data Luma',
    menu: 'Luma MCP',
    ownerOnly: true,
    sections: [
      {
        title: 'Menyambungkan',
        steps: [
          'Buka **Luma AI → Luma MCP** dan salin alamatnya.',
          'Pilih aplikasi AI-mu di **Cara Menyambungkan**, lalu ikuti langkahnya.',
          'Saat halaman izin Luma terbuka, pilih data yang boleh diubah, lalu klik **Izinkan**.',
          'Tanyakan ke AI-mu, misalnya "Berapa penjualan Luma saya minggu ini?".',
        ],
        note: 'Bawaannya AI itu hanya bisa membaca. Klik **Putuskan** kapan saja untuk mencabutnya.',
      },
      {
        title: 'Membiarkan AI mengerjakan',
        points: [
          'Klik **Atur Izin** di AI yang tersambung, lalu pilih **Baca & ubah** untuk data yang boleh diubah.',
          'Dengan izin **Pemasaran**, AI-mu bisa mendesain gambar konten sendiri dan menjadwalkannya. Berguna saat akun AI di AI Connect sedang gagal.',
          'Minta AI menunjukkan gambarnya dulu sebelum dijadwalkan, karena konten itu tayang sendiri sesuai jadwalnya.',
        ],
      },
      {
        title: 'Membuat konten dengan AI-mu',
        steps: [
          'Beri AI itu izin **Baca & ubah** untuk **Pemasaran**.',
          'Di **Buat Konten** atau **Jadwal Tayang**, pilih AI itu di **Dibuat Oleh**.',
          'Buka chat AI-mu dan ketik **/agent-luma-konten**. AI mengambil briefnya, lalu mengirim hasilnya ke Luma.',
        ],
        points: [
          'Punya Claude Pro ke atas? Klik **Buat Konten** di AI yang tersambung supaya Luma yang memanggilnya otomatis.',
          'Kalau AI-mu tidak mengerjakan menjelang jam tayang, AI Luma yang membuatnya.',
        ],
      },
      {
        title: 'Yang perlu diketahui',
        points: [
          'Pertanyaannya memakai kuota akun AI-mu sendiri, jadi tidak terpengaruh limit AI bawaan Luma.',
          'Aplikasi Gemini di HP dan web belum bisa disambungkan. Yang bisa hanya Gemini CLI.',
        ],
      },
    ],
  },
]
