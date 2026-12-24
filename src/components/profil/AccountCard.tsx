import { AtSign, LogOut, Mail, ShieldCheck, type LucideIcon } from 'lucide-react'
import type { ProfileResponse } from '../../api/auth'
import { FormSection } from '../global/FormSection'

type AccountCardProps = {
  profile: ProfileResponse['data']
  onLogout: () => void
}

export default function AccountCard({ profile, onLogout }: AccountCardProps) {
  return (
    <FormSection
      title="Akun"
      description="Dipakai untuk masuk ke Luma."
      className="border border-[#eef0f4] sm:p-6"
      contentClassName="mt-3 flex flex-col"
    >
      <dl className="grid grid-cols-1 divide-y divide-[#f0f1f5] sm:grid-cols-3 sm:gap-4 sm:divide-y-0 xl:grid-cols-1 xl:gap-0 xl:divide-y">
        <AccountItem icon={Mail} label="Email" value={profile.email} />
        <AccountItem icon={AtSign} label="Username" value={profile.username} />
        <AccountItem icon={ShieldCheck} label="Role" value={profile.role} />
      </dl>
      <button
        type="button"
        onClick={onLogout}
        className="mt-3 flex h-10 w-full items-center sm:w-auto sm:self-end xl:w-full justify-center gap-2 rounded-lg bg-[#fdedef] px-4 text-sm font-semibold text-[#c83e50] hover:bg-[#fbdfe3]"
      >
        <LogOut size={16} />
        Keluar
      </button>
    </FormSection>
  )
}

function AccountItem({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 py-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[#eef0ff] text-[#4e5bd6]">
        <Icon size={16} />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-[#8f99a7]">{label}</dt>
        <dd className="text-sm font-medium wrap-anywhere text-[#20242d]">{value}</dd>
      </div>
    </div>
  )
}
