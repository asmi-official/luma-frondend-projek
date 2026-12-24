type UserAvatarProps = {
  name: string
  photoUrl?: string | null
  /** Tailwind size and text size, e.g. "size-8 text-[13px]" */
  className: string
}

/** The user's photo, or the first letter of the name when there is none */
export default function UserAvatar({ name, photoUrl, className }: UserAvatarProps) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#d9ddfc] font-bold text-[#4e5bd6] ${className}`}
    >
      {photoUrl ? <img src={photoUrl} alt="" className="size-full object-cover" /> : name.charAt(0).toUpperCase()}
    </span>
  )
}
