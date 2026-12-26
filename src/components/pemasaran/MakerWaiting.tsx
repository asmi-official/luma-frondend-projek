import { Bot, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import { useContentMakers } from '../../api/contentMakers'
import type { MarketingContent } from '../../pages/pemasaran/types'
import CopyButton from '../global/CopyButton'
import { AGENT_COMMAND } from './maker'
import ManualContentPanel from './ManualContentPanel'

/** The way out when an AI fails or is slow */
export function FinishByHand({ content }: { content: MarketingContent }) {
  const [isOpen, setIsOpen] = useState(false)
  if (isOpen) return <ManualContentPanel content={content} />
  return (
    <button
      type="button"
      onClick={() => setIsOpen(true)}
      className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#ebedf1] px-4 py-3 text-left hover:bg-[#f7f8fc]"
    >
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm font-medium text-[#20242d]">Selesaikan sendiri</span>
        <span className="text-xs leading-[1.5] text-[#8f99a7]">Salin briefnya ke AI lain, lalu unggah gambarnya di sini.</span>
      </span>
      <ChevronDown size={18} className="shrink-0 text-[#6a7789]" />
    </button>
  )
}

/** A content that waits for an AI the Owner connected through Luma MCP */
export default function MakerWaiting({ content }: { content: MarketingContent }) {
  const maker = useContentMakers().data?.find(({ id }) => id === content.maker?.id)
  const name = content.maker?.name ?? 'AI-mu'

  return (
    <>
      <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-[#f7f8fc] px-4 py-8 text-center">
        <Bot size={28} className="text-[#4e5bd6]" />
        <p className="text-sm font-medium text-[#20242d]">Menunggu {name}</p>
        {maker?.has_callback === false ? (
          <>
            <p className="max-w-xs text-xs leading-[1.5] text-[#8f99a7]">Buka chat {name}, lalu ketik perintah ini. Hasilnya masuk ke sini sendiri.</p>
            <div className="flex max-w-full items-center gap-2">
              <code className="min-w-0 text-sm break-all text-[#20242d]">{AGENT_COMMAND}</code>
              <CopyButton value={AGENT_COMMAND} label="perintah" />
            </div>
          </>
        ) : (
          <p className="max-w-xs text-xs leading-[1.5] text-[#8f99a7]">Luma memanggil {name} untuk membuat konten ini. Halaman ini diperbarui sendiri.</p>
        )}
        <p className="max-w-xs text-xs leading-[1.5] text-[#8f99a7]">Kalau tidak ada hasil menjelang jam tayang, AI Luma yang membuatnya.</p>
      </div>
      <FinishByHand content={content} />
    </>
  )
}
