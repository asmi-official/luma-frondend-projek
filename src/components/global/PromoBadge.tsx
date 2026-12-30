/** Red mark in the corner of a product photo; the parent is `relative` */
export default function PromoBadge({ label }: { label: string }) {
  return <span className="absolute top-2 left-2 max-w-[calc(100%-16px)] truncate rounded-full bg-[#d1293d] px-2.5 py-0.5 text-[11px] leading-[1.5] font-semibold text-white">{label}</span>
}
