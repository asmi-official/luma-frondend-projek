import type { Cabang } from '../../api/cabang'
import { branchLabel } from '../../hooks/useActiveBranch'
import CheckIcon from '../../icon/CheckIcon'

type BranchChecklistProps = {
  branches: Cabang[]
  value: string[]
  onChange: (ids: string[]) => void
}

/** Tick one or more branches, with "Pilih semua" when there is more than one */
export default function BranchChecklist({ branches, value, onChange }: BranchChecklistProps) {
  const allPicked = value.length === branches.length
  const toggle = (id: string) => onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id])

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-xl border border-[#e9e9ea]">
      {branches.length > 1 && (
        <CheckRow
          label="Pilih semua cabang"
          checked={allPicked}
          onToggle={() => onChange(allPicked ? [] : branches.map((branch) => branch.id))}
        />
      )}
      {branches.map((branch) => (
        <CheckRow
          key={branch.id}
          label={branchLabel(branch)}
          checked={value.includes(branch.id)}
          onToggle={() => toggle(branch.id)}
        />
      ))}
    </div>
  )
}

function CheckRow({ label, checked, onToggle }: { label: string; checked: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      onClick={onToggle}
      className={`flex min-h-11 w-full items-center gap-3 border-b border-[#f0f1f5] px-4 py-2.5 text-left last:border-b-0 ${
        checked ? 'bg-[#f6f7fe]' : 'bg-white hover:bg-[#fafafb]'
      }`}
    >
      <span
        className={`flex size-4 shrink-0 items-center justify-center rounded ${
          checked ? 'bg-[#4e5bd6] text-white' : 'border border-[#cbced2] bg-white'
        }`}
      >
        {checked && <CheckIcon size={11} />}
      </span>
      <span className="min-w-0 text-sm break-words text-[#20242d]">{label}</span>
    </button>
  )
}
