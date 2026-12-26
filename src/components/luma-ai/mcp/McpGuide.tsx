import { useState } from 'react'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import CopyButton from '../../global/CopyButton'

type Guide = {
  name: string
  /** settings page of the AI app where the address is pasted */
  link?: { label: string; href: string }
  steps: string[]
  /** command for a terminal app, with a placeholder for the x-api-key */
  command?: (url: string) => string
  note?: string
}

const KEY_PLACEHOLDER = 'KEY_KAMU'

const GUIDES: Guide[] = [
  {
    name: 'Claude',
    link: { label: 'Buka Konektor Claude', href: 'https://claude.ai/customize/connectors' },
    steps: [
      'Buka halaman Connectors di Claude, klik "+ Add", lalu "Add custom connector".',
      'Tempel alamat Luma MCP di atas, klik "Continue", lalu "Add".',
      'Login dengan akun Luma-mu, lalu tekan "Izinkan".',
      'Di chat, klik "+", pilih "Connectors", dan nyalakan Luma.',
    ],
    note: 'Akun Claude gratis bisa memasang satu konektor, tetapi jatahnya kecil. Kalau dipakai rutin, pakai langganan Claude Pro ke atas.',
  },
  {
    name: 'ChatGPT',
    link: { label: 'Buka Plugin ChatGPT', href: 'https://chatgpt.com/plugins' },
    steps: [
      'Buka halaman Plugins di ChatGPT versi web, klik tombol tambah, lalu "Add custom MCP server".',
      'Isi nama "Luma" dan tempel alamat Luma MCP di "Server URL". Pilih "OAuth" untuk loginnya.',
      'Setujui peringatannya, klik "Create as a plugin", lalu pasang plugin itu.',
      'Login dengan akun Luma-mu, lalu tekan "Izinkan".',
    ],
    note: 'Biasanya butuh ChatGPT berlangganan. Tergantung paket akunnya, menu ini bisa belum ada di ChatGPT-mu.',
  },
  {
    name: 'Gemini',
    steps: [
      'Buat x-api-key di bawah dan salin key-nya.',
      `Jalankan perintah ini di terminal, ganti ${KEY_PLACEHOLDER} dengan key-mu.`,
    ],
    command: (url) => `gemini mcp add --transport http --header "X-Api-Key: ${KEY_PLACEHOLDER}" luma ${url}`,
    note: 'Ini untuk Gemini CLI. Aplikasi Gemini di HP dan web belum membuka sambungan seperti ini untuk pengguna Indonesia. Untuk konten, pilih Manual di Buat Konten: briefnya bisa disalin ke Gemini.',
  },
  {
    name: 'Claude Code',
    steps: [
      'Buat x-api-key di bawah dan salin key-nya.',
      `Jalankan perintah ini di terminal, ganti ${KEY_PLACEHOLDER} dengan key-mu.`,
    ],
    command: (url) => `claude mcp add --transport http luma ${url} --header "X-Api-Key: ${KEY_PLACEHOLDER}"`,
  },
]

/** How to connect, per AI app */
export default function McpGuide({ url }: { url: string }) {
  const [selected, setSelected] = useState(GUIDES[0].name)
  const guide = GUIDES.find(({ name }) => name === selected)!

  return (
    <section className="flex w-full flex-col gap-4 rounded-2xl border border-[#ebedf1] bg-white p-4 sm:p-5">
      <h2 className="text-base leading-[1.4] font-semibold text-[#20242d]">Cara Menyambungkan</h2>

      <div className="flex w-full flex-wrap gap-2">
        {GUIDES.map(({ name }) => (
          <button
            key={name}
            type="button"
            onClick={() => setSelected(name)}
            aria-pressed={name === selected}
            className={`h-9 rounded-lg border px-3 text-sm font-medium ${
              name === selected ? 'border-[#4e5bd6] bg-[#edeffb] text-[#4e5bd6]' : 'border-[#ebedf1] bg-white text-[#6a7789] hover:bg-[#f7f8fc]'
            }`}
          >
            {name}
          </button>
        ))}
      </div>

      <ol className="flex w-full flex-col gap-3">
        {guide.steps.map((step, index) => (
          <li key={step} className="flex items-start gap-3 text-sm leading-[1.5] text-[#20242d]">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#4e5bd6] text-xs font-semibold text-[#fdfeff]">
              {index + 1}
            </span>
            <span className="min-w-0 pt-0.5">{step}</span>
          </li>
        ))}
      </ol>

      {guide.command && (
        <div className="flex w-full flex-col items-start gap-3 rounded-xl bg-[#f7f8fc] p-3 sm:flex-row sm:items-center">
          <code className="w-full min-w-0 flex-1 text-xs leading-[1.6] break-words text-[#20242d]">{guide.command(url)}</code>
          <CopyButton key={guide.name} value={guide.command(url)} label="perintah" />
        </div>
      )}

      {guide.link && (
        <a
          href={guide.link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 self-start text-sm font-semibold text-[#4e5bd6] hover:underline"
        >
          {guide.link.label}
          <DynamicLucideIcon name="external-link" size={14} />
        </a>
      )}

      {guide.note && <p className="text-xs leading-[1.5] text-[#8f99a7]">{guide.note}</p>}
    </section>
  )
}
