import { Plus } from 'lucide-react'

/** Something that is not in the list yet can be made without leaving the panel */
export const AddButton = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="flex h-11 w-full shrink-0 items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#4e5bd6] text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]">
    <Plus size={16} />
    {label}
  </button>
)
