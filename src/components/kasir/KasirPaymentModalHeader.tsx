import { ArrowLeft } from 'lucide-react'

type KasirPaymentModalHeaderProps = {
  title: string
  description: string
  onBack: () => void
  isDisabled?: boolean
}

/** Back button + title of the QRIS / Virtual Account payment modal */
export function KasirPaymentModalHeader({ title, description, onBack, isDisabled = false }: KasirPaymentModalHeaderProps) {
  return (
    <div className="flex items-center gap-3 border-b border-[#f0f1f5] px-4 sm:px-6 pt-6 pb-4">
      <button
        type="button"
        onClick={onBack}
        disabled={isDisabled}
        aria-label="Kembali ke pesanan"
        className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[#f7f8fc] text-[#20242d] hover:bg-[#eceef0] disabled:cursor-wait disabled:opacity-50"
      >
        <ArrowLeft size={16} />
      </button>
      <div className="flex min-w-0 flex-col leading-[1.4]">
        <p className="text-base font-semibold text-[#20242d]">{title}</p>
        <p className="text-xs text-[#8f99a7]">{description}</p>
      </div>
    </div>
  )
}
