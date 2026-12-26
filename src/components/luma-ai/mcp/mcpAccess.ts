import type { ApiModule } from '../../../api/apiKeys'
import type { McpAccess } from '../../../api/mcpConnections'

/** Every part of the data, open for reading only: how a new connection starts */
export const readOnlyAccess = (modules: ApiModule[]): McpAccess => Object.fromEntries(modules.map(({ key }) => [key, 'read'] as const))

/** Names of the data an AI may change, e.g. ["Produk", "Pemasaran"] */
export const changeableLabels = (modules: ApiModule[], access: McpAccess): string[] =>
  modules.filter(({ key }) => access[key] === 'write').map(({ label }) => label)
