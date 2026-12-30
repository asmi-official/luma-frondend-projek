import { BadgeCheck, Ban, CircleCheck, Clock, Undo2 } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { isReturnMissing, useReturnDocument, type PublicReturn } from '../../api/returnDocument'
import logo from '../../assets/logo.svg'
import { AnswerForm } from '../../components/persetujuan/AnswerForm'
import { ReturnContent } from '../../components/persetujuan/ReturnContent'
import LoadState from '../../components/toko/LoadState'
import { formatDay } from '../../components/toko/orderStatus'

const AMBER = 'text-[#b5650a]'
const GREEN = 'text-[#149042]'
const RED = 'text-[#d1293d]'

/** What happens after both sides agreed, from the side of who reads this */
function nextStep({ type, resolution, seller, cash_amount }: PublicReturn) {
  if (resolution === 'replacement') return type === 'sales' ? `${seller.name} mengirim barang penggantinya.` : `${seller.name} menunggu barang penggantinya.`
  if (cash_amount === 0) return 'Nilainya sudah dipotong dari tagihan.'
  return type === 'sales' ? `${seller.name} akan mentransfer uangnya, lalu Anda dikabari.` : `${seller.name} menunggu uangnya kembali.`
}

function describe(row: PublicReturn) {
  switch (row.status) {
    case 'proposed':
      return { title: 'Setuju dengan return ini?', description: `Dari ${row.seller.name}`, icon: Undo2, color: AMBER }
    case 'revising':
      return { title: 'Permintaan Anda terkirim', description: `${row.seller.name} akan mengirim usulan baru: "${row.change_request}"`, icon: Clock, color: AMBER }
    case 'open':
      return { title: 'Return ini sudah resmi', description: nextStep(row), icon: BadgeCheck, color: GREEN }
    case 'done':
      return { title: 'Return ini selesai', description: `${formatDay(row.finished_at!)}. Terima kasih.`, icon: CircleCheck, color: GREEN }
    case 'cancelled':
      return { title: 'Return ini dibatalkan', description: row.cancel_reason ?? '', icon: Ban, color: RED }
  }
}

/** What a customer or supplier opens from WhatsApp to agree to a return, and later to get the official document again */
export default function ReturnApproval() {
  const { returnId = '' } = useParams()
  const { data: row, isPending, error, refetch } = useReturnDocument(returnId)

  return (
    <main className="min-h-dvh bg-[#f7f8fc] px-4 py-6">
      <div className="mx-auto flex w-full max-w-[520px] flex-col gap-4">
        {row ? (
          <ReturnDetail row={row} />
        ) : (
          <LoadState isPending={isPending} isMissing={isReturnMissing(error)} onRetry={() => void refetch()} subject="Return" missingHint="Periksa lagi link-nya, atau tanyakan ke yang mengirimnya." />
        )}
      </div>
    </main>
  )
}

function ReturnDetail({ row }: { row: PublicReturn }) {
  const { title, description, icon: Icon, color } = describe(row)
  return (
    <>
      <header className="flex flex-col items-center gap-1 rounded-2xl bg-white px-4 py-6 text-center">
        <p className="text-sm font-medium break-all text-[#6a7789]">{row.return_no}</p>
        <Icon size={36} className={`my-1 ${color}`} />
        <h1 className="text-xl font-bold text-[#20242d]">{title}</h1>
        <p className="text-[13px] leading-[1.5] break-words text-[#6a7789]">{description}</p>
      </header>
      <ReturnContent row={row} />
      {row.status === 'proposed' && <AnswerForm key={row.version} row={row} />}
      <img src={logo} alt="Luma" className="mx-auto h-5" />
    </>
  )
}
