import { X } from 'lucide-react'

type PickedChipsProps = { items: { id: string; name: string }[]; onRemove: (id: string) => void }

/** What was picked one by one, each with a button that takes it out again */
export function PickedChips({ items, onRemove }: PickedChipsProps) {
  if (items.length === 0) return null
  return (
    <ul className="flex w-full flex-wrap gap-2">
      {items.map(({ id, name }) => (
        <li key={id} className="flex max-w-full items-center gap-1 rounded-lg bg-[#edeffb] py-1 pr-1 pl-3 text-[13px] leading-[1.4] font-medium text-[#4e5bd6]">
          <span className="min-w-0 break-words">{name}</span>
          <button type="button" onClick={() => onRemove(id)} aria-label={`Keluarkan ${name}`} className="flex size-7 shrink-0 items-center justify-center rounded-md hover:bg-white">
            <X size={14} />
          </button>
        </li>
      ))}
    </ul>
  )
}
