import { Download } from 'lucide-react'
import { useEffect, useState } from 'react'
import type { Cabang } from '../../api/cabang'
import { customerMenuUrl } from '../../lib/publicPaths'
import CopyButton from '../global/CopyButton'
import DialogPanel from '../global/DialogPanel'
import { drawMenuQrPoster } from './menuQrPoster'

type Poster = { branchId: string; image: string | null }

/** The QR code customers scan to open this branch's menu, ready to download and print */
export function BranchQrDialog({ branch, onClose }: { branch: Cabang; onClose: () => void }) {
  const { id, company_name: name } = branch
  const url = customerMenuUrl(id)
  const [poster, setPoster] = useState<Poster | null>(null)

  useEffect(() => {
    let isCurrent = true
    const show = (image: string | null) => isCurrent && setPoster({ branchId: id, image })
    drawMenuQrPoster(name, url).then(show, () => show(null))
    return () => {
      isCurrent = false
    }
  }, [id, name, url])

  const image = poster?.image
  return (
    <DialogPanel
      open
      onClose={onClose}
      width={440}
      title="QR Code Menu"
      subtitle={name}
      footer={
        <a
          href={image ?? undefined}
          download={`QR Menu ${name.replace(/[\\/:*?"<>|]/g, '-')}.png`}
          aria-disabled={!image}
          className={`flex h-10 items-center justify-center gap-2 rounded-xl bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] no-underline hover:bg-[#3f4bc0] ${image ? '' : 'pointer-events-none opacity-60'}`}
        >
          <Download size={16} />
          Unduh Gambar
        </a>
      }
    >
      <div className="flex flex-col items-center gap-4 px-4 py-5 sm:px-7">
        <div className="flex aspect-[1000/1414] w-full max-w-[250px] items-center justify-center overflow-hidden rounded-2xl bg-[#f7f8fc] text-center text-sm text-[#8f99a7]">
          {image ? <img src={image} alt={`QR code menu ${name}`} className="size-full" /> : poster ? 'QR code gagal dibuat. Tutup lalu buka lagi.' : 'Membuat QR code...'}
        </div>
        <p className="text-center text-[13px] leading-[1.5] text-[#6a7789]">
          Cetak lalu tempel di meja atau kasir. Halaman menu untuk pelanggan masih disiapkan, jadi sebaiknya jangan dipasang dulu.
        </p>
        <div className="flex w-full items-center gap-2 rounded-xl border border-[#e9e9ea] py-1.5 pr-1.5 pl-3">
          <span className="min-w-0 flex-1 truncate text-xs text-[#6a7789]">{url}</span>
          <CopyButton value={url} label="link menu" />
        </div>
      </div>
    </DialogPanel>
  )
}
