import Drawer from '@mui/material/Drawer'
import { useState, type ReactNode } from 'react'
import ShoppingCartIcon from '../../icon/ShoppingCartIcon'
import { formatRupiahWithPrefix } from '../../utils/currency'
import type { KasirCartState } from './useKasirCart'

type KasirMobileCartProps = {
  cart: KasirCartState
  /** The order panel (<KasirCart />) shown in the sheet */
  children: ReactNode
}

/** Phones / tablets: a bottom bar with the order summary that opens the order panel from below */
export function KasirMobileCart({ cart, children }: KasirMobileCartProps) {
  const [isOpen, setIsOpen] = useState(false)
  const isEmpty = cart.items.length === 0

  // Close the sheet once the order is emptied (paid or cleared), so it does not pop open with the next item
  if (isOpen && isEmpty) setIsOpen(false)

  return (
    <>
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#ebedf1] bg-white p-3 lg:hidden">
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
        anchor="bottom"
        open={isOpen}
        onClose={() => setIsOpen(false)}
        slotProps={{ paper: { sx: { height: '85vh', borderTopLeftRadius: '16px', borderTopRightRadius: '16px' } } }}
      >
        {children}
      </Drawer>
    </>
  )
}
