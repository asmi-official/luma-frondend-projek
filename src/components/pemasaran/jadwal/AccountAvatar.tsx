export default function AccountAvatar({ account, size = 'size-8' }: { account: { account_name: string; avatar_url: string | null } | null; size?: string }) {
  if (account?.avatar_url) return <img src={account.avatar_url} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
  return (
    <span className={`flex ${size} shrink-0 items-center justify-center rounded-full bg-[#edeffb] text-[10px] font-semibold text-[#4e5bd6]`}>
      {(account?.account_name ?? '?').charAt(0).toUpperCase()}
    </span>
  )
}
