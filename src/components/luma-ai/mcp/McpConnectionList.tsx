import type { McpConnection } from '../../../api/mcpConnections'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { formatLastUpdated } from '../../../utils/relativeTime'

type McpConnectionListProps = {
  connections: McpConnection[]
  onCreateKey: () => void
  onDisconnect: (connection: McpConnection) => void
}

export default function McpConnectionList({ connections, onCreateKey, onDisconnect }: McpConnectionListProps) {
  return (
    <section className="flex w-full flex-col gap-4 rounded-2xl border border-[#ebedf1] bg-white p-4 sm:p-5">
      <div className="flex w-full items-center justify-between gap-3">
        <h2 className="min-w-0 text-base leading-[1.4] font-semibold text-[#20242d]">AI yang Tersambung</h2>
        <button
          type="button"
          onClick={onCreateKey}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-[#4e5bd6] bg-white px-3 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
        >
          <DynamicLucideIcon name="key-round" size={16} />
          Buat x-api-key
        </button>
      </div>

      {connections.length === 0 ? (
        <p className="py-6 text-center text-sm leading-[1.5] text-[#8f99a7]">
          Belum ada AI yang tersambung. Ikuti langkah di atas untuk mulai.
        </p>
      ) : (
        <ul className="flex w-full flex-col divide-y divide-[#f0f1f5]">
          {connections.map((connection) => (
            <li key={connection.id} className="flex w-full items-center gap-3 py-3 first:pt-0 last:pb-0">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#f7f8fc] text-[#6a7789]">
                <DynamicLucideIcon name={connection.type === 'key' ? 'key-round' : 'bot'} size={18} />
              </span>
              <div className="flex min-w-0 flex-1 flex-col leading-[1.5]">
                <p className="truncate text-sm font-semibold text-[#20242d]">{connection.name}</p>
                <p className="truncate text-xs text-[#6a7789]">
                  {connection.type === 'key' ? <>x-api-key <code>{connection.key_prefix}…</code></> : 'Login Luma'}
                </p>
                <p className="truncate text-xs text-[#8f99a7]">
                  {connection.last_used_at ? `Terakhir dipakai: ${formatLastUpdated(connection.last_used_at)}` : 'Belum pernah dipakai'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onDisconnect(connection)}
                aria-label={`Putuskan ${connection.name}`}
                className="shrink-0 rounded-lg px-2 py-2 text-sm font-semibold text-[#c83e50] hover:bg-[#fdedef]"
              >
                Putuskan
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
