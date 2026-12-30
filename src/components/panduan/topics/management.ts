import type { GuideTopic } from '../types'

export const MANAGEMENT_TOPICS: GuideTopic[] = [
  {
    id: 'cabang',
    title: 'Cabang',
    summary: 'Menambah cabang dan mengisinya',
    menu: 'Cabang',
    ownerOnly: true,
    sections: [
      {
        title: 'Menambah cabang',
        steps: [
          'Klik **Tambah Cabang**. Isi nama, alamat, nomor telepon, dan jam operasional.',
          'Pilih **Jenis Usaha**: **Layanan & Penjualan** untuk yang melayani pembeli langsung di Kasir, **Supply Chain** untuk yang memasok usaha lain (misalnya maklon), atau **Keduanya**. Bisa diubah kapan saja lewat **Ubah Cabang**. **Sales Order**, **Produksi**, dan **Debit & Credit Note** hanya tampil untuk dua jenis terakhir; belanja ke supplier (**Purchase Order**, **Return**, **Hutang Piutang**) bisa di semua jenis.',
          'Nyalakan **Aktifkan akun pengelola** kalau cabang itu dipegang orang lain, lalu simpan.',
          'Isi cabangnya dengan **Salin ke Cabang** di menu **Kategori**, lalu di menu **Produk**. Tidak perlu mengetik ulang.',
        ],
      },
      {
        title: 'QR code menu',
        steps: [
          'Di daftar Cabang, buka menu titik tiga lalu klik **QR Code Menu**.',
          'Klik **Unduh Gambar**, lalu cetak.',
        ],
        note: 'Pelanggan yang memindainya melihat produk aktif cabang itu dengan harga promonya, tanpa login. Pelanggan memilih menu dan porsinya, mengisi nama dan nomor WhatsApp, lalu membayar dengan QRIS, Virtual Account, atau e-wallet yang aktif di **Metode Pembayaran**. Tunai tetap lewat kasir. Pesanannya masuk ke **Riwayat Transaksi**; struk PDF-nya terkirim otomatis kalau WhatsApp usaha sudah dihubungkan di **Metode Pembayaran**. Kodenya tetap sama walaupun nama cabang diubah.',
      },
    ],
  },
  {
    id: 'karyawan',
    title: 'Karyawan dan aksesnya',
    summary: 'Membuat role, lalu akun login karyawan',
    menu: 'Karyawan',
    alsoFor: ['Role Pengguna'],
    sections: [
      {
        title: 'Buat role dulu (hanya Owner)',
        steps: ['Buka **Data Master → Role Pengguna**, klik **Tambah Role**. Contoh: Kasir.', 'Centang menu yang boleh dibuka role itu, lalu simpan.'],
      },
      {
        title: 'Lalu tambah karyawannya',
        steps: [
          'Buka **Karyawan**, klik **Tambah Karyawan**. Isi datanya, role, dan cabangnya.',
          'Nyalakan **Aktifkan akses login**, isi username dan password, lalu simpan.',
          'Karyawan masuk di halaman login dengan email dan password itu. Karyawan tidak perlu mendaftar sendiri.',
        ],
        note: 'Karyawan keluar atau lupa password? Buka titik tiga, lalu **Kelola Akses**.',
      },
    ],
  },
  {
    id: 'bantuan',
    title: 'Masih bingung?',
    summary: 'Kirim laporan ke tim Luma',
    menu: 'Bantuan & Feedback',
    sections: [
      {
        title: 'Mengirim laporan',
        steps: [
          'Buka **Bantuan & Feedback**, klik **Tambah Masukan**.',
          'Pilih tipenya, lalu ceritakan masalahnya: menu apa, tombol apa, dan pesan yang muncul.',
          'Lampirkan tangkapan layar, lalu kirim. Tanggapan tim terlihat di detail laporannya.',
        ],
      },
    ],
  },
]
