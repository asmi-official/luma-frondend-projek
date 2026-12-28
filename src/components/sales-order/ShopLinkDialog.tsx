import { useBusinessTypes } from '../../api/businessType'
import { shopUrl } from '../../lib/publicPaths'
import type { Cabang } from '../../api/cabang'
import CopyButton from '../global/CopyButton'
import DialogPanel from '../global/DialogPanel'

type ShopLinkDialogProps = { open: boolean; onClose: () => void; branches: Cabang[] }

/** The address of the online shop, one for the whole business, to be sent to buyers */
export function ShopLinkDialog({ open, onClose, branches }: ShopLinkDialogProps) {
  const { suppliesBulk, isLoading } = useBusinessTypes()
  const [branch] = branches
  const url = branch && shopUrl(branch.header_id ?? branch.id)
  const hasShop = branches.some(({ business_type_id }) => suppliesBulk(business_type_id))

  return (
    <DialogPanel open={open} onClose={onClose} width={480} title="Link Toko" subtitle="Kirim ke pelanggan yang membeli partai">
      <div className="flex flex-col gap-3 p-4 text-[13px] leading-[1.5] text-[#4d5057] sm:px-7 sm:py-5">
        {hasShop && url ? (
          <>
            <div className="flex items-center gap-3 rounded-xl border border-[#ebedf1] bg-[#f7f8fc] p-3">
              <span className="min-w-0 flex-1 break-all text-[#20242d]">{url}</span>
              <CopyButton value={url} label="link toko" />
            </div>
            <p>Isinya produk partai dari semua cabang Supply Chain. Pelanggan bisa melihat produk tanpa akun, tetapi memesan perlu akun.</p>
          </>
        ) : (
          <p>
            {isLoading ? 'Memuat...' : 'Toko belum terbuka. Pilih jenis usaha Supply Chain atau Keduanya di menu Cabang, lalu isi harga partai di menu Produk.'}
          </p>
        )}
      </div>
    </DialogPanel>
  )
}
