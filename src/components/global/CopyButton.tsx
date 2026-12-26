import { Check, Copy } from 'lucide-react'
import { useState } from 'react'

/** Copies `value`; `label` names it for screen readers ("Salin Nomor Virtual Account") */
export default function CopyButton({ value, label }: { value: string; label: string }) {
  const [isCopied, setIsCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setIsCopied(true)
    } catch {
      // The value stays on screen to be copied by hand
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      aria-label={`Salin ${label}`}
      className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#4e5bd6] bg-white px-3 text-xs font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
    >
      {isCopied ? <Check size={14} /> : <Copy size={14} />}
      {isCopied ? 'Tersalin' : 'Salin'}
    </button>
  )
}
