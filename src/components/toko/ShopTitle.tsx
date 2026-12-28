import { ShopAvatar } from './BuyerHeader'

/** Whose shop or menu this is, on the blue header */
export default function ShopTitle({ name, detail }: { name: string; detail: string }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ShopAvatar name={name} isLight />
      <div className="min-w-0">
        <h1 className="line-clamp-2 text-lg leading-[1.25] font-bold break-words">{name}</h1>
        <p className="truncate text-xs leading-[1.5] text-[#e3e5ff]">{detail}</p>
      </div>
    </div>
  )
}
