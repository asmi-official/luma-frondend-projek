import { describe, expect, it } from 'vitest'
import { makerChoiceOf, makerPayload } from './maker'

describe('maker', () => {
  it('sends the connected AI or manual, and always Luma for a video', () => {
    expect(makerPayload('abc', 'image')).toEqual({ mcp_connection_id: 'abc', is_manual: false })
    expect(makerPayload('manual', 'story')).toEqual({ mcp_connection_id: null, is_manual: true })
    expect(makerPayload('manual', 'video')).toEqual({ mcp_connection_id: null, is_manual: false })
  })

  it('falls back to Luma when the AI was disconnected', () => {
    expect(makerChoiceOf({ maker: null, is_manual: false })).toBe('luma')
    expect(makerChoiceOf({ maker: { id: 'abc' }, is_manual: false })).toBe('abc')
  })
})
