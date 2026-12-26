import type { ApiModule } from '../../../api/apiKeys'
import type { McpConnection } from '../../../api/mcpConnections'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { formatLastUpdated } from '../../../utils/relativeTime'
import { AGENT_COMMAND } from '../../pemasaran/maker'
import { changeableLabels } from './mcpAccess'

type McpConnectionItemProps = {
  connection: McpConnection
  modules: ApiModule[]
  onEditAccess: () => void
  onEditCallback: () => void
  onDisconnect: () => void
}

export default function McpConnectionItem({ connection, modules, onEditAccess, onEditCallback, onDisconnect }: McpConnectionItemProps) {
  const { name, type, key_prefix, last_used_at } = connection
  const canMakeContent = connection.modules.marketing === 'write'
  const changeable = changeableLabels(modules, connection.modules)

  return (
    <li className="flex w-full flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:gap-3">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f7f8fc] text-[#6a7789]">
          <DynamicLucideIcon name={type === 'key' ? 'key-round' : 'bot'} size={18} />
        </span>
        <div className="flex min-w-0 flex-1 flex-col leading-[1.5]">
          <p className="truncate text-sm font-semibold text-[#20242d]">{name}</p>
          <p className="truncate text-xs text-[#6a7789]">{type === 'key' ? <>x-api-key <code>{key_prefix}…</code></> : 'Login Luma'}</p>
          <p className="text-xs text-[#6a7789]">{changeable.length > 0 ? `Baca semua, boleh ubah: ${changeable.join(', ')}` : 'Hanya membaca'}</p>
          {canMakeContent && <p className="text-xs text-[#6a7789]">Konten: {connection.has_callback ? 'dipanggil Luma otomatis' : `ketik ${AGENT_COMMAND} di chat-nya`}</p>}
          {canMakeContent && connection.callback_error && <p className="text-xs text-[#c83e50]">{connection.callback_error}</p>}
          <p className="truncate text-xs text-[#8f99a7]">{last_used_at ? `Terakhir dipakai: ${formatLastUpdated(last_used_at)}` : 'Belum pernah dipakai'}</p>
        </div>
      </div>
      <div className="flex shrink-0 gap-1 self-end sm:self-center">
        {canMakeContent && (
          <button
            type="button"
            onClick={onEditCallback}
            aria-label={`Atur pembuatan konten ${name}`}
            className="rounded-lg px-2 py-2 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            Buat Konten
          </button>
        )}
        <button
          type="button"
          onClick={onEditAccess}
          aria-label={`Atur izin ${name}`}
          className="rounded-lg px-2 py-2 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
        >
          Atur Izin
        </button>
        <button
          type="button"
          onClick={onDisconnect}
          aria-label={`Putuskan ${name}`}
          className="rounded-lg px-2 py-2 text-sm font-semibold text-[#c83e50] hover:bg-[#fdedef]"
        >
          Putuskan
        </button>
      </div>
    </li>
  )
}
