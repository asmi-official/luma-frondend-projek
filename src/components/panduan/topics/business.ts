import type { GuideTopic } from '../types'

export const BUSINESS_TOPICS: GuideTopic[] = [
  {
    id: 'produk',
    title: 'Produk',
    summary: 'Tambah produk, hitung modal, salin ke cabang lain',
    menu: 'Produk',
    sections: [
      {
        title: 'Menambah produk',
        steps: [
          'Buat kategorinya dulu di **Data Master → Kategori** kalau belum ada.',
          'Klik **Tambah Produk**. Isi nama, kategori, satuan, dan deskripsi.',
          'Isi **Harga Modal (HPP)** dan **Harga Jual**. Modalnya bisa diisi sendiri, atau dihitung otomatis dari bahan.',
          'Pilih **Cara Menyiapkan**: **Diproduksi dulu** kalau punya stok sendiri (parfum, roti), lalu isi stoknya. **Dibuat saat dipesan** kalau bahannya yang berkurang saat terjual (kopi, mie ayam).',
          'Tambahkan foto kalau ada, lalu simpan.',
        ],
        note: 'Isiannya mengikuti **Jenis Usaha** cabang. Di cabang **Supply Chain** yang diisi **Harga Partai**, **Minimal Order**, dan **Lama Pengerjaan**, dan produknya tidak tampil di Kasir dan menu QR. Di cabang **Keduanya** semuanya bisa diisi. Isian yang sudah disimpan tidak hilang saat jenis usahanya diganti. Produk yang tidak dijual lagi cukup di-**Nonaktifkan**: tidak muncul di Kasir, menu QR, toko, dan Sales Order baru, tetapi pesanan yang sudah masuk tetap bisa dikirim.',
      },
      {
        title: 'Menjual per karton',
        steps: [
          'Buka **Tambah Produk** atau **Ubah Produk** di cabang **Supply Chain** atau **Keduanya**.',
          'Tekan **Satuan Besar** di bawah stok. Pilih namanya, contoh karton, lalu isi berapa botol di dalamnya.',
          'Pilih **Karton saja** atau **Karton atau botol**, lalu isi harga per kartonnya.',
        ],
        note: 'Stok tetap dihitung per botol, dan Kasir tetap menjual per botol. Isi kartonnya boleh diganti kapan saja: stok tidak berubah, dan pesanan yang sudah terbit tetap memakai isi yang lama.',
      },
      {
        title: 'Menghitung modal otomatis',
        steps: [
          'Isi **Total Belanja** bahannya di **Inventory & GR**. Barang dari **Purchase Order** sudah membawa harganya.',
          'Produk lama: klik **Lihat** di kotak **produk bisa dihitung otomatis**, periksa modal lama dan barunya, lalu klik **Pakai untuk ... Produk**.',
          'Produk lain: buka **Ubah Produk**, lalu pilih **Otomatis dari bahan**. **Biaya Lain** boleh diisi, contoh gas atau ongkos kerja.',
        ],
        note: 'Bahan yang dibeli lebih dulu dihitung lebih dulu. Kalau harga satu bahan belum ada, modal terakhir tetap dipakai sampai harganya diisi. Penjualan yang sudah tercatat tidak berubah. Gaji bulanan dan sewa tidak termasuk.',
      },
      {
        title: 'Menyalin ke cabang lain',
        steps: [
          'Salin kategorinya dulu: buka **Data Master → Kategori**, lalu klik **Salin ke Cabang**.',
          'Buka **Produk** di cabang asalnya, lalu klik **Salin ke Cabang**.',
          'Pilih **Semua produk** atau **Pilih produk**, lalu centang cabang tujuannya.',
          'Untuk produk yang sudah ada di sana, pilih **Perbarui** atau **Lewati**, lalu klik **Salin Produk**.',
          'Kamu bisa langsung membuka menu lain. Persennya terlihat di halaman Produk, dan hasilnya masuk ke notifikasi. Klik **Lihat Detail** di sana untuk melihat apa yang kurang.',
        ],
        note: 'Produk yang kategorinya belum ada di cabang tujuan dilewati. Produk baru tersalin lengkap dengan harga dan stoknya. Stok produk yang sudah ada tidak berubah. Tombolnya muncul kalau cabangmu lebih dari satu.',
      },
    ],
  },
  {
    id: 'kategori',
    title: 'Kategori',
    summary: 'Kelompok produk di tiap cabang',
    menu: 'Kategori',
    sections: [
      { title: 'Menambah kategori', steps: ['Klik **Tambah Kategori**.', 'Isi nama dan deskripsinya, pilih ikon dan warna, lalu simpan.'] },
      {
        title: 'Menyalin ke cabang lain',
        steps: ['Klik **Salin ke Cabang**.', 'Pilih kategorinya, centang cabang tujuannya, lalu klik **Salin Kategori**.'],
        note: 'Salinannya berjalan sendiri dan hasilnya masuk ke notifikasi. Setelah kategorinya ada, produknya disalin dengan **Salin ke Cabang** di menu Produk.',
      },
    ],
  },
  {
    id: 'supplier',
    title: 'Supplier',
    summary: 'Kontak dan rekening tempat membeli bahan',
    menu: 'Supplier',
    sections: [
      {
        title: 'Menambah supplier',
        steps: [
          'Buka menu **Supplier** di grup Supply Chain, lalu klik **Tambah Supplier**.',
          'Isi nama supplier, nama penanggung jawab, nomor WhatsApp, dan alamatnya. Email boleh kosong.',
          'Isi nama bank, nomor rekening, dan pemiliknya, lalu simpan.',
        ],
        note: 'Setiap cabang punya daftar supplier sendiri. Pakai **Chat WhatsApp** di menu titik tiga untuk langsung menghubungi supplier. Grup Supply Chain muncul kalau **Jenis Usaha** cabangnya **Supply Chain** atau **Keduanya**.',
      },
      {
        title: 'Mengubah, menonaktifkan, atau menghapus',
        steps: [
          'Klik titik tiga di supplier yang dituju.',
          'Pilih **Ubah** untuk memperbaiki datanya.',
          'Pilih **Nonaktifkan** kalau sudah tidak dipakai. Datanya tetap ada dan bisa diaktifkan lagi.',
          'Pilih **Hapus** untuk membuangnya dari daftar. Supplier yang sudah punya PO hanya bisa dinonaktifkan.',
        ],
      },
    ],
  },
  {
    id: 'inventory',
    title: 'Inventory & GR',
    summary: 'Catat bahan yang masuk dan takarannya',
    menu: 'Inventory',
    sections: [
      {
        title: 'Mencatat bahan masuk',
        steps: [
          'Klik **Tambah Stok Masuk** dan pilih cabangnya.',
          'Isi nama barang, satuan, dan jumlahnya. Isi **Total Belanja** dari notanya supaya modal produk bisa dihitung.',
          'Pilih produk yang memakainya dan isi **Takaran** untuk satu produk, lalu simpan.',
        ],
        note: 'Belanja barang yang sama lagi? Pakai **Belanja Lagi** di menu titik tiga.',
      },
      { title: 'Yang perlu diketahui', points: [
          'Bahan di sini berkurang saat **Produksi** dimulai, atau saat produk yang **Dibuat saat dipesan** terjual atau dikirim. Yang lama dibeli dipakai lebih dulu.',
          'Bahan habis: produk yang dibuat saat dipesan tidak bisa dijual di Kasir dan menu QR sampai bahannya diisi.',
          'Barang dari **Purchase Order** masuk ke sini sendiri saat diterima.',
        ] },
    ],
  },
  {
    id: 'pengeluaran',
    title: 'Pengeluaran',
    summary: 'Catat belanja dan biaya usaha',
    menu: 'Pengeluaran',
    sections: [
      {
        title: 'Mencatat pengeluaran',
        steps: [
          'Klik **Catat Pengeluaran**. Isi tanggal, cabang, dan supplier.',
          'Tambahkan barangnya: nama, jumlah, satuan, dan harga. Totalnya dihitung otomatis.',
          'Unggah foto struk kalau ada, lalu simpan.',
        ],
        note: 'Hanya pengeluaran berstatus Draft yang masih bisa diubah.',
      },
    ],
  },
  {
    id: 'pemasaran',
    title: 'Pemasaran',
    summary: 'Konten promosi, slide, Story, dan jadwal tayang',
    menu: 'Konten',
    alsoFor: ['Brief & Aset', 'Pustaka Aset', 'Kategori Konten', 'Jadwal Tayang', 'Audiens', 'Akun Sosial Media'],
    sections: [
      {
        title: 'Urutan yang disarankan',
        steps: [
          'Owner menghubungkan akun AI di **AI Connect**. Dipakai untuk membuat gambar dan video.',
          'Owner menghubungkan Instagram, Facebook, atau TikTok di **Akun Sosial Media**.',
          'Isi data brand di **Brief & Aset** dengan **Buat Brief**. Warna brand wajib diisi.',
          'Buka **Konten**, klik **Buat Konten**, lalu tunggu gambar dan caption-nya jadi.',
          'Tinjau hasilnya, lalu setujui supaya bisa tayang.',
        ],
      },
      {
        title: 'Slide dan Story untuk Instagram dan Facebook',
        steps: [
          'Punya gambar yang sudah jadi: buka **Konten**, klik **Unggah**, lalu pilih **Postingan** atau **Story**.',
          'Pilih gambarnya, maksimal 10. Dua gambar atau lebih di Postingan menjadi slide; di Story, setiap gambar menjadi satu Story.',
          'Centang akun tujuan, isi caption, lalu pilih tayang sekarang atau waktu lain.',
          'Mau dibuatkan AI: klik **Buat Konten**, lalu pilih **Slide** atau **Story** di Jenis Konten. Bisa juga di **Jadwal Tayang**.',
        ],
        note: 'Slide dan Story belum bisa diposting otomatis ke TikTok. Story tidak memakai caption.',
      },
      {
        title: 'Membuat gambar dengan AI lain',
        steps: [
          'Pilih **Manual** di **Dibuat Oleh** saat membuat konten atau jadwal.',
          'Buka kontennya, salin briefnya, lalu tempel ke AI mana saja bersama gambar contohnya. AI gratis juga bisa.',
          'Unggah gambarnya, tempel captionnya, lalu klik **Simpan Hasil**.',
        ],
        note: 'Konten yang gagal dibuat AI bisa diselesaikan dengan cara yang sama lewat **Selesaikan sendiri**.',
      },
      {
        title: 'Mengenal audiens',
        points: [
          'Buka **Audiens**. Tab **Dashboard** berisi umur, gender, dan daerah pengikut.',
          'Tab **Log Konten** berisi hasil tiap konten, bisa dicari dan disaring menurut kategori atau jenisnya.',
          'Instagram dan Facebook baru membuka data ini setelah akunnya punya 100 pengikut.',
        ],
        note: 'Facebook tidak lagi memberi umur dan gender, jadi yang tampil hanya daerahnya.',
      },
      {
        title: 'Tayang rutin',
        points: [
          'Pakai **Jadwal Tayang** supaya konten dibuat dan diposting otomatis pada hari dan jam pilihanmu.',
          'Nyalakan **Siapkan seminggu tiap Sabtu** supaya konten Senin sampai Minggu sudah jadi sebelumnya dan sempat kamu cek.',
          'Tambah **Kategori bergantian** supaya isinya tidak promo terus, misalnya hari ini promo dan besok edukasi.',
          'Supaya gambarnya seragam, unggah poster yang kamu suka sebagai **Contoh Gaya** di **Brief & Aset**.',
        ],
      },
    ],
  },
]
