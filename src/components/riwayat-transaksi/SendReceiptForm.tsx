import { useMutation } from '@tanstack/react-query'
import { CircleCheck, MessageCircle } from 'lucide-react'
import { useId, useState } from 'react'
import { sendReceipt } from '../../api/transaction'
import { getApiErrorMessage } from '../../lib/apiError'

type SendReceiptFormProps = { transactionId: string; className?: string }

/** Sends the PDF receipt of a cashier sale to the number the buyer tells, from the business's own WhatsApp */
export function SendReceiptForm({ transactionId, className = '' }: SendReceiptFormProps) {
  const inputId = useId()
  const [phone, setPhone] = useState('')
  const send = useMutation({ mutationFn: () => sendReceipt({ id: transactionId, phone }) })

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        send.mutate()
      }}
      className={`flex w-full flex-col gap-2 text-left text-xs leading-[1.4] ${className}`}
    >
      <label htmlFor={inputId} className="font-medium text-[#20242d]">
        Kirim struk PDF ke WhatsApp pembeli
      </label>
      {send.isSuccess && (
        <p role="status" className="flex items-center gap-1.5 font-medium text-[#149042]">
          <CircleCheck size={14} className="shrink-0" />
          Struk terkirim ke {phone}
        </p>
      )}
      {send.isError && (
        <p role="alert" className="text-[#a72131]">
          {getApiErrorMessage(send.error)}
        </p>
      )}
      <div className="flex gap-2">
        <input
          id={inputId}
          type="tel"
          autoComplete="off"
          placeholder="081234567890"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value)
            send.reset()
          }}
          className="h-10 min-w-0 flex-1 rounded-xl border border-[#e9e9ea] bg-white px-3 text-sm text-[#20242d] outline-none placeholder:text-[#8f99a7] focus:border-[#4e5bd6]"
        />
        <button
          type="submit"
          disabled={!phone.trim() || send.isPending || send.isSuccess}
          className="flex h-10 shrink-0 items-center gap-1.5 rounded-xl bg-[#149042] px-4 text-sm font-semibold text-white hover:bg-[#107536] disabled:opacity-60"
        >
          <MessageCircle size={16} />
          {send.isPending ? 'Mengirim...' : 'Kirim'}
        </button>
      </div>
    </form>
  )
}
