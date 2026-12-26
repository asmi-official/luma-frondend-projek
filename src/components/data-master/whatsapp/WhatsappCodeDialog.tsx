import { CircleCheck, LoaderCircle } from 'lucide-react'
import CopyButton from '../../global/CopyButton'
import DialogPanel from '../../global/DialogPanel'

type WhatsappCodeDialogProps = {
  open: boolean
  onClose: () => void
  isLinked: boolean
  code: string | undefined
  phone: string
  error: string | null
  isLoading: boolean
  onNewCode: () => void
}

const STEPS = [
  'Buka WhatsApp di HP dengan nomor itu.',
  'Buka Perangkat Tertaut (titik tiga di Android, Pengaturan di iPhone), lalu Tautkan Perangkat.',
  'Pilih "Tautkan dengan nomor telepon saja".',
  'Ketik kode di atas. Halaman ini berubah sendiri kalau sudah berhasil.',
]

/** The one-time code that lets Luma send from the owner's WhatsApp, typed there instead of scanning a QR */
export default function WhatsappCodeDialog({ open, onClose, isLinked, code, phone, error, isLoading, onNewCode }: WhatsappCodeDialogProps) {
  return (
    <DialogPanel open={open} onClose={onClose} title="Hubungkan WhatsApp" subtitle={`Cukup sekali, untuk nomor ${phone}`} width={460}>
      <div className="flex flex-col gap-5 px-4 py-5 sm:px-7">
        {isLinked ? (
          <div role="status" className="flex flex-col items-center gap-2 py-4 text-center">
            <CircleCheck size={40} className="text-[#149042]" />
            <p className="text-base font-semibold text-[#20242d]">WhatsApp sudah terhubung</p>
            <p className="text-[13px] leading-[1.5] text-[#6a7789]">Invoice pesanan berikutnya terkirim otomatis dari nomor ini.</p>
          </div>
        ) : (
          <>
            {error ? (
              <p role="alert" className="rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3 text-[13px] leading-[1.4] text-[#a72131]">
                {error}
              </p>
            ) : (
              <div className="flex min-h-[76px] items-center justify-between gap-3 rounded-xl bg-[#f7f8fc] px-4 py-3">
                {isLoading || !code ? (
                  <p className="flex items-center gap-2 text-[13px] text-[#6a7789]">
                    <LoaderCircle size={16} className="animate-spin" /> Meminta kode ke WhatsApp...
                  </p>
                ) : (
                  <>
                    <p className="text-2xl font-bold tracking-wider whitespace-nowrap text-[#4e5bd6]">{code}</p>
                    <CopyButton value={code.replace('-', '')} label="Kode" />
                  </>
                )}
              </div>
            )}

            <ol className="flex flex-col gap-3">
              {STEPS.map((step, index) => (
                <li key={step} className="flex items-start gap-3 text-[13px] leading-[1.5] text-[#20242d]">
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#edeffb] text-xs font-semibold text-[#4e5bd6]">
                    {index + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>

            <button
              type="button"
              onClick={onNewCode}
              disabled={isLoading}
              className="h-9 self-start rounded-lg border border-[#4e5bd6] px-3 text-[13px] font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:opacity-60"
            >
              Minta Kode Baru
            </button>

            <p className="rounded-xl border border-[#f1d8c5] bg-[#fff4e8] px-4 py-3 text-xs leading-[1.5] text-[#8a5a3c]">
              Pengiriman ini memakai layanan tidak resmi, jadi WhatsApp bisa membatasi atau memblokir nomornya. Chat nomor ini ikut tersinkron
              ke server Luma, tetapi hanya dipakai untuk mengirim invoice.
            </p>
          </>
        )}
      </div>
    </DialogPanel>
  )
}
