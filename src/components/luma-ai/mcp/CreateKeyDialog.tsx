import Button from '@mui/material/Button'
import TextField from '@mui/material/TextField'
import { useState } from 'react'
import type { ApiModule } from '../../../api/apiKeys'
import { useCreateMcpKey, type McpAccess } from '../../../api/mcpConnections'
import { getApiErrorMessage } from '../../../lib/apiError'
import DialogPanel from '../../global/DialogPanel'
import FieldLabel from '../../global/FieldLabel'
import { dialogInputSx } from '../../global/inputStyles'
import NewKeyPanel from '../../global/NewKeyPanel'
import McpAccessField from './McpAccessField'
import { readOnlyAccess } from './mcpAccess'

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
export default function CreateKeyDialog({ modules, onClose }: { modules: ApiModule[]; onClose: () => void }) {
  const [name, setName] = useState('')
  const [access, setAccess] = useState<McpAccess>(() => readOnlyAccess(modules))
  const create = useCreateMcpKey()
  const key = create.data?.key

  return (
    <DialogPanel
      open
      // the key cannot be shown again, so a stray tap outside must not close it
      onClose={onClose}
      isStatic={Boolean(key)}
      width={520}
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
        <NewKeyPanel
          value={key}
          warning="Siapa pun yang memegang key ini bisa memakai data usahamu sesuai izinnya. Kalau tersebar, putuskan lalu buat yang baru."
        />
      ) : (
        <form
          id="create-mcp-key"
          className="flex w-full flex-col gap-5 p-4 sm:px-7 sm:py-5"
          onSubmit={(event) => {
            event.preventDefault()
            if (name.trim()) create.mutate({ name: name.trim(), modules: access })
          }}
        >
          <div className="flex flex-col gap-2">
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
          </div>
          <McpAccessField modules={modules} value={access} onChange={setAccess} />
        </form>
      )}
    </DialogPanel>
  )
}
