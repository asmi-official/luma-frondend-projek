import { Check } from 'lucide-react'

/** What the supplier gets to see along with the claim */
export const ProofList = ({ items }: { items: string[] }) => (
  <section className="flex w-full flex-col gap-2 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5] text-[#20242d]">
    <h3 className="font-semibold">Bukti yang ikut terkirim</h3>
    <ul className="flex flex-col gap-1.5">
      {items.map((text) => (
        <li key={text} className="flex items-start gap-2">
          <Check size={16} className="mt-0.5 shrink-0 text-[#149042]" />
          {text}
        </li>
      ))}
    </ul>
  </section>
)
