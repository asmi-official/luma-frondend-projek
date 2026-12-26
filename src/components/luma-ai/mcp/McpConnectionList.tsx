import type { ApiModule } from '../../../api/apiKeys'
import type { McpConnection } from '../../../api/mcpConnections'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import McpConnectionItem from './McpConnectionItem'

type McpConnectionListProps = {
  connections: McpConnection[]
  modules: ApiModule[]
  onCreateKey: () => void
  onEditAccess: (connection: McpConnection) => void
  onEditCallback: (connection: McpConnection) => void
  onDisconnect: (connection: McpConnection) => void
}

export default function McpConnectionList({ connections, modules, onCreateKey, onEditAccess, onEditCallback, onDisconnect }: McpConnectionListProps) {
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
            <McpConnectionItem
              key={connection.id}
              connection={connection}
              modules={modules}
              onEditAccess={() => onEditAccess(connection)}
              onEditCallback={() => onEditCallback(connection)}
              onDisconnect={() => onDisconnect(connection)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
