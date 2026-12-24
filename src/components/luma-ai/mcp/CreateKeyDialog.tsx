import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import { useCreateMcpKey } from '../../../api/mcpConnections'
import { getApiErrorMessage } from '../../../lib/apiError'
import CopyButton from '../../global/CopyButton'
import DialogPanel from '../../global/DialogPanel'
import FieldLabel from '../../global/FieldLabel'
import { dialogInputSx } from '../../global/inputStyles'

const NAME_MAX_LENGTH = 60

const buttonSx = {
  height: '36px',
  px: '16px',
  bgcolor: '#4e5bd6',
  color: '#fdfeff',
  textTransform: 'none',
  borderRadius: '12px',
  fontWeight: 600,
  '&:hover': { bgcolor: '#3f4bc0' },
}

/** Mount it when it opens, so a finished key is never still there the next time */
export default function CreateKeyDialog({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('')
  const create = useCreateMcpKey()
  const key = create.data?.key

  return (
    <DialogPanel
      open
      // the key cannot be shown again, so a stray tap outside must not close it
      onClose={onClose}
      isStatic={Boolean(key)}
      width={480}
      title={key ? 'Key Berhasil Dibuat' : 'Buat x-api-key'}
      subtitle={key ? 'Salin sekarang. Key ini tidak bisa ditampilkan lagi.' : 'Untuk Claude Code, Gemini CLI, dan alat developer lain.'}
      footer={
        key ? (
          <Button variant="contained" disableElevation onClick={onClose} sx={buttonSx}>
            Sudah Disalin
          </Button>
        ) : (
          <Button type="submit" form="create-mcp-key" variant="contained" disableElevation disabled={!name.trim() || create.isPending} sx={buttonSx}>
            {create.isPending ? 'Membuat...' : 'Buat Key'}
          </Button>
        )
      }
    >
      {key ? (
        <div className="flex w-full flex-col gap-3 p-4 sm:px-7 sm:py-5">
          <div className="flex w-full flex-col items-start gap-3 rounded-xl bg-[#f7f8fc] p-3">
            <code className="w-full text-sm leading-[1.6] break-all text-[#20242d]">{key}</code>
            <CopyButton value={key} label="key" />
          </div>
          <p className="text-xs leading-[1.5] text-[#a65e00]">
            Siapa pun yang memegang key ini bisa membaca data usahamu. Kalau tersebar, putuskan lalu buat yang baru.
          </p>
        </div>
      ) : (
        <form
          id="create-mcp-key"
          className="flex w-full flex-col gap-2 p-4 sm:px-7 sm:py-5"
          onSubmit={(event) => {
            event.preventDefault()
            if (name.trim()) create.mutate(name.trim())
          }}
        >
          <FieldLabel required>Nama Key</FieldLabel>
          <TextField
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Contoh: Claude Code di laptop"
            error={create.isError}
            helperText={create.isError ? getApiErrorMessage(create.error, 'Key gagal dibuat. Silakan coba lagi.') : undefined}
            sx={dialogInputSx}
            fullWidth
            autoFocus
            autoComplete="off"
            slotProps={{ htmlInput: { maxLength: NAME_MAX_LENGTH, 'aria-label': 'Nama Key' } }}
          />
        </form>
      )}
    </DialogPanel>
  )
}
