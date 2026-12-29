import { useState } from 'react'
import { useSendTransferProof, type BankAccount, type SalesInvoice } from '../../api/salesInvoice'
import { getApiErrorMessage } from '../../lib/apiError'
import type { Attachment } from '../../utils/attachment'
import { formatRupiahWithPrefix } from '../../utils/currency'
import AttachmentPreviewModal from '../global/AttachmentPreviewModal'
import AttachmentUpload from '../global/AttachmentUpload'
import { FormErrorMessage } from '../global/FormDrawer'
import { CopyRow } from '../riwayat-transaksi/VaDetails'

type TransferPaymentProps = { invoice: SalesInvoice; account: BankAccount }

/** The branch's own bank account, and the proof the supplier checks before the order counts as paid */
export default function TransferPayment({ invoice, account }: TransferPaymentProps) {
  const [proof, setProof] = useState<Attachment | null>(null)
  const [preview, setPreview] = useState<Attachment | null>(null)
  const send = useSendTransferProof(invoice.id)
  const amount = invoice.remaining

  return (
    <div className="flex flex-col gap-4 px-3 pb-3 sm:px-4 sm:pb-4">
      <div className="flex w-full flex-col divide-y divide-[#ebedf1] rounded-xl border border-[#ebedf1] bg-white">
        <div className="px-4 py-3 leading-[1.4]">
          <p className="text-sm font-semibold text-[#20242d]">{account.bank_name}</p>
          <p className="text-[13px] break-words text-[#6a7789]">a.n. {account.account_name}</p>
        </div>
        <CopyRow label="Nomor rekening" value={account.account_no} />
        <CopyRow label="Jumlah transfer" value={String(amount)} display={formatRupiahWithPrefix(amount)} />
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-semibold text-[#20242d]">Bukti transfer</p>
        <AttachmentUpload value={proof} onChange={setProof} onPreview={setPreview} />
      </div>
      <FormErrorMessage message={send.isError ? getApiErrorMessage(send.error, 'Bukti gagal dikirim. Silakan coba lagi.') : null} />
      <button
        type="button"
        disabled={!proof?.file || send.isPending}
        onClick={() => proof?.file && send.mutate(proof.file)}
        className="h-12 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-white hover:bg-[#3f4bc0] disabled:bg-[#c9cdf2]"
      >
        {send.isPending ? 'Mengirim...' : invoice.transferred > 0 ? 'Kirim Bukti Transfer Sisa' : 'Kirim Bukti'}
      </button>
      <AttachmentPreviewModal attachment={preview} title="Bukti transfer" onClose={() => setPreview(null)} />
    </div>
  )
}
