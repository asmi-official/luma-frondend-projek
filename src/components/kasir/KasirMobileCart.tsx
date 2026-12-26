import Drawer from '@mui/material/Drawer'
import useMediaQuery from '@mui/material/useMediaQuery'
import { X } from 'lucide-react'
import { useState, type ReactNode } from 'react'
import ShoppingCartIcon from '../../icon/ShoppingCartIcon'
import { formatRupiahWithPrefix } from '../../utils/currency'
import type { KasirCartState } from './useKasirCart'

type KasirMobileCartProps = {
  cart: KasirCartState
  /** The order panel (<KasirCart />) shown in the sheet */
  children: ReactNode
}

/**
 * Below xl: a bottom bar with the order summary that opens the order panel —
 * from below on phones, from the right (like the xl side panel) on tablets
 */
export function KasirMobileCart({ cart, children }: KasirMobileCartProps) {
  const [isOpen, setIsOpen] = useState(false)
  const isEmpty = cart.items.length === 0
  // Tailwind's sm: tablets get a side panel, phones a bottom sheet
  const isTablet = useMediaQuery('(min-width: 640px)')

  // Close the sheet once the order is emptied (paid or cleared), so it does not pop open with the next item
  if (isOpen && isEmpty) setIsOpen(false)

  return (
    <>
      {/* from lg the 260px sidebar is always open, so the bar starts after it instead of covering its bottom */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#ebedf1] bg-white p-3 lg:left-[260px] xl:hidden">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          disabled={isEmpty}
          className="flex h-12 w-full items-center gap-3 rounded-xl bg-[#4e5bd6] px-4 text-left text-[#fdfeff] disabled:opacity-60"
        >
          <span className="relative flex shrink-0">
            <ShoppingCartIcon size={20} />
            {cart.itemCount > 0 && (
              <span className="absolute -top-2 -right-2 flex min-w-4 items-center justify-center rounded-full bg-white px-1 text-[10px] font-semibold text-[#4e5bd6]">
                {cart.itemCount}
              </span>
            )}
          </span>
          <span className="min-w-0 flex-1 truncate text-sm font-semibold">
            {isEmpty ? 'Keranjang kosong' : `${cart.itemCount} item · ${formatRupiahWithPrefix(cart.total)}`}
          </span>
          {!isEmpty && <span className="shrink-0 text-xs font-medium opacity-90">Lihat Pesanan</span>}
        </button>
      </div>

      <Drawer
        anchor={isTablet ? 'right' : 'bottom'}
        open={isOpen}
        onClose={() => setIsOpen(false)}
        slotProps={{
          paper: {
            sx: isTablet
              ? { width: '400px', maxWidth: '100vw' }
              : { height: '88dvh', borderTopLeftRadius: '16px', borderTopRightRadius: '16px' },
          },
          backdrop: { sx: { bgcolor: '#20242d73' } },
        }}
      >
        <div className="flex h-full flex-col">
          <div className="relative flex shrink-0 items-center justify-end px-3 pt-2">
            {/* grab handle on the bottom sheet */}
            {!isTablet && <span className="absolute top-2 left-1/2 h-1 w-10 -translate-x-1/2 rounded-full bg-[#d9dce3]" />}
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup pesanan"
              className="flex size-8 items-center justify-center rounded-lg text-[#6a7789] hover:bg-[#f7f8fc]"
            >
              <X size={18} />
            </button>
          </div>
          <div className="min-h-0 flex-1">{children}</div>
        </div>
      </Drawer>
    </>
  )
}
