import type { GuideTopic } from '../types'

export const SUPPLIER_PROMO_TOPICS: GuideTopic[] = [
  {
    id: 'promo-kesepakatan',
    title: 'Promo & Kesepakatan',
    summary: 'Promo dan bonus Sales Order yang disetujui supplier',
    menu: 'Promo & Kesepakatan',
    sections: [
      {
        title: 'Menerbitkan promo',
        steps: [
          'Tekan **Buat Promo**, lalu pilih siapa yang menanggung: **Supplier** atau **Kita sendiri**.',
          'Pilih **Potongan Uang** atau **Barang Gratis**, lalu isi barangnya dan syaratnya.',
          'Isi tanggal mulai dan selesai. Limit boleh kosong kalau tidak dibatasi.',
          'Tekan **Terbitkan ke Supplier**. Surat Promo dikirim ke WhatsApp supplier.',
          'Setelah supplier menekan **Saya Setuju**, promonya **Resmi** dan bisa dipakai sesuai tanggalnya.',
        ],
        note: 'Promo yang ditanggung sendiri tidak perlu persetujuan supplier. Kalau karyawan yang membuatnya, Owner menekan **Izinkan** dulu.',
      },
      {
        title: 'Memakai promo di pesanan',
        steps: [
          'Buat Sales Order seperti biasa. Promo yang cocok dengan barang dan customer-nya muncul di **Promo yang cocok**.',
          'Pilih promonya. Potongan atau barang gratisnya langsung dihitung. Satu pesanan memakai satu promo.',
          'Kalau limitnya tinggal sedikit, customer mendapat sebatas sisanya. Owner bisa memilih menanggung selisihnya.',
        ],
        note: 'Pesanan yang masuk dari toko online belum bisa memakai promo ini.',
      },
      {
        title: 'Yang dilihat supplier',
        points: [
          'Link promonya selalu berisi nomor SO, nama customer, jumlah barang, dan yang ditanggung supplier. Ringkasannya dikirim tiap Senin kalau ada pemakaian baru.',
          'Harga jual, nomor WhatsApp, dan alamat customer tidak ditampilkan.',
          'Kalau potongannya memakai persen, supplier bisa menghitung harga jualmu. Pilih **Rupiah per barang** kalau tidak mau.',
        ],
      },
      {
        title: 'Mengubah atau menghentikan',
        points: [
          'Sebelum resmi, isinya masih bisa diubah. Supplier menyetujui yang terakhir.',
          'Sesudah resmi, isinya terkunci. Tekan **Hentikan Promo**, lalu buat yang baru.',
          'Supplier juga bisa menghentikannya. Pesanan yang sudah memakai promonya tetap bisa diklaim.',
        ],
      },
    ],
  },
  {
    id: 'debit-credit-note',
    title: 'Debit & Credit Note',
    summary: 'Menagih promo ke supplier sampai lunas',
    menu: 'Debit & Credit Note',
    sections: [
      {
        title: 'Membuat klaim',
        steps: [
          'Tekan **Buat Debit Note**, lalu pilih promonya.',
          'Pilih SO yang diklaim. Yang bisa dipilih hanya SO yang semua barangnya sudah diterima customer.',
          'Kirim ke supplier. Surat Promo, rincian SO, dan bukti barang diterima ikut terkirim tanpa harga jualmu.',
        ],
        note: 'Satu SO hanya bisa diklaim sekali. Klaim harus dibuat sebelum batas klaim promonya. Kamu diingatkan 14, 7, dan 1 hari sebelumnya.',
      },
      {
        title: 'Supplier minta diubah',
        points: ['Kalau hanya bertanya, jelaskan dulu lalu tekan **Kirim Lagi**.', 'Kalau ada SO yang bermasalah, keluarkan SO itu. SO yang dikeluarkan bisa diklaim lagi nanti.'],
      },
      {
        title: 'Mengecek penggantian',
        steps: [
          'Supplier memilih sendiri lewat link: **Ganti Barang**, **Transfer**, atau **Potong Tagihan**.',
          'Buka tab **Perlu Dicek**, lalu cocokkan bukti atau barangnya.',
          'Tekan **Setuju** kalau benar, atau **Tidak Sesuai** beserta alasannya.',
        ],
        note: 'Debit note baru **Lunas** setelah kamu setuju dan semuanya sudah diganti. Kalau baru sebagian, supplier mengganti sisanya lewat link yang sama.',
      },
      {
        title: 'Yang berubah setelah disetujui',
        points: [
          '**Transfer**: Pengeluaran berkurang sebesar uang yang masuk.',
          '**Potong Tagihan**: hutang di Purchase Order yang dipilih berkurang.',
          '**Ganti Barang**: stok bertambah sebanyak yang datang dalam kondisi baik.',
        ],
      },
    ],
  },
]
