import { Check, Clock } from 'lucide-react'

type Holder = { name: string; note: string; hasDocument: boolean }

/** Both parties must hold the same document, so this shows who already does */
export default function DocumentHolders({ holders }: { holders: Holder[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {holders.map(({ name, note, hasDocument }) => (
        <li key={name} className="flex items-center justify-between gap-3 text-[13px] leading-[1.5]">
          <span className="min-w-0 break-words">
            <span className="block font-medium text-[#20242d]">{name}</span>
            <span className="text-[#6a7789]">{note}</span>
          </span>
          {hasDocument ? <Check size={18} className="shrink-0 text-[#149042]" aria-label="Sudah memegang" /> : <Clock size={18} className="shrink-0 text-[#b5650a]" aria-label="Belum memegang" />}
        </li>
      ))}
    </ul>
  )
}
