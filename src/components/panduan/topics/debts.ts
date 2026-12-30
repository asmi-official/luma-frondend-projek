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
      steps: ['Buka tab **Hutang** kalau tabnya ada, lalu pilih tagihannya untuk membuka PO-nya.', 'Tekan **Bayar DP** atau **Bayar Sisa** di PO itu.'],
      note: 'Anda diingatkan lewat tombol lonceng dan WhatsApp Owner, 3 hari sebelum dan di hari jatuh tempo.',
    },
  ],
}
