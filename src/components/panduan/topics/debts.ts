import type { GuideTopic } from '../types'

export const DEBTS_TOPIC: GuideTopic = {
  id: 'hutang-piutang',
  title: 'Hutang Piutang',
  summary: 'Tagihan customer dan supplier yang belum lunas',
  menu: 'Hutang Piutang',
  sections: [
    {
      title: 'Memberi batas hutang ke customer (hanya Owner)',
      steps: [
        'Tekan **Batas Hutang**, lalu pilih customer-nya.',
        'Tekan **Beri Batas Hutang**. Isi batas dan jatuh tempo bawaannya.',
        'Tekan **Simpan**. Pesanan DP dan Tempo dari customer itu bisa dibuat sampai batasnya.',
      ],
      note: 'Customer dikenali dari nomor WhatsApp-nya, dan batasnya berlaku di semua cabang.',
    },
    {
      title: 'Menagih customer',
      steps: [
        'Tab **Piutang** berisi tagihan yang belum lunas, yang paling lama telat di atas.',
        'Tekan **Ingatkan** untuk mengirim tagihannya lagi ke WhatsApp.',
        'Uangnya dicek di **Sales Order**, sama seperti pembayaran biasa.',
      ],
      note: 'Customer juga diingatkan otomatis: 3 hari sebelum jatuh tempo, di harinya, sehari sesudahnya, lalu tiap 7 hari. Selama ada tagihan yang telat, DO berikutnya ditahan. Owner bisa menekan **Izinkan Kirim** di pesanannya.',
    },
    {
      title: 'Customer belum bisa membayar (hanya Owner)',
      points: [
        '**Beri Waktu**: pilih tanggal baru dan tulis alasannya. Customer dikabari tanggal barunya.',
        '**Tidak Bisa Ditagih**: tagihannya ditutup, tidak jadi penjualan, dan customer itu tidak bisa berhutang lagi.',
      ],
    },
    {
      title: 'Hutang ke supplier',
      steps: [
        'Buka tab **Hutang**, lalu pilih tagihannya. **Kenapa sisanya segini?** menunjukkan return dan debit note yang sudah memotongnya.',
        'Kalau ada potongan yang **Perlu dicek**, baca suratnya lalu tekan **Setujui Potongan** atau **Tidak Sesuai**.',
        'Kalau ada debit note yang belum dijawab, tekan **Ingatkan Supplier** supaya bisa dipotong dari hutang ini.',
        'Transfer sisanya, isi tanggal, unggah bukti transfer, lalu tekan **Bayar**.',
      ],
      note: 'Bukti bayar yang dikirim ke supplier menyebut debit note dan return yang memotongnya. Anda diingatkan lewat tombol lonceng dan WhatsApp Owner, 3 hari sebelum dan di hari jatuh tempo.',
    },
  ],
}
