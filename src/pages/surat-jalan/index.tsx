import { Ban, CircleCheck, CircleX, FileSearch, Truck } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { downloadNote, isNoteMissing, useDeliveryNote, useSendSignedNote, type DeliveryNote as Note } from '../../api/deliveryNote'
import logo from '../../assets/logo.svg'
import { SignedPhotoUpload } from '../../components/delivery-order/SignedPhotoUpload'
import DownloadPdfButton from '../../components/document/DownloadPdfButton'
import LoadState from '../../components/toko/LoadState'
import { formatDay } from '../../components/toko/orderStatus'
import { describePacked, formatPacked } from '../../utils/pack'

const AMBER = 'text-[#b5650a]'
const GREEN = 'text-[#149042]'
const RED = 'text-[#d1293d]'

function describe({ status, branch, received_at, receipt_reject_reason, receipt_uploaded_at }: Note) {
  switch (status) {
    case 'shipping':
      if (receipt_reject_reason) return { title: 'Foto belum sesuai', description: receipt_reject_reason, icon: CircleX, color: RED }
      return { title: 'Barang sedang dikirim', description: `Dari ${branch.name}`, icon: Truck, color: AMBER }
    case 'checking':
      return { title: 'Foto sedang dicek', description: `Terkirim ${formatDay(receipt_uploaded_at!)}. Tidak ada lagi yang perlu Anda lakukan.`, icon: FileSearch, color: AMBER }
    case 'received':
      return { title: 'Barang sudah diterima', description: `Selesai ${formatDay(received_at!)}. Terima kasih.`, icon: CircleCheck, color: GREEN }
    case 'cancelled':
      return { title: 'Pengiriman dibatalkan', description: `Tanyakan ke ${branch.name} untuk pengiriman penggantinya.`, icon: Ban, color: RED }
  }
}

const SIGNING_STEPS = ['Cek jumlah barangnya dengan surat jalan.', 'Tanda tangani 2 lembar surat jalan yang dibawa driver.', 'Foto surat jalan yang sudah ditandatangani, lalu unggah di sini.']

/** What a customer opens from WhatsApp when the goods come with a courier service */
export default function DeliveryNote() {
  const { deliveryId = '' } = useParams()
  const { data: note, isPending, error, refetch } = useDeliveryNote(deliveryId)

  return (
    <main className="min-h-dvh bg-[#f7f8fc] px-4 py-6">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-4">
        {note ? (
          <NoteDetail note={note} />
        ) : (
          <LoadState isPending={isPending} isMissing={isNoteMissing(error)} onRetry={() => void refetch()} subject="Surat jalan" missingHint="Periksa lagi link-nya, atau tanyakan ke penjualnya." />
        )}
      </div>
    </main>
  )
}

function NoteDetail({ note }: { note: Note }) {
  const { title, description, icon: Icon, color } = describe(note)
  const { courier, driver } = note
  const facts = [
    ['Dibawa', [courier, driver.name].filter(Boolean).join(', ')],
    ['HP driver', driver.phone],
    ['Plat nomor', driver.vehicle_no],
    ['Penerima', note.recipient_name],
    ['No. Sales Order', note.so_no],
  ]

  return (
    <>
      <header className="flex flex-col items-center gap-1 rounded-2xl bg-white px-4 py-6 text-center">
        <p className="text-sm font-medium break-all text-[#6a7789]">{note.do_no}</p>
        <Icon size={36} className={`my-1 ${color}`} />
        <h1 className="text-xl font-bold text-[#20242d]">{title}</h1>
        <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{description}</p>
      </header>

      <section className="flex flex-col gap-3 rounded-2xl border border-[#f0f1f5] bg-white p-4 text-[13px] leading-[1.5] sm:p-6">
        <h2 className="text-base font-semibold text-[#20242d]">Yang dikirim</h2>
        <ul className="flex flex-col gap-2">
          {note.items.map(({ received_quantity, ...item }) => (
            <li key={item.id} className="flex justify-between gap-4 font-medium text-[#20242d]">
              <span className="min-w-0 break-words">{item.product_name}</span>
              <span className="max-w-[60%] shrink-0 text-right">
                {/* Less may have arrived than was sent */}
                {received_quantity !== null && received_quantity < item.quantity && `diterima ${formatPacked({ ...item, quantity: received_quantity })} dari `}
                {describePacked(item)}
              </span>
            </li>
          ))}
        </ul>
        <dl className="flex flex-col gap-2 border-t border-dashed border-[#e4e6ed] pt-3">
          {facts.map(
            ([label, value]) =>
              value && (
                <div key={label} className="flex items-start justify-between gap-4">
                  <dt className="shrink-0 text-[#6a7789]">{label}</dt>
                  <dd className="min-w-0 text-right font-medium break-words text-[#20242d]">{value}</dd>
                </div>
              ),
          )}
        </dl>
        {note.status !== 'cancelled' && (
          <>
            <DownloadPdfButton label="Unduh Surat Jalan" onDownload={() => downloadNote(note)} />
            <p className="text-center text-[#6a7789]">Link ini tetap bisa dibuka kapan saja.</p>
          </>
        )}
      </section>

      {courier && note.status === 'shipping' && <SendSignedNote note={note} />}
      <img src={logo} alt="Luma" className="mx-auto h-5" />
    </>
  )
}

function SendSignedNote({ note }: { note: Note }) {
  const send = useSendSignedNote(note.id)
  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-[#4e5bd6] bg-white p-4 sm:p-6">
      <h2 className="text-base font-semibold text-[#20242d]">Kalau barangnya sudah sampai</h2>
      <ol className="flex flex-col gap-3 text-sm leading-[1.5] text-[#4d5057]">
        {SIGNING_STEPS.map((step, index) => (
          <li key={step} className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#eef0fd] text-xs font-semibold text-[#4e5bd6]">{index + 1}</span>
            {step}
          </li>
        ))}
      </ol>
      <SignedPhotoUpload label="Unggah Foto Surat Jalan" doNo={note.do_no} submitLabel="Kirim Foto" onUpload={send.mutateAsync} />
      <p className="text-center text-[13px] leading-[1.5] text-[#6a7789]">Simpan 1 lembar untuk Anda. Lembar lainnya milik penjual.</p>
    </section>
  )
}
