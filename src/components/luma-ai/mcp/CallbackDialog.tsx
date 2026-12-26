import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { useUpdateMcpCallback, type McpConnection } from '../../../api/mcpConnections'
import { getApiErrorMessage } from '../../../lib/apiError'
import CopyButton from '../../global/CopyButton'
import DialogPanel from '../../global/DialogPanel'
import FieldLabel from '../../global/FieldLabel'
import { FormErrorMessage } from '../../global/FormDrawer'
import { dialogInputSx } from '../../global/inputStyles'
import { AGENT_COMMAND } from '../../pemasaran/maker'

/** Claude treats the text Luma sends as data, so the task itself has to say what to do with it */
const TASK_PROMPT =
  'Kamu pembuat konten untuk Luma. Tugas ini dijalankan Luma lewat API saat ada konten yang perlu dibuat. Setiap kali dijalankan: panggil luma_content_requests dari konektor Luma, buat gambar dan caption semua konten yang menunggu mengikuti brief-nya, periksa dengan luma_preview_images, lalu kirim satu per satu dengan luma_submit_content. Kerjakan sampai selesai tanpa bertanya. Kalau tidak ada yang menunggu, berhenti.'

const STEPS = [
  'Buka tugas terjadwal di Claude dari tautan di bawah, lalu buat tugas baru.',
  'Tempel perintah di bawah sebagai isi tugasnya, dan pastikan konektor Luma ikut dipakai.',
  'Di pemicu (trigger), pilih "API", simpan, lalu salin "Fire URL" dan buat tokennya.',
  'Tempel keduanya di sini.',
]

const buttonSx = { height: '36px', px: '16px', textTransform: 'none', borderRadius: '12px', fontWeight: 600 } as const

type CallbackDialogProps = {
  connection: McpConnection
  onSaved: (isCalled: boolean) => void
  onClose: () => void
}

/** How a connected AI gets started on content: by a command in its chat, or by Luma through a Claude scheduled task */
export default function CallbackDialog({ connection, onSaved, onClose }: CallbackDialogProps) {
  const [url, setUrl] = useState('')
  const [token, setToken] = useState('')
  const update = useUpdateMcpCallback()
  const save = (callback: { url: string | null; token?: string }) =>
    update.mutate({ id: connection.id, ...callback }, { onSuccess: () => onSaved(callback.url !== null) })

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={560}
      title="Cara Membuat Konten"
      subtitle={connection.name}
      footer={
        <>
          {connection.has_callback && (
            <Button variant="outlined" color="error" disabled={update.isPending} onClick={() => save({ url: null })} sx={buttonSx}>
              Matikan
            </Button>
          )}
          <Button
            variant="contained"
            disableElevation
            disabled={update.isPending || !url.trim() || !token.trim()}
            onClick={() => save({ url: url.trim(), token: token.trim() })}
            sx={{ ...buttonSx, bgcolor: '#4e5bd6', '&:hover': { bgcolor: '#3f4bc0' } }}
          >
            {update.isPending ? 'Menyimpan...' : 'Simpan'}
          </Button>
        </>
      }
    >
      <div className="flex w-full flex-col gap-5 p-4 sm:px-7 sm:py-5">
        <FormErrorMessage message={update.isError ? getApiErrorMessage(update.error, 'Panggilan gagal disimpan. Silakan coba lagi.') : null} />

        <section className="flex w-full flex-col gap-2">
          <h3 className="text-sm font-semibold text-[#20242d]">Dari chat, untuk semua AI</h3>
          <p className="text-xs leading-[1.5] text-[#6a7789]">Ketik perintah ini di chat AI yang tersambung. AI mengambil brief yang menunggu, lalu mengirim hasilnya ke Luma.</p>
          <div className="flex w-full items-center gap-3 rounded-xl bg-[#f7f8fc] p-3">
            <code className="min-w-0 flex-1 text-sm break-all text-[#20242d]">{AGENT_COMMAND}</code>
            <CopyButton value={AGENT_COMMAND} label="perintah chat" />
          </div>
        </section>

        <section className="flex w-full flex-col gap-3">
          <h3 className="text-sm font-semibold text-[#20242d]">Dipanggil otomatis, khusus Claude</h3>
          <p className="text-xs leading-[1.5] text-[#6a7789]">
            Butuh langganan Claude Pro ke atas. {connection.has_callback ? 'Sudah aktif; isi lagi untuk mengganti alamat dan tokennya.' : 'ChatGPT Plus dan Gemini belum menyediakan cara ini.'}
          </p>
          <ol className="flex w-full list-decimal flex-col gap-1.5 pl-5 text-sm leading-[1.5] text-[#20242d]">
            {STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <a href="https://claude.ai/code/routines" target="_blank" rel="noopener noreferrer" className="self-start text-sm font-semibold text-[#4e5bd6] hover:underline">
            Buka Tugas Terjadwal Claude
          </a>
          <div className="flex w-full items-start gap-3 rounded-xl bg-[#f7f8fc] p-3">
            <p className="line-clamp-3 min-w-0 flex-1 text-xs leading-[1.6] text-[#6a7789]">{TASK_PROMPT}</p>
            <CopyButton value={TASK_PROMPT} label="perintah tugas" />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel>Fire URL</FieldLabel>
            <TextField value={url} onChange={(event) => setUrl(event.target.value)} placeholder="https://api.anthropic.com/v1/claude_code/routines/..." slotProps={{ htmlInput: { 'aria-label': 'Fire URL' } }} sx={dialogInputSx} autoComplete="off" fullWidth />
          </div>
          <div className="flex flex-col gap-2">
            <FieldLabel hint="Disimpan terenkripsi dan tidak ditampilkan lagi.">Token</FieldLabel>
            <TextField type="password" value={token} onChange={(event) => setToken(event.target.value)} slotProps={{ htmlInput: { 'aria-label': 'Token' } }} sx={dialogInputSx} autoComplete="new-password" fullWidth />
          </div>
        </section>
      </div>
    </DialogPanel>
  )
}
