import type { ContentMediaType } from '../../pages/pemasaran/types'

/** Typed in the chat of an AI that Luma cannot start by itself */
export const AGENT_COMMAND = '/agent-luma-konten'

/** Who makes the images: Luma's AI, the user by hand, or the id of a connected AI */
export type MakerChoice = 'luma' | 'manual' | (string & {})

type MakerFields = { mcp_connection_id: string | null; is_manual: boolean }

/** Videos are always made by Luma's AI */
export const makerPayload = (choice: MakerChoice, mediaType: ContentMediaType): MakerFields => {
  if (mediaType === 'video' || choice === 'luma') return { mcp_connection_id: null, is_manual: false }
  return choice === 'manual' ? { mcp_connection_id: null, is_manual: true } : { mcp_connection_id: choice, is_manual: false }
}

/** An AI that was disconnected no longer has a `maker`, so its schedule falls back to Luma's AI */
export const makerChoiceOf = (row: { maker: { id: string } | null; is_manual: boolean }): MakerChoice =>
  row.is_manual ? 'manual' : (row.maker?.id ?? 'luma')
