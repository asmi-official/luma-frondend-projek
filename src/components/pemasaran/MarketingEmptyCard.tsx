import DynamicLucideIcon from '../../icon/DynamicLucideIcon'

type MarketingEmptyCardProps = {
  icon: string
  title: string
  description: string
}

/** Empty state of a Pemasaran page: an icon tile instead of an illustration, inside a white card */
export default function MarketingEmptyCard({ icon, title, description }: MarketingEmptyCardProps) {
  return (
    <div className="flex min-h-[300px] w-full flex-col items-center justify-center rounded-2xl border border-[#ebedf1] bg-white px-6 py-10 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-[#edeffb]">
        <DynamicLucideIcon name={icon} size={24} className="text-[#4e5bd6]" />
      </span>
      <h2 className="mt-3 text-sm font-semibold text-[#20242d]">{title}</h2>
      <p className="mt-1 max-w-sm text-xs leading-5 text-[#8b96a6]">{description}</p>
    </div>
  )
}
