import type { GuideTopic } from '../types'

export const SUPPLIER_PROMO_TOPICS: GuideTopic[] = [
  {
    id: 'promo-supplier',
    title: 'Promo & Bonus dari Supplier',
    summary: 'Promo dan bonus Sales Order yang disetujui supplier',
    menu: 'Debit & Credit Note',
    sections: [
      {
        title: 'Menerbitkan promo',
        steps: [
          'Buka **Debit & Credit Note**, tekan **Buat**, lalu **Promo atau Bonus**. Pilih siapa yang menanggung: **Supplier** atau **Kita sendiri**.',
          'Pilih **Potongan Uang** atau **Barang Gratis**, lalu isi barangnya dan syaratnya.',
          'Untuk **Barang Gratis**, cari barangnya di **Dari Produk** atau **Dari Inventory**. Kalau tidak ada, ketik namanya lalu pilih **Tambah**, contohnya botol kosong. Yang diketik tidak dihitung stoknya.',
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
        note: 'Di toko online, produk yang promo diberi label dan promonya dihitung otomatis di keranjang customer. Kamu melihat potongannya sebelum menekan **Terima Pesanan**. Promo untuk customer tertentu tidak tampil di toko online, jadi pasang lewat **Buat SO**.',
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
    id: 'credit-note',
    title: 'Credit Note untuk Customer',
    summary: 'Potongan untuk customer setelah Sales Order disetujui',
    menu: 'Debit & Credit Note',
    sections: [
      {
        title: 'Kapan memakai credit note',
        points: [
          '**Harga di invoice kemahalan**: harga di Sales Order lebih mahal dari yang disepakati dengan customer.',
          '**Potongan menyusul**: potongan yang dijanjikan, tetapi belum masuk invoice.',
          '**Biaya yang ditalangi customer**: customer membayar dulu biaya yang kamu tanggung, misalnya ongkir.',
        ],
        note: 'Barang rusak atau kurang tetap lewat **Return**, karena stoknya ikut berubah. Credit note tidak mengubah stok.',
      },
      {
        title: 'Membuat credit note',
        steps: [
          'Buka **Debit & Credit Note**, tekan **Buat**, lalu **Credit Note**.',
          'Pilih alasannya, lalu pilih Sales Order-nya. Yang muncul hanya SO yang invoice-nya sudah disetujui customer.',
          'Isi harga yang benar tiap barang, atau jumlah potongannya, lalu penjelasan untuk customer.',
          'Kalau potongannya lebih besar dari sisa tagihan, pilih **Simpan jadi Saldo** atau **Transfer ke customer**.',
          'Tekan **Kirim ke Customer**. Link credit note dikirim ke WhatsApp customer.',
        ],
        note: 'Kalau karyawan yang membuatnya, tombolnya **Minta Izin Owner**. Owner menekan **Izinkan & Kirim** dulu. Total credit note satu SO tidak boleh lebih dari nilai SO-nya.',
      },
      {
        title: 'Setelah customer setuju',
        points: [
          'Tagihan di SO berkurang setelah customer menekan **Saya Setuju**, sama seperti return.',
          '**Saldo**: muncul di **Buat SO** dan **Terima Pesanan** untuk customer yang sama, dan dipotong setelah promo dan diskon. Kalau SO-nya dibatalkan, saldonya kembali.',
          '**Transfer**: customer mengisi rekening di link-nya. Setelah kamu transfer, tekan **Catat Transfer** dan unggah buktinya.',
          'Penjualan di laporan berkurang sebesar potongan tagihan dan transfernya. Saldo baru mengurangi penjualan saat dipakai.',
        ],
        note: 'Kalau customer menekan **Minta Diubah**, statusnya **Customer Minta Diubah**. Tekan **Ubah dan Kirim Lagi**.',
      },
    ],
  },
  {
    id: 'potong-atau-klaim',
    title: 'Potong di Depan atau Klaim di Belakang',
    summary: 'Dua cara mendapat potongan dari supplier, dan cara supaya tidak dobel',
    menu: 'Debit & Credit Note',
    sections: [
      {
        title: 'Potong di depan',
        steps: [
          'Supplier memberi harga lebih murah langsung di Purchase Order. Catat lewat **Buat**, lalu **Harga**, dan kirim ke supplier.',
          'Setelah **Resmi**, harganya terisi sendiri di setiap PO ke supplier itu.',
          'Tidak ada klaim. Harga beli stokmu sudah murah dari awal.',
        ],
        note: 'Pakai cara ini kalau potongannya berlaku untuk semua barang yang kamu beli, tanpa melihat ke mana barangnya dijual.',
      },
      {
        title: 'Klaim di belakang',
        steps: [
          'Supplier menanggung promo untuk customer. Buat lewat **Buat**, lalu **Promo atau Bonus**, pilih **Supplier**, dan tunggu supplier menekan **Saya Setuju**.',
          'Pakai promonya di Sales Order selama tanggalnya berlaku.',
          'Setelah barangnya diterima customer, tagih ke supplier lewat **Debit Note**, lalu **Promo atau Bonus**.',
        ],
        note: 'Pakai cara ini kalau potongannya hanya untuk penjualan tertentu, misalnya promo ke customer atau wilayah tertentu.',
      },
      {
        title: 'Supaya potongannya tidak dobel',
        points: [
          'Satu barang dari satu supplier sebaiknya memakai satu cara saja.',
          'Kalau barangnya sudah punya harga sepakat, muncul peringatan kuning **Harganya sudah dipotong di PO** saat kamu membuat promo atau debit note-nya.',
          'Peringatan itu tidak menghentikan. Lanjutkan kalau supplier memang menyepakati keduanya.',
        ],
      },
    ],
  },
  {
    id: 'debit-credit-note',
    title: 'Debit & Credit Note',
    summary: 'Kesepakatan dan tagihan ke supplier sampai lunas',
    menu: 'Debit & Credit Note',
    sections: [
      {
        title: 'Mencatat harga atau biaya yang disepakati',
        steps: [
          'Tekan **Buat**, lalu pilih **Harga** atau **Biaya**.',
          'Isi supplier, tanggal berlakunya, lalu harga tiap barang atau batas biayanya.',
          'Tekan **Kirim ke Supplier**. Kesepakatannya **Resmi** setelah supplier menekan **Saya Setuju** lewat link WhatsApp.',
        ],
        note: 'Harga yang sudah resmi terisi sendiri saat kamu membuat Purchase Order. Kalau harganya kamu ketik lebih mahal, muncul peringatan.',
      },
      {
        title: 'Menagih salah harga',
        steps: [
          'Tekan **Buat**, **Debit Note**, lalu **Salah Harga**. PO yang lebih mahal dari kesepakatan muncul di atas.',
          'Pilih PO-nya, lalu cek **Harga yang benar**. Selisihnya dihitung sendiri.',
          'Tekan **Kirim Debit Note**.',
        ],
        note: 'Yang ditagih hanya barang yang diterima dan tidak di-return. Tanpa kesepakatan tetap bisa, tetapi bukti dan penjelasannya wajib. Setelah **Lunas**, harga beli stok yang masih ada ikut dibetulkan.',
      },
      {
        title: 'Menagih biaya yang kamu bayar dulu',
        steps: [
          'Catat biayanya di **Pengeluaran** beserta notanya.',
          'Tekan **Buat**, **Debit Note**, lalu **Biaya Pengganti**. Pilih kesepakatannya, PO-nya, dan pengeluarannya.',
          'Tekan **Kirim Debit Note**. Yang ditagih paling banyak sebesar batas yang disepakati.',
        ],
        note: 'Satu pengeluaran hanya untuk satu debit note.',
      },
      {
        title: 'Menagih promo atau bonus',
        steps: [
          'Tekan **Buat**, **Debit Note**, lalu **Promo atau Bonus**. Pilih promonya.',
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
          'Supplier memilih sendiri lewat link: **Transfer** atau **Potong Tagihan**. Untuk bonus bisa juga **Ganti Barang**.',
          'Pilih status **Perlu Dicek**, lalu cocokkan bukti atau barangnya.',
          'Tekan **Setuju** kalau benar, atau **Tidak Sesuai** beserta alasannya.',
        ],
        note: 'Debit note baru **Lunas** setelah kamu setuju dan semuanya sudah diganti. Kalau baru sebagian, supplier mengganti sisanya lewat link yang sama.',
      },
      {
        title: 'Yang berubah setelah disetujui',
        points: [
          '**Transfer**: Pengeluaran berkurang sebesar uang yang masuk.',
          '**Potong Tagihan**: hutang di Purchase Order yang dipilih berkurang. Bisa juga kamu setujui langsung dari **Hutang Piutang**.',
          '**Ganti Barang**: stok bertambah sebanyak yang datang dalam kondisi baik. Barang yang ditambah tanpa stok tidak mengubah Inventory.',
        ],
      },
    ],
  },
]
