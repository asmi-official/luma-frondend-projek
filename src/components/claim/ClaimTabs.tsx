export type ClaimTab = 'notes' | 'credits' | 'agreements'

const TABS: { value: ClaimTab; label: string }[] = [
  { value: 'notes', label: 'Debit Note' },
  { value: 'credits', label: 'Credit Note' },
  { value: 'agreements', label: 'Kesepakatan' },
]

/** What is billed to suppliers, what customers get off, and what suppliers agreed to before */
export function ClaimTabs({ value, onChange }: { value: ClaimTab; onChange: (tab: ClaimTab) => void }) {
  return (
    <div role="tablist" aria-label="Debit note, credit note, dan kesepakatan" className="flex w-full gap-6 border-b border-[#ebedf1]">
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={tab.value === value}
          onClick={() => onChange(tab.value)}
          className={`border-b-2 px-1 pb-2.5 text-sm font-semibold whitespace-nowrap ${tab.value === value ? 'border-[#4e5bd6] text-[#4e5bd6]' : 'border-transparent text-[#6a7789] hover:text-[#20242d]'}`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
