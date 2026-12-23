import DynamicLucideIcon from '../../icon/DynamicLucideIcon'

type ProductThumbnailProps = {
  src: string | null | undefined
  alt?: string
  /** Size and corner radius, e.g. "size-10 rounded-lg" (the default) or "aspect-[4/3] w-full" */
  className?: string
  /** Background behind the package icon when there is no photo */
  placeholderClassName?: string
  iconSize?: number
}

/** A product's photo, or a package icon when the product has none */
export default function ProductThumbnail({
  src,
  alt = '',
  className = 'size-10 rounded-lg',
  placeholderClassName = 'bg-[#f0f1f5]',
  iconSize = 18,
}: ProductThumbnailProps) {
  if (src) return <img src={src} alt={alt} loading="lazy" className={`shrink-0 object-cover ${className}`} />

  return (
    <span className={`flex shrink-0 items-center justify-center ${placeholderClassName} ${className}`}>
      <DynamicLucideIcon name="package" size={iconSize} className="text-[#8f99a7]" />
    </span>
  )
}
