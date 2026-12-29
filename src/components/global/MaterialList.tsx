import { formatQuantity } from '../../utils/quantity'

type MaterialListProps = { title: string; materials: { name: string; unit: string; quantity: number }[] }

/** How much of each material something took */
export default function MaterialList({ title, materials }: MaterialListProps) {
  return (
    <section className="flex flex-col gap-2.5 rounded-xl border border-[#ebedf1] p-4 text-[13px] leading-[1.5]">
      <h3 className="text-sm font-semibold text-[#20242d]">{title}</h3>
      {materials.map(({ name, unit, quantity }) => (
        <p key={`${name} ${unit}`} className="flex justify-between gap-4 text-[#6a7789]">
          <span className="min-w-0 break-words">{name}</span>
          <span className="shrink-0 font-medium text-[#20242d]">
            {formatQuantity(quantity)} {unit}
          </span>
        </p>
      ))}
    </section>
  )
}
