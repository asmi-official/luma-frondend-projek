import Button from '@mui/material/Button'
import { useState } from 'react'
import type { ApiModule } from '../../../api/apiKeys'
import { useUpdateMcpAccess, type McpConnection } from '../../../api/mcpConnections'
import { getApiErrorMessage } from '../../../lib/apiError'
import DialogPanel from '../../global/DialogPanel'
import { FormErrorMessage } from '../../global/FormDrawer'
import McpAccessField from './McpAccessField'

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

type EditAccessDialogProps = {
  connection: McpConnection
  modules: ApiModule[]
  onSaved: () => void
  onClose: () => void
}

export default function EditAccessDialog({ connection, modules, onSaved, onClose }: EditAccessDialogProps) {
  const [access, setAccess] = useState(connection.modules)
  const update = useUpdateMcpAccess()

  return (
    <DialogPanel
      open
      onClose={onClose}
      width={520}
      title="Atur Izin"
      subtitle={connection.name}
      footer={
        <Button
          variant="contained"
          disableElevation
          disabled={update.isPending}
          onClick={() => update.mutate({ id: connection.id, modules: access }, { onSuccess: onSaved })}
          sx={buttonSx}
        >
          {update.isPending ? 'Menyimpan...' : 'Simpan'}
        </Button>
      }
    >
      <div className="flex w-full flex-col gap-4 p-4 sm:px-7 sm:py-5">
        <FormErrorMessage message={update.isError ? getApiErrorMessage(update.error, 'Izin gagal disimpan. Silakan coba lagi.') : null} />
        <McpAccessField modules={modules} value={access} onChange={setAccess} />
      </div>
    </DialogPanel>
  )
}
