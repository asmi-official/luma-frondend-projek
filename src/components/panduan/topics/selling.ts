import type { GuideTopic } from '../types'

export const SELLING_TOPICS: GuideTopic[] = [
  {
    id: 'kasir',
    title: 'Kasir',
    summary: 'Buka kasir, jualan, tutup kasir',
    menu: 'Kasir',
    sections: [
      {
        title: 'Menjual',
        steps: [
          'Klik **Buka Kasir** dan isi **Modal di Laci**, yaitu uang kembalian yang sudah ada.',
          'Ketuk produk yang dibeli dan atur jumlahnya. Harga promo dipakai otomatis.',
          'Pilih **Tunai** atau **QRIS**. Untuk Tunai, isi **Uang Diterima** supaya kembaliannya terlihat.',
          'Klik bayar. Kalau pembeli meminta struk, ketik nomor WhatsApp-nya lalu klik **Kirim**, atau klik **Cetak Struk**.',
        ],
      },
      {
        title: 'Ganti shift atau tutup toko',
        steps: ['Klik **Tutup Kasir** di kanan atas.', 'Hitung semua uang tunai di laci, termasuk modalnya, lalu isi **Uang di Laci**.', 'Luma memberi tahu hasilnya: pas, kurang, atau lebih.'],
      },
      {
        title: 'Kalau ada masalah',
        points: [
          'Metode bayar tidak bisa dipilih: minta Owner menyalakannya di **Metode Pembayaran**.',
          'Tulisan **Stok habis**: tambah stoknya lewat **Ubah Produk**.',
        ],
      },
    ],
  },
  {
    id: 'order-customer',
    title: 'Order Customer',
    summary: 'Pesanan dari menu QR yang harus dikirim',
    menu: 'Order Customer',
    sections: [
      {
        title: 'Menyelesaikan pesanan',
        steps: [
          'Buka tab **Belum Dikirim**. Pesanan yang lunas paling dulu ada di paling atas, dan pesanan baru muncul sendiri.',
          'Siapkan semua item di kartunya, lalu antar ke pelanggan sesuai nomor pesanan dan namanya.',
          'Tekan **Sudah Dikirim**. Pesanannya pindah ke tab **History**.',
        ],
        note: 'Pesanan yang belum dibayar tidak muncul di sini, supaya tidak telanjur dibuat.',
      },
      {
        title: 'Kalau ada masalah',
        points: [
          'Salah tekan: buka **History**, lalu tekan tombol panah untuk mengembalikan pesanannya.',
          'Perlu bertanya ke pelanggan: tekan tombol WhatsApp di kartunya.',
          'Karyawan tidak melihat menu ini: Owner menyalakannya di **Role Pengguna**.',
        ],
      },
    ],
  },
  {
    id: 'sales-order',
    title: 'Sales Order',
    summary: 'Pesanan partai dari toko online',
    menu: 'Sales Order',
    sections: [
      {
        title: 'Membuka toko online',
        steps: [
          'Di menu **Cabang**, pilih jenis usaha **Supply Chain** atau **Keduanya**.',
          'Di menu **Produk**, isi harga partai, minimal order, dan lama pengerjaannya.',
          'Di menu **Sales Order**, tekan **Link Toko**, lalu kirim link-nya ke pelanggan.',
        ],
        note: 'Satu link berisi produk partai semua cabang Supply Chain. Pelanggan bisa melihat produk tanpa akun, tetapi memesan perlu akun.',
      },
      {
        title: 'Menjawab pesanan',
        steps: [
          'Buka tab **Menunggu**, lalu pilih pesanannya.',
          'Tekan **Terima** kalau sanggup mengerjakannya. Perkiraan siap dihitung dari hari itu.',
          'Tekan **Tolak** kalau tidak sanggup, dan tulis alasannya. Pelanggan membaca alasan itu.',
        ],
        note: 'Pembayaran belum lewat Luma. Atur DP dan pelunasannya langsung dengan pelanggan.',
      },
    ],
  },
  {
    id: 'riwayat-transaksi',
    title: 'Riwayat Transaksi',
    summary: 'Cari penjualan, batalkan, lihat laporan kasir',
    menu: 'Riwayat Transaksi',
    sections: [
      {
        title: 'Membatalkan transaksi yang sudah lunas',
        steps: ['Cari transaksinya dan buka detailnya.', 'Klik **Batalkan Transaksi** dan isi alasannya.'],
        note: 'Stok kembali otomatis. Uang pembeli dikembalikan sendiri olehmu, termasuk yang dibayar lewat QRIS.',
      },
      {
        title: 'Laporan tutup kasir',
        points: ['Buka tab **Tutup Kasir** untuk melihat modal, penjualan tunai, dan selisih tiap kasir.'],
      },
    ],
  },
  {
    id: 'metode-pembayaran',
    title: 'Metode Pembayaran',
    summary: 'Menyalakan Tunai dan QRIS',
    menu: 'Metode Pembayaran',
    sections: [
      { title: 'Tunai', steps: ['Klik **Tambah Metode**, lalu pilih **Tunai**.', 'Pastikan tombolnya menyala. Tunai tidak butuh Midtrans.'] },
      {
        title: 'QRIS (hanya Owner)',
        steps: [
          'Siapkan akun Midtrans. QRIS di Luma berjalan lewat Midtrans.',
          'Di **Koneksi Midtrans**, klik **Hubungkan** di **Sandbox** untuk mencoba, atau **Production** untuk pembayaran asli.',
          'Ikuti petunjuknya: salin Merchant ID, Client Key, dan Server Key dari Midtrans.',
          'Klik **Tambah Metode**, pilih **QRIS**, lalu nyalakan.',
        ],
        note: 'Selama Sandbox dipakai, Kasir menampilkan **Mode tes** dan uangnya tidak sungguhan. Ganti ke Production sebelum menerima pembeli.',
      },
      {
        title: 'Struk WhatsApp otomatis (hanya Owner)',
        steps: [
          'Di **Struk WhatsApp Otomatis**, klik **Hubungkan**. Nomornya diambil dari **Profil**.',
          'Di WhatsApp nomor itu, buka **Perangkat Tertaut** (titik tiga di Android, Pengaturan di iPhone), klik **Tautkan Perangkat**, lalu pilih tautkan dengan nomor telepon.',
          'Ketik kode dari Luma. Cukup sekali; struk PDF pesanan dari menu QR berikutnya terkirim sendiri setelah dibayar.',
        ],
        note: 'Luma menjadi perangkat tertaut di WhatsApp Anda lewat layanan tidak resmi. Chat nomor itu ikut tersinkron ke server Luma dan hanya dipakai untuk mengirim struk. WhatsApp bisa membatasi nomornya, jadi sebaiknya pakai nomor khusus usaha. Kalau statusnya **Belum terhubung** lagi, ulangi langkah ini.',
      },
    ],
  },
  {
    id: 'promo',
    title: 'Event Promo',
    summary: 'Diskon yang berlaku otomatis di Kasir',
    menu: 'Event Promo',
    sections: [
      {
        title: 'Membuat promo',
        steps: [
          'Klik **Tambah Promo** dan isi nama promonya.',
          'Pilih jenisnya, Diskon atau Harga Spesial, lalu isi nilainya.',
          'Isi tanggal mulai dan berakhir. Jamnya boleh dikosongkan.',
          'Pilih produknya, lalu simpan. Harga promo dipakai di Kasir selama promonya aktif.',
        ],
      },
    ],
  },
]
