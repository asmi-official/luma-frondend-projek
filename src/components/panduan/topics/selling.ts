import type { GuideTopic } from '../types'
import { DEBTS_TOPIC } from './debts'
import { SUPPLIER_PROMO_TOPICS } from './supplierPromos'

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
          'Tulisan **Stok habis** atau **Bahan baku habis**: tekan **Isi Stok**. Kalau tombolnya tidak ada, beri tahu yang mengurus stok.',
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
    summary: 'Pesanan partai, dari masuk sampai dikirim',
    menu: 'Sales Order',
    sections: [
      {
        title: 'Menyiapkan pesanan partai',
        steps: [
          'Di menu **Cabang**, pilih jenis usaha **Supply Chain** atau **Keduanya**. Isi rekeningnya kalau pelanggan boleh membayar lewat transfer.',
          'Di menu **Produk**, isi harga partai, minimal order, dan lama pengerjaannya. Harga per karton juga bisa diisi di situ.',
          'Di menu **Sales Order**, tekan **Link Toko**, lalu kirim link-nya ke pelanggan.',
        ],
        note: 'Satu link berisi produk partai semua cabang Supply Chain. Pelanggan bisa melihat produk tanpa akun, tetapi memesan perlu akun.',
      },
      {
        title: 'Dari pesanan masuk sampai dikirim',
        steps: [
          'Tab **Baru**: tekan **Terima Pesanan** atau **Tolak**. Waktu menerima, pilih cara bayarnya. Invoice berisi link bayar dikirim ke WhatsApp pelanggan.',
          'Tab **Belum Dibayar**: tunggu pelanggan membayar, atau menyetujui DP dan Tempo-nya. Pembayaran lewat Midtrans tercatat dengan sendirinya.',
          'Tab **Dikerjakan**: pesanan yang sudah lunas, DP-nya masuk, atau Tempo-nya disetujui. Yang harus siap duluan ada di atas. Kirim barangnya dengan **Buat DO**.',
          'Tab **DO & POD**: semua surat jalan. Barang yang sudah sampai dikonfirmasi di sini dengan mengunggah POD, yaitu foto surat jalan yang ditandatangani.',
          'Tab **History**: pesanan yang semua barangnya sudah diterima, ditolak, atau dibatalkan.',
        ],
        note: 'Uangnya tercatat di **Riwayat Transaksi** begitu lunas. Pesanan tetap bisa masuk walau stoknya belum ada; stok dicek saat **Buat DO**.',
      },
      {
        title: 'Cara bayar: Lunas, DP, atau Tempo',
        points: [
          '**Lunas**: dibayar penuh dulu, baru dikerjakan.',
          '**DP**: dikerjakan setelah DP masuk. Sisanya dibayar sebelum dikirim, atau setelah barang diterima.',
          '**Tempo**: barang dikirim dulu, dibayar beberapa hari setelah semua barang diterima.',
          'Customer menyetujui jadwalnya lewat link di WhatsApp. Kalau minta diubah, tekan **Ubah Cara Bayar** selama belum ada uang yang masuk.',
          'Kalau barang dikirim sebelum lunas, customer perlu **Batas Hutang** dari Owner. Mengaturnya di menu **Hutang Piutang**.',
        ],
        note: 'Pesanan dihitung sebagai penjualan setelah lunas. Selama belum, sisanya tampil di **Hutang Piutang** dan di Dashboard sebagai barang keluar yang belum dibayar.',
      },
      {
        title: 'Bonus atau potongan yang disimpan untuk customer',
        points: [
          'Bonus dari supplier yang disimpan untuk customer muncul sendiri di **Buat SO** dan **Terima Pesanan**, sesuai nomor WhatsApp-nya.',
          'Semuanya sudah tercentang. Hilangkan centangnya kalau mau dipakai di pesanan lain.',
          'Kalau SO-nya batal, bonusnya kembali dan bisa dibagikan lagi.',
        ],
        note: 'Bonusnya dibagikan dari menu **Purchase Order**. Kalau dibagikan setelah invoice terkirim, kirim ulang invoice-nya supaya customer melihat total yang baru.',
      },
      {
        title: 'Mengirim barang dengan surat jalan (DO)',
        steps: [
          'Buka pesanan di tab **Dikerjakan**, lalu tekan **Buat DO**.',
          'Jumlahnya terisi sebanyak stok yang ada. Yang stoknya kurang bisa dibuat dulu lewat **Buat Produksi**, atau dikirim bertahap.',
          'Periksa alamat dan nama penerimanya.',
          'Tekan **Buat dan Unduh PDF**. Cetak surat jalannya dan bawa bersama barangnya.',
          'Minta penerima menandatangani, lalu foto surat jalannya lewat **Barang Sampai, Unggah POD** di tab **DO & POD**. DO menjadi **Selesai**.',
        ],
        note: 'Stok produk berkurang begitu DO terbit, dan kembali kalau DO dibatalkan. Status pesanan ikut berubah: **Dikirim Sebagian**, **Dalam Pengiriman**, lalu **Selesai**. Setelah semua barang diterima, pesanannya pindah sendiri ke **History**. Salah isi: tekan **Batalkan DO** sebelum fotonya diunggah dan tulis alasannya. DO yang sudah terbit tidak bisa diubah atau dihapus; yang batal tetap tersimpan.',
      },
      {
        title: 'Mengirim lewat jasa angkut (Grab, Lalamove, dan lainnya)',
        steps: [
          'Pesan dulu drivernya di aplikasi jasa angkut, dan sepakati dengan customer siapa yang menanggung ongkir.',
          'Tekan **Buat DO**, pilih **Jasa Angkut**, lalu isi nama driver, HP, plat nomor, dan penanggung ongkirnya. Semuanya wajib sebelum DO terbit.',
          'Cetak surat jalan **2 lembar** dan titipkan ke driver: 1 untuk customer, 1 untuk Anda. Link-nya juga dikirim ke WhatsApp customer.',
          'Setelah barang sampai, customer menandatangani surat jalan dan mengunggah fotonya lewat link. Anda mendapat notifikasi.',
          'Di tab **DO & POD**, buka DO yang bertanda **Cek POD**, lalu tekan **Cek Penerimaan**. Kalau fotonya belum jelas, tekan **Foto tidak jelas, minta foto baru** dan tulis alasannya.',
        ],
        note: 'Kalau drivernya ganti, tekan **Batalkan DO** lalu buat yang baru. Ongkir yang ditanggung penjual masuk ke **Pengeluaran** saat DO selesai. Kertas aslinya boleh menyusul: tekan **Tandai Sudah Kembali** kalau sudah diterima.',
      },
      {
        title: 'Dokumen resmi dan cek keaslian',
        points: [
          'Invoice dan surat jalan yang sama dipegang Anda dan customer. Buka pesanannya, lalu lihat bagian **Dokumen resmi** untuk tahu siapa yang sudah memegang, mengunduh PDF, atau mengirim ulang.',
          'Begitu barang diterima, customer otomatis mendapat surat jalan berstatus **DITERIMA** di WhatsApp.',
          'Setiap dokumen resmi, termasuk **Purchase Order**, punya **QR**. Pindai dengan kamera HP untuk melihat isi aslinya di Luma. Kalau barang, jumlah, atau harganya berbeda dengan PDF yang dipegang, PDF itu sudah diubah.',
          'Dokumen yang sudah batal terlihat **batal** saat QR-nya dipindai.',
        ],
      },
      {
        title: 'Memeriksa bukti transfer',
        steps: [
          'Buka pesanan berstatus **Menunggu Dicek**, lalu buka bukti yang dikirim pelanggan.',
          'Cocokkan dengan uang yang masuk di rekening.',
          'Tekan **Bukti Sesuai** kalau uangnya sudah masuk. Pesanan menjadi lunas dan invoice lunas dikirim ke pelanggan.',
          'Tekan **Tidak Sesuai** kalau belum masuk, dan tulis alasannya. Pelanggan bisa mengirim bukti baru.',
        ],
      },
      {
        title: 'Membuat SO untuk pelanggan',
        steps: [
          'Tekan **Buat SO**, lalu isi nama, nomor WhatsApp, produk, dan jumlahnya.',
          'Simpan. Invoice berisi link bayar dikirim ke WhatsApp pelanggan.',
        ],
        note: 'Pelanggan tidak perlu punya akun. Kalau WhatsApp usaha belum terhubung, salin link bayarnya dari detail pesanan.',
      },
    ],
  },
  {
    id: 'produksi',
    title: 'Produksi',
    summary: 'Olah bahan menjadi stok produk',
    menu: 'Produksi',
    sections: [
      {
        title: 'Membuat produksi',
        steps: [
          'Pastikan bahan dan **Takaran** produknya sudah ada di **Inventory & GR**.',
          'Tekan **Buat Produksi**, lalu pilih produk, jumlah, dan nama yang mengerjakan. Bahannya dihitung sendiri.',
          'Tekan **Mulai Produksi**. Stok bahan langsung berkurang.',
        ],
        note: 'Bahan kurang: kurangi jumlahnya, atau tekan **Buat PO untuk yang kurang**. Dari **Sales Order** juga bisa langsung **Buat Produksi** untuk barang yang stoknya kurang.',
      },
      {
        title: 'Setelah barangnya jadi',
        steps: ['Buka produksinya, lalu tekan **Produksi Selesai**.', 'Isi hasil yang jadi. Kalau kurang dari rencana, tulis catatannya.', 'Tekan **Simpan, Selesai**. Stok produk bertambah sebanyak hasil yang jadi.'],
        note: 'Biaya semua bahannya dibagi hasil yang jadi, jadi yang gagal ikut dihitung di modalnya. Tidak jadi dikerjakan: tekan **Batalkan Produksi** dan tulis alasannya. Semua bahannya kembali ke stok. Produk yang **Dibuat saat dipesan** tidak perlu diproduksi.',
      },
    ],
  },
  {
    id: 'purchase-order',
    title: 'Purchase Order',
    summary: 'Pesan bahan ke supplier sampai masuk stok',
    menu: 'Purchase Order',
    sections: [
      {
        title: 'Membuat PO',
        steps: [
          'Simpan dulu datanya di menu **Supplier**, dan isi alamat cabang di menu **Cabang**.',
          'Tekan **Buat PO**. Pilih supplier, cabang tujuan, dan tanggal dibutuhkan.',
          'Pilih bahan yang pernah dibeli, lalu isi jumlah dan harganya. Kalau belum pernah dibeli, tekan **Bahan Baru** dan isi satuan serta produk yang memakainya.',
          'Pilih **Cara Bayar**: Lunas, DP, atau Tempo.',
          'Tekan **Terbitkan dan Kirim WA**. PDF dan link persetujuannya dikirim ke WhatsApp penanggung jawab supplier.',
        ],
        note: 'Dibeli per karton: tekan **Satuan Besar** di barangnya, lalu isi berapa pcs di dalamnya. PO berikutnya sudah terisi, dan isinya bisa diganti kalau supplier lain berbeda. Stoknya tetap dihitung per pcs. PO yang sudah terbit tidak bisa diubah atau dihapus. Salah isi: tekan **Batalkan PO** dan tulis alasannya, lalu buat yang baru. Yang batal tetap tersimpan.',
      },
      {
        title: 'Persetujuan supplier',
        steps: [
          'Supplier membuka link di WhatsApp, mengecek barang dan harganya, lalu menekan **Saya Setuju** atau **Minta Diubah**. Anda mendapat notifikasi.',
          'Setelah disetujui, PO menjadi **Resmi** dan dokumen resminya terkirim ke supplier. Anda berdua memegang dokumen yang sama.',
          'Kalau supplier minta diubah dan Anda setuju, tekan **Batalkan PO** lalu buat yang baru.',
        ],
        note: 'Supplier lupa menekan setuju? Barangnya tetap bisa diterima dan dibayar. Kalau WhatsApp-nya belum masuk, tekan **Salin** di **Dokumen resmi** dan kirim link-nya sendiri.',
      },
      {
        title: 'Saat barang datang',
        steps: [
          'Buka PO-nya, lalu tekan **Terima Barang**.',
          'Hitung barangnya dan sesuaikan jumlah datang. Foto surat jalan supplier dan isi nama penerimanya.',
          'Tekan **Simpan**. Stok di **Inventory & GR** langsung bertambah.',
        ],
        note: 'Barang yang dipesan per karton diisi per karton, dan yang lepas di sebelahnya. Barang boleh datang bertahap. Kalau sisanya tidak akan dikirim, tekan **Sisanya Tidak Dikirim** dan tulis alasannya. Yang dibayar hanya barang yang datang.',
      },
      {
        title: 'Bonus dan potongan dari supplier',
        steps: [
          'Saat **Buat PO**, tekan **Ada Bonus atau Potongan?**. Pilih barang bonusnya, atau isi potongan harganya.',
          'Sesudah barangnya datang, buka PO-nya. Di bagian **Bonus dari supplier** terlihat berapa yang sudah dan belum dibagikan.',
          'Tekan **Bagikan ke Customer**, lalu pilih **Sales Order** yang sedang berjalan. Kalau belum ada SO, pilih **Customer** supaya bonusnya disimpan dan muncul sendiri di SO berikutnya.',
          'Salah pilih: tekan **Tarik** selama barangnya belum dikirim dan potongannya belum dibayar customer.',
        ],
        note: 'Tidak dibagikan juga boleh. Barangnya tetap jadi stok dan potongannya jadi keuntungan sendiri. Customer tidak melihat nama supplier atau nomor PO. Supplier mendapat laporan berisi nomor SO, nama customer, dan jumlahnya, tanpa harga jual.',
      },
      {
        title: 'Membayar supplier',
        steps: [
          'Tekan **Bayar** (atau **Bayar DP** dan **Bayar Sisa**), lalu transfer ke rekening yang tampil dari rekening usaha.',
          'Unggah bukti transfernya, lalu tekan **Simpan Pembayaran**.',
          'Dokumen **Bukti Pembayaran** langsung dikirim ke WhatsApp supplier. Supplier mengecek rekeningnya, lalu menekan **Uang Sudah Diterima** atau **Belum Diterima**, dan Anda dikabari lewat lonceng.',
        ],
        note: 'Boleh dibayar sebelum atau sesudah barangnya datang. Setiap pembayaran otomatis tercatat di **Pengeluaran** di tanggalnya, dan sisanya tampil di **Hutang Piutang**. Kalau supplier tidak menjawab dalam 3 hari sejak buktinya terkirim, uangnya dianggap sudah diterima. PO pindah ke **History** setelah barangnya lengkap dan uangnya diterima.',
      },
      {
        title: 'Supplier bilang uangnya belum diterima',
        steps: [
          'Buka PO-nya, lalu tekan **Tindak Lanjuti** di bagian bukti pembayaran.',
          'Uangnya memang sudah keluar: tekan **Kirim Bukti Lagi**, boleh dengan foto yang lebih jelas.',
          'Transfernya gagal atau salah rekening: tekan **Batalkan Pembayaran** dan isi alasannya. Tagihannya terbuka lagi, dan catatannya di **Pengeluaran** ikut dibalik.',
        ],
      },
    ],
  },
  {
    id: 'return',
    title: 'Return',
    summary: 'Barang rusak, atau pesanan yang tidak bisa dipenuhi',
    menu: 'Return',
    sections: [
      {
        title: 'Barang rusak dari customer',
        steps: [
          'Tekan **Buat Return**, pilih **Barang Rusak**, lalu pilih DO-nya. Hanya DO yang sudah selesai yang muncul.',
          'Isi jumlah yang rusak, foto barangnya, alasan, dan penyelesaiannya: **Barang Pengganti** atau **Uang Kembali**.',
          'Tekan **Kirim ke Customer**. Customer menerima usulannya di WhatsApp.',
        ],
        note: 'Barang yang dijual per karton boleh dikembalikan per botol. Harganya dihitung dari harga kartonnya. Uang kembali boleh kurang dari harga barangnya kalau memang sepakat begitu.',
      },
      {
        title: 'Pesanan yang tidak bisa dipenuhi',
        steps: [
          'Tekan **Buat Return**, pilih **Tidak Bisa Dipenuhi**, lalu pilih Sales Order-nya. Bisa juga dari detail Sales Order atau Riwayat Transaksi.',
          'Isi jumlah yang tidak bisa dikirim, sesuai hasil bicara dengan customer. Uangnya dihitung otomatis.',
          'Tulis alasannya, lalu tekan **Kirim ke Customer**.',
        ],
        note: 'Sisa pesanan tetap Anda kirim. Kalau semuanya dikembalikan dan belum ada yang dikirim, transaksinya batal otomatis setelah bukti transfernya diunggah.',
      },
      {
        title: 'Menunggu persetujuan',
        steps: [
          'Customer menekan **Saya Setuju** di link WhatsApp. Return menjadi resmi, dan PDF Resmi terkirim ke customer.',
          'Kalau customer menekan **Minta Diubah**, baca permintaannya, tekan **Ubah Jumlah**, lalu kirim lagi.',
          'Kalau customer setuju lewat chat atau telepon, tekan **Catat di sini** dan unggah buktinya.',
        ],
        note: 'Sebelum resmi, jangan kirim uang atau barang dulu. Setiap jumlahnya berubah, customer harus setuju lagi. Return tidak bisa dihapus. Salah isi: tekan **Batalkan Return**, lalu buat yang baru.',
      },
      {
        title: 'Barang pengganti untuk customer',
        steps: [
          'Setelah resmi, buka return-nya, lalu tekan **Buat DO Pengganti**. Jumlahnya sama dengan yang rusak.',
          'Kirim seperti DO biasa: cetak surat jalan, minta tanda tangan, lalu unggah fotonya.',
        ],
        note: 'Return selesai sendiri setelah DO penggantinya diterima. DO ini tanpa tagihan dan mengurangi stok. Barang yang rusak tidak ditambahkan ke stok.',
      },
      {
        title: 'Uang kembali ke customer',
        steps: [
          'Setelah resmi, buka return-nya. Jumlah dan rekening tujuannya tampil di sana.',
          'Transfer dari rekening usaha, unggah buktinya, lalu tekan **Simpan, Return Selesai**. Customer otomatis dikabari.',
        ],
        note: 'Penjualan di Dashboard dan Riwayat Transaksi berkurang di tanggal uangnya dikembalikan. Kalau pesanannya belum lunas, nilai return memotong sisa tagihan dulu, jadi tidak ada uang yang perlu ditransfer.',
      },
      {
        title: 'Return ke supplier',
        steps: [
          'Pilih **Pembelian (PO)**, tekan **Buat Return**, lalu pilih PO yang barangnya rusak.',
          'Isi jumlah, foto, alasan, dan penyelesaiannya, lalu tekan **Kirim ke Supplier**. Stok berkurang setelah supplier setuju.',
          'Barang pengganti: tekan **Terima Pengganti** saat datang. Stoknya bertambah lagi tanpa tagihan baru.',
          'Uang kembali: unggah bukti transfer dari supplier. **Pengeluaran** berkurang sebesar itu.',
        ],
        note: 'Kalau PO-nya belum lunas, nilai return memotong hutang ke supplier dulu.',
      },
    ],
  },
  DEBTS_TOPIC,
  ...SUPPLIER_PROMO_TOPICS,
  {
    id: 'riwayat-transaksi',
    title: 'Riwayat Transaksi',
    summary: 'Cari penjualan, batalkan, lihat laporan kasir',
    menu: 'Riwayat Transaksi',
    sections: [
      {
        title: 'Membatalkan transaksi yang sudah lunas',
        steps: ['Cari transaksinya dan buka detailnya.', 'Klik **Batalkan Transaksi** dan isi alasannya.'],
        note: 'Stok kembali otomatis. Kalau ada produk yang dibuat saat dipesan, jawab dulu **Belum dibuat** (bahannya kembali) atau **Sudah dibuat** (bahannya tetap terpakai). Uang pembeli dikembalikan sendiri olehmu, termasuk yang dibayar lewat QRIS.',
      },
      {
        title: 'Mengembalikan uang Sales Order',
        steps: ['Buka detail transaksinya, lalu tekan **Kembalikan Uang lewat Return**.'],
        note: 'Pembayaran ganda tetap lewat **Batalkan Transaksi**, dan Sales Order-nya tetap jalan.',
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
          'Pilih produknya, lalu simpan. Harga promo dipakai di Kasir dan menu QR selama promonya aktif, dan produknya diberi label diskon.',
        ],
      },
    ],
  },
]
