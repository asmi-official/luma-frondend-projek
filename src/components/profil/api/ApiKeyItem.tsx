import type { ApiKey, ApiModule } from '../../../api/apiKeys'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { formatLastUpdated } from '../../../utils/relativeTime'
import StatusPill from '../../global/StatusPill'

type ApiKeyItemProps = {
  apiKey: ApiKey
  modules: ApiModule[]
  onRevoke: () => void
}

const formatDate = (isoDate: string) =>
  new Date(isoDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

export default function ApiKeyItem({ apiKey, modules, onRevoke }: ApiKeyItemProps) {
  const { name, key_prefix, access, last_used_at, expires_at } = apiKey
  const isExpired = expires_at !== null && new Date(expires_at) <= new Date()
  const opened = modules
    .filter(({ key }) => access.modules[key])
    .map(({ key, label }) => ({ key, label, level: access.modules[key] === 'write' ? 'baca & ubah' : 'baca' }))
  const branches = access.branch_ids ? `${access.branch_ids.length} cabang` : 'Semua cabang'
  const scope = access.test ? 'Salinan usaha' : branches
  const validity = expires_at ? `Berlaku sampai ${formatDate(expires_at)}` : 'Berlaku sampai dicabut'
  const usage = last_used_at ? `Terakhir dipakai: ${formatLastUpdated(last_used_at)}` : 'Belum pernah dipakai'

  return (
    <li className="flex w-full flex-col gap-3 rounded-xl border border-[#eef0f4] p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#eef0ff] text-[#4e5bd6]">
          <DynamicLucideIcon name="key-round" size={18} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-semibold wrap-anywhere text-[#20242d]">{name}</p>
            {access.test && <StatusPill tone="amber">Uji coba</StatusPill>}
            {isExpired && <StatusPill tone="red">Kedaluwarsa</StatusPill>}
          </div>
          <code className="text-xs break-all text-[#6a7789]">{key_prefix}…</code>
        </div>
        <button
          type="button"
          onClick={onRevoke}
          aria-label={`Cabut key ${name}`}
          className="shrink-0 rounded-lg px-2 py-2 text-sm font-semibold text-[#c83e50] hover:bg-[#fdedef]"
        >
          Cabut
        </button>
      </div>
      <ul className="flex flex-wrap gap-1.5" aria-label="Data yang dibuka">
        {opened.map(({ key, label, level }) => (
          <li key={key} className="rounded-md bg-[#f5f6fa] px-2 py-1 text-xs text-[#20242d]">
            {label} <span className="text-[#6a7789]">({level})</span>
          </li>
        ))}
      </ul>
      <p className="text-xs leading-[1.5] text-[#6a7789]">
        {scope} · {validity} · {usage}
      </p>
    </li>
  )
}
