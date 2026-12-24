import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { getAIConnectorErrorMessage, useSaveAIKey, type AIProvider } from '../../api/aiConnector'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import DialogPanel from '../global/DialogPanel'
import FieldLabel from '../global/FieldLabel'
import { dialogInputSx } from '../global/inputStyles'
import { primaryButtonSx } from './aiProvider'

const OPENAI_KEYS_URL = 'https://platform.openai.com/api-keys'

const OPENAI_STEPS = [
  'Login di platform OpenAI, lalu isi saldo di menu Billing.',
  'Buka halaman API keys dan buat key baru.',
  'Salin key-nya, lalu tempel di bawah.',
]

function OpenAIGuide() {
  return (
    <div className="flex w-full flex-col items-start gap-2 rounded-xl bg-[#f7f8fc] p-3">
      <ol className="flex w-full list-decimal flex-col gap-1 pl-4 text-xs leading-[1.6] text-[#20242d]">
        {OPENAI_STEPS.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <a
        href={OPENAI_KEYS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 text-xs font-semibold text-[#4e5bd6] hover:underline"
      >
        Buka halaman API keys
        <DynamicLucideIcon name="external-link" size={14} />
      </a>
    </div>
  )
}

type AIKeyDialogProps = {
  provider: AIProvider
  onClose: () => void
  onSaved: () => void
}

/** Connects a service that uses an API key, or replaces its key. Mount it when it opens, so a typed key is never kept */
export default function AIKeyDialog({ provider, onClose, onSaved }: AIKeyDialogProps) {
  const [apiKey, setApiKey] = useState('')
  const save = useSaveAIKey()
  const isOpenAI = provider.driver === 'chatgpt_api'

  return (
    <DialogPanel
      open
      onClose={onClose}
      isStatic={save.isPending}
      width={480}
      title={provider.name}
      subtitle="Dipakai setelah Gemini, atau langsung bila Gemini belum terhubung."
      footer={
        <Button type="submit" form="ai-key" variant="contained" disabled={!apiKey.trim() || save.isPending} sx={primaryButtonSx}>
          {save.isPending ? 'Mengecek...' : 'Simpan Key'}
        </Button>
      }
    >
      <form
        id="ai-key"
        className="flex w-full flex-col gap-4 p-4 sm:px-7 sm:py-5"
        onSubmit={(event) => {
          event.preventDefault()
          if (apiKey.trim()) save.mutate({ provider_id: provider.id, api_key: apiKey.trim() }, { onSuccess: onSaved })
        }}
      >
        {isOpenAI && <OpenAIGuide />}

        <div className="flex w-full flex-col gap-2">
          <FieldLabel required>API Key</FieldLabel>
          <TextField
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
            type="password"
            autoComplete="off"
            placeholder={isOpenAI ? 'sk-...' : 'Tempel API key'}
            error={save.isError}
            helperText={
              save.isError
                ? getAIConnectorErrorMessage(save.error, 'API key gagal disimpan. Silakan coba lagi.')
                : 'Disimpan terenkripsi dan tidak pernah ditampilkan lagi.'
            }
            sx={dialogInputSx}
            fullWidth
            autoFocus
            slotProps={{ htmlInput: { spellCheck: false, 'aria-label': 'API Key' } }}
          />
        </div>

        <p className="text-xs leading-[1.5] text-[#a65e00]">
          {isOpenAI
            ? 'Biaya ditagih OpenAI sesuai pemakaian dan tidak termasuk dalam langganan ChatGPT Plus atau Pro.'
            : 'Biaya ditagih penyedianya sesuai pemakaian API.'}
        </p>
      </form>
    </DialogPanel>
  )
}
