import { ExternalLink } from 'lucide-react'
import CopyButton from '../global/CopyButton'

const SIMULATOR_URL = 'https://simulator.sandbox.midtrans.com/v2/qris/index'

/** How to pay a Midtrans Sandbox QR: its simulator takes the address of the QR image instead of a scan */
export function QrisTestGuide({ qrUrl }: { qrUrl: string }) {
  return (
    <div className="flex w-full flex-col gap-3 rounded-xl border border-[#fed07a] bg-[#fff6e6] p-3 text-xs leading-[1.4] text-[#7a4f00]">
      <div className="flex flex-col gap-1">
        <p className="font-semibold">QR tes, jangan dibayar dengan uang asli</p>
        <p>Salin alamat QR, buka simulator, tempel di QR Code Image Url, tekan Scan QR, lalu selesaikan pembayarannya di sana.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        <CopyButton value={qrUrl} label="Alamat QR" />
        <a
          href={SIMULATOR_URL}
          target="_blank"
          rel="noreferrer"
          className="flex h-9 items-center gap-1.5 rounded-lg bg-[#4e5bd6] px-3 font-semibold text-[#fdfeff] hover:bg-[#3f4bc0]"
        >
          Buka Simulator
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  )
}
