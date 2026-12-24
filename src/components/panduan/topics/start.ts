import type { GuideTopic } from '../types'

export const START_TOPICS: GuideTopic[] = [
  {
    id: 'mulai',
    title: 'Mulai di sini',
    summary: 'Dari baru daftar sampai jualan pertama',
    menu: 'Dashboard',
    ownerOnly: true,
    sections: [
      {
        title: 'Lima langkah supaya bisa jualan',
        steps: [
          'Buka **Data Master → Metode Pembayaran**, klik **Tambah Metode**, pilih **Tunai**. Tanpa ini Kasir belum bisa menerima uang.',
          'Buka **Data Master → Kategori**, klik **Tambah Kategori**. Contoh: Makanan, Minuman.',
          'Buka **Produk**, klik **Tambah Produk**. Isi nama, kategori, satuan, harga, dan stok.',
          'Buka **Kasir**, klik **Buka Kasir**, isi **Modal di Laci** (boleh 0).',
          'Ketuk produknya, pilih **Tunai**, isi **Uang Diterima**, lalu bayar. Penjualan pertamamu langsung masuk ke Dashboard.',
        ],
      },
      {
        title: 'Setelah itu, kalau perlu',
        points: [
          'Pajak: di **Kasir**, klik **Atur** di baris pajak. Cabang baru mulai dari 0%.',
          'Terima QRIS: hubungkan Midtrans di **Metode Pembayaran**.',
          'Punya karyawan: buat **Role Pengguna** dulu, baru **Karyawan**.',
          'Punya cabang lain: tambah di **Cabang**, lalu salin **Kategori** dan **Produk** ke sana.',
        ],
      },
    ],
  },
  {
    id: 'pilih-cabang',
    title: 'Memilih cabang',
    summary: 'Kenapa produk atau angka terlihat kosong',
    sections: [
      {
        title: 'Ganti cabang yang dibuka',
        steps: ['Klik kotak **Bisnis** di atas menu samping.', 'Pilih cabangnya, atau **Semua Cabang** untuk melihat gabungannya.'],
        note: 'Produk, kategori, promo, Kasir, dan Pemasaran punya data sendiri di tiap cabang. Kalau produkmu tidak terlihat, cek dulu cabang yang sedang dibuka.',
      },
    ],
  },
  {
    id: 'akun',
    title: 'Akun dan password',
    summary: 'Ganti nama, lupa password, keluar',
    sections: [
      {
        title: 'Lupa password',
        steps: [
          'Di halaman masuk, klik **Lupa password?** dan isi emailmu.',
          'Buka email dari LUMA dan masukkan 6 angkanya. Cek juga folder Spam. Kodenya berlaku 10 menit.',
          'Isi password baru dua kali, lalu klik **Simpan Password**.',
        ],
      },
      {
        title: 'Mengubah profil atau keluar',
        points: [
          'Klik fotomu di kanan atas untuk mengubah nama, nomor HP, atau foto, lalu **Simpan Perubahan**.',
          'Tombol **Keluar** ada di halaman yang sama.',
        ],
      },
    ],
  },
]
