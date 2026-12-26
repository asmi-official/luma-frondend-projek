import Drawer from '@mui/material/Drawer'
import type { ReactNode, RefObject } from 'react'
import CheckIcon from '../../icon/CheckIcon'
import CloseIcon from '../../icon/CloseIcon'
import { ToolbarSearch } from './ListToolbar'

type PickerDrawerProps = {
  open: boolean
  onClose: () => void
  /** A PickerPanel. It mounts on open, so its draft selection can start from the current value */
  children: ReactNode
}

/** Right-side panel to tick one or more items from a searchable list */
export default function PickerDrawer({ open, onClose, children }: PickerDrawerProps) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{
        paper: { sx: { width: '560px', maxWidth: '100vw' } },
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.45)', backdropFilter: 'blur(2px)' } },
      }}
    >
      {children}
    </Drawer>
  )
}

type PickerPanelProps = {
  title: string
  /** What one row is, in lower case, e.g. "produk" */
  itemLabel: string
  /** How many are ticked */
  count: number
  search: string
  onSearch: (value: string) => void
  /** Filter button right of the search box */
  filter?: ReactNode
  /** The scrolling list, for loading more at its end */
  listRef?: RefObject<HTMLDivElement | null>
  onClose: () => void
  onConfirm: () => void
  /** PickerRow and PickerMessage */
  children: ReactNode
}

/** Title, search, scrolling list, and the count with its buttons */
export function PickerPanel({
  title,
  itemLabel,
  count,
  search,
  onSearch,
  filter,
  listRef,
  onClose,
  onConfirm,
  children,
}: PickerPanelProps) {
  return (
    <div className="flex h-full w-full flex-col bg-white">
      <div className="flex w-full shrink-0 items-start justify-between border-b border-[#dadde1] px-5 py-[18px]">
        <p className="text-base leading-[1.4] font-semibold text-[#20242d]">{title}</p>
        <button type="button" onClick={onClose} aria-label="Tutup" className="flex size-[18px] items-center justify-center text-[#6a7789]">
          <CloseIcon size={18} />
        </button>
      </div>

      <div className="flex min-h-0 w-full flex-1 flex-col gap-5 p-5">
        <div className="flex w-full shrink-0 items-center gap-3">
          <div className="min-w-0 flex-1">
            <ToolbarSearch value={search} onChange={onSearch} placeholder={`Cari nama ${itemLabel}...`} />
          </div>
          {filter}
        </div>
        <div ref={listRef} className="min-h-0 w-full flex-1 overflow-auto overscroll-contain rounded-xl border border-[#ebedf1] bg-white">
          {children}
        </div>
      </div>

      <div className="flex w-full shrink-0 items-center justify-between border-t border-[#dadde1] bg-white px-5 py-4">
        <p className="text-sm leading-[1.4] font-semibold whitespace-nowrap text-[#4e5bd6]">
          {count} {itemLabel} dipilih
        </p>
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 items-center justify-center rounded-lg border border-[#4e5bd6] bg-[#fdfeff] px-4 py-2 text-sm leading-[1.4] font-semibold whitespace-nowrap text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex h-9 items-center justify-center rounded-lg bg-[#4e5bd6] px-4 py-2 text-sm leading-[1.4] font-semibold whitespace-nowrap text-[#fdfeff] hover:bg-[#3f4bc0]"
          >
            Tambah
          </button>
        </div>
      </div>
    </div>
  )
}

export const PickerMessage = ({ children }: { children: ReactNode }) => (
  <p className="w-full px-4 py-10 text-center text-sm text-[#8f99a7]">{children}</p>
)

type PickerRowProps = {
  isSelected: boolean
  onToggle: () => void
  /** Photo or icon */
  leading: ReactNode
  title: string
  detail?: ReactNode
}

export function PickerRow({ isSelected, onToggle, leading, title, detail }: PickerRowProps) {
  return (
    // `relative` keeps the hidden checkbox inside the list; without it every row makes the whole panel scroll past its footer
    <label
      className={`relative flex w-full cursor-pointer items-center gap-3 border-b border-[#e5e5e5] px-4 py-3 ${
        isSelected ? 'bg-[#eef0ff]' : 'bg-white hover:bg-[#fafafb]'
      }`}
    >
      <input type="checkbox" checked={isSelected} onChange={onToggle} className="peer sr-only" />
      <span
        className={`flex size-4 shrink-0 items-center justify-center rounded peer-focus-visible:ring-2 peer-focus-visible:ring-[#4e5bd6]/40 ${
          isSelected ? 'bg-[#4e5bd6] text-white' : 'border border-[#cbced2] bg-white'
        }`}
      >
        {isSelected && <CheckIcon size={11} />}
      </span>
      {leading}
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-sm leading-[1.4] font-semibold break-words text-[#20242d]">{title}</span>
        {detail && <span className="text-xs leading-[1.4] text-[#8f99a7]">{detail}</span>}
      </span>
    </label>
  )
}
