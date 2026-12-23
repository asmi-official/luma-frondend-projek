import { Trash2 } from 'lucide-react'
import { useState } from 'react'
import { useChats, useDeleteChat, type ChatSummary } from '../../api/aiChat'
import { useDebouncedValue } from '../../hooks/useDebouncedValue'
import { getApiErrorMessage } from '../../lib/apiError'
import { formatLastUpdated } from '../../utils/relativeTime'
import ConfirmDeleteModal from '../global/ConfirmDeleteModal'
import DrawerPanel from '../global/DrawerPanel'
import { ToolbarSearch } from '../global/ListToolbar'

type ChatHistoryDrawerProps = {
  open: boolean
  /** The chat on screen */
  activeId: string | null
  onClose: () => void
  /** null: an empty chat, after the one on screen was deleted */
  onOpenChat: (id: string | null) => void
}

/** The saved chats of Chat AI: search, open again, delete */
export default function ChatHistoryDrawer({ open, activeId, onClose, onOpenChat }: ChatHistoryDrawerProps) {
  const [search, setSearch] = useState('')
  const [toDelete, setToDelete] = useState<ChatSummary | null>(null)
  const debouncedSearch = useDebouncedValue(search.trim())
  const chats = useChats(debouncedSearch, open)
  const remove = useDeleteChat()
  const items = chats.data?.pages.flatMap((page) => page.data) ?? []

  const handleDelete = () => {
    if (!toDelete) return
    remove.mutate(toDelete.id, {
      onSuccess: () => {
        if (toDelete.id === activeId) onOpenChat(null)
      },
      onSettled: () => setToDelete(null),
    })
  }

  return (
    <DrawerPanel open={open} onClose={onClose} title="Riwayat chat" width={400}>
      <div className="flex flex-col gap-3 p-4">
        <ToolbarSearch value={search} onChange={setSearch} placeholder="Cari judul chat" size="compact" />

        {remove.isError && (
          <p role="alert" className="rounded-xl bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">
            {getApiErrorMessage(remove.error)}
          </p>
        )}
        {chats.isError && (
          <p role="alert" className="rounded-xl bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">
            {getApiErrorMessage(chats.error)}
          </p>
        )}
        {chats.isLoading && <p className="py-6 text-center text-sm text-[#8f99a7]">Memuat…</p>}
        {chats.isSuccess && items.length === 0 && (
          <p className="py-6 text-center text-sm text-[#8f99a7]">{debouncedSearch ? 'Chat tidak ditemukan.' : 'Belum ada chat tersimpan.'}</p>
        )}

        <ul className="flex flex-col gap-1">
          {items.map((chat) => (
            <li key={chat.id} className={`flex items-center rounded-xl ${chat.id === activeId ? 'bg-[#edeffb]' : 'hover:bg-[#f7f8fc]'}`}>
              <button type="button" onClick={() => onOpenChat(chat.id)} className="flex min-h-14 min-w-0 flex-1 flex-col justify-center gap-0.5 py-2 pl-3 text-left">
                <span className="w-full truncate text-sm text-[#20242d]">{chat.title}</span>
                <span className="text-[11px] text-[#8f99a7]">{formatLastUpdated(chat.updated_at)}</span>
              </button>
              <button
                type="button"
                onClick={() => setToDelete(chat)}
                aria-label={`Hapus chat ${chat.title}`}
                className="flex size-11 shrink-0 items-center justify-center rounded-xl text-[#8f99a7] hover:text-[#d1293d]"
              >
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>

        {chats.hasNextPage && (
          <button
            type="button"
            onClick={() => void chats.fetchNextPage()}
            disabled={chats.isFetchingNextPage}
            className="h-10 self-center text-[13px] font-medium text-[#4e5bd6] disabled:opacity-60"
          >
            {chats.isFetchingNextPage ? 'Memuat…' : 'Tampilkan lebih banyak'}
          </button>
        )}
      </div>

      <ConfirmDeleteModal
        open={toDelete !== null}
        itemName={toDelete?.title ?? ''}
        entityLabel="chat"
        isLoading={remove.isPending}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </DrawerPanel>
  )
}
