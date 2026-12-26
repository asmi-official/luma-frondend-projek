import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import TextField from '@mui/material/TextField'
import { X } from 'lucide-react'
import { useState } from 'react'
import {
  MIDDLEWARE_WEB_URL,
  getAIConnectorErrorMessage,
  useDeleteMiddlewareKey,
  useSaveMiddlewareKey,
  type MiddlewareConnection,
} from '../../api/aiConnector'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import CustomConfirmModal from '../global/CustomConfirmModal'

const inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    fontSize: '14px',
    color: '#20242d',
    backgroundColor: '#ffffff',
    '& fieldset': { borderColor: '#e9e9ea' },
    '&:hover fieldset': { borderColor: '#c7c9ce' },
    '&.Mui-focused fieldset': { borderColor: '#4e5bd6' },
  },
  '& .MuiOutlinedInput-input': { padding: '12px', lineHeight: 1.4, height: 'auto' },
  '& .MuiOutlinedInput-input::placeholder': { color: '#8f99a7', opacity: 1 },
  '& .MuiFormHelperText-root': { mx: 0 },
}

const STEPS = [
  'Buka web Middleware AI dan login dengan akunmu.',
  'Buka halaman Profil, klik "Buat secret key", beri nama mis. "Luma".',
  'Salin key yang muncul (berawalan msk_), lalu tempel di bawah.',
]

/** Paste the secret key of the Owner's own Middleware AI account; the backend tests it before saving */
function SecretKeyDialog({ open, onClose, onSaved }: { open: boolean; onClose: () => void; onSaved: () => void }) {
  const [apiKey, setApiKey] = useState('')
  const save = useSaveMiddlewareKey()
  const error = save.isError ? getAIConnectorErrorMessage(save.error, 'Secret key gagal disimpan. Silakan coba lagi.') : null

  const close = () => {
    setApiKey('')
    save.reset()
    onClose()
  }

  return (
    <Dialog
      open={open}
      onClose={save.isPending ? undefined : close}
      maxWidth={false}
      slotProps={{ paper: { sx: { borderRadius: '16px', width: '480px', maxWidth: 'calc(100vw - 32px)' } } }}
    >
      <form
        className="flex w-full flex-col items-start gap-5 p-4 sm:p-6"
        onSubmit={(event) => {
          event.preventDefault()
          if (apiKey.trim())
            save.mutate(apiKey.trim(), {
              onSuccess: () => {
                setApiKey('')
                onSaved()
              },
            })
        }}
      >
        <div className="flex w-full items-start gap-3">
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <p className="text-base leading-[1.4] font-semibold text-[#20242d]">Pakai Akun Middleware AI-mu</p>
            <p className="text-xs leading-[1.4] text-[#8f99a7]">
              Akun AI, skill, dan memori di Luma jadi sama dengan yang kamu pakai di web Middleware AI.
            </p>
          </div>
          <button type="button" onClick={close} aria-label="Tutup" className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]">
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        <ol className="flex w-full flex-col gap-2 rounded-xl bg-[#f7f8fc] p-4">
          {STEPS.map((step, index) => (
            <li key={step} className="flex items-start gap-3 text-sm leading-[1.5] text-[#20242d]">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[#4e5bd6] text-xs font-semibold text-[#fdfeff]">
                {index + 1}
              </span>
              <span className="pt-0.5">{step}</span>
            </li>
          ))}
          {MIDDLEWARE_WEB_URL && (
            <li className="pl-9">
              <a
                href={`${MIDDLEWARE_WEB_URL}/profile`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-semibold text-[#4e5bd6] hover:underline"
              >
                Buka Middleware AI
                <DynamicLucideIcon name="external-link" size={14} />
              </a>
            </li>
          )}
        </ol>

        <TextField
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
          type="password"
          autoComplete="off"
          placeholder="msk_..."
          error={!!error}
          helperText={error ?? 'Disimpan terenkripsi dan tidak pernah ditampilkan lagi.'}
          sx={inputSx}
          fullWidth
          autoFocus
          slotProps={{ htmlInput: { spellCheck: false, 'aria-label': 'Secret key Middleware AI' } }}
        />

        <p className="text-xs leading-[1.5] text-[#a65e00]">
          Akun Gemini yang sudah kamu hubungkan lewat Luma tetap tersimpan di akun Luma, dan bisa dipakai lagi bila kamu kembali.
        </p>

        <div className="flex w-full items-center justify-end gap-3 [&>*]:flex-1 sm:[&>*]:flex-none">
          <Button
            type="button"
            variant="outlined"
            onClick={close}
            disabled={save.isPending}
            sx={{
              height: '36px',
              px: '16px',
              textTransform: 'none',
              borderRadius: '8px',
              borderColor: '#4e5bd6',
              color: '#4e5bd6',
              bgcolor: '#fdfeff',
              fontWeight: 600,
              '&:hover': { borderColor: '#4e5bd6', backgroundColor: '#f7f8fc' },
            }}
          >
            Batal
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={!apiKey.trim() || save.isPending}
            sx={{
              height: '36px',
              px: '16px',
              bgcolor: '#4e5bd6',
              color: '#fdfeff',
              textTransform: 'none',
              borderRadius: '8px',
              fontWeight: 600,
              boxShadow: 'none',
              '&:hover': { bgcolor: '#3f4bc0', boxShadow: 'none' },
            }}
          >
            {save.isPending ? 'Mengecek...' : 'Pakai Key Ini'}
          </Button>
        </div>
      </form>
    </Dialog>
  )
}

type MiddlewareAccountOptionProps = {
  connection: MiddlewareConnection | null
  /** the Owner's email already has a Middleware AI account: the secret key is the only way in */
  existingAccountEmail: string | null
  onChanged: (message: { title: string; description: string }) => void
}

/**
 * Small row under the AI accounts. By default Luma gives every business its own Middleware AI account;
 * here the Owner can switch to their own middleware web account with a secret key (so a Gemini sign-in on
 * either side counts on both), replace that key, or go back to the Luma account.
 */
export default function MiddlewareAccountOption({ connection, existingAccountEmail, onChanged }: MiddlewareAccountOptionProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isConfirmOpen, setIsConfirmOpen] = useState(false)
  const remove = useDeleteMiddlewareKey()
  const usesOwnKey = connection?.source === 'own'
  const keyRejected = usesOwnKey && !connection.connected
  const needsKey = !connection && !!existingAccountEmail

  const textButton = 'shrink-0 text-sm font-semibold text-[#4e5bd6] hover:underline'

  return (
    <>
      <div
        className={`flex w-full flex-col gap-3 rounded-xl border px-4 py-3 sm:flex-row sm:items-center ${
          keyRejected ? 'border-[#f2c7ce] bg-[#fdedef]' : needsKey ? 'border-[#d3dcf3] bg-[#f7f8fc]' : 'border-[#ebedf1] bg-white'
        }`}
      >
        <div className="flex min-w-0 flex-1 items-start gap-3">
          <DynamicLucideIcon
            name={keyRejected ? 'circle-alert' : needsKey ? 'info' : 'key-round'}
            size={18}
            className={`mt-0.5 shrink-0 ${keyRejected ? 'text-[#c83e50]' : needsKey ? 'text-[#4e5bd6]' : 'text-[#6a7789]'}`}
          />
          <p className={`text-xs leading-[1.6] ${keyRejected ? 'text-[#c83e50]' : 'text-[#6a7789]'}`}>
            {keyRejected ? (
              <>{connection.last_error ?? 'Secret key akun Middleware AI-mu tidak diterima lagi.'}</>
            ) : needsKey ? (
              <>
                Email <span className="font-medium text-[#20242d]">{existingAccountEmail}</span> sudah punya akun di Middleware AI.
                Pakai secret key dari akun itu untuk menghubungkan Luma AI. Akun AI-nya akan sama dengan di web Middleware AI.
              </>
            ) : usesOwnKey ? (
              <>
                Memakai akun web Middleware AI-mu{' '}
                <span className="font-mono font-medium text-[#20242d]">({connection.key_prefix}…)</span>. Login Gemini di sana dan
                di Luma saling berlaku.
              </>
            ) : (
              <>
                Sudah punya akun di web Middleware AI? Pakai secret key-mu supaya akun AI di Luma dan di web Middleware AI sama.
              </>
            )}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-4 pl-7 sm:pl-0">
          {usesOwnKey ? (
            <>
              <button type="button" onClick={() => setIsDialogOpen(true)} className={textButton}>
                Ganti Key
              </button>
              <button type="button" onClick={() => setIsConfirmOpen(true)} className={`${textButton} text-[#6a7789]`}>
                Kembali ke Akun Luma
              </button>
            </>
          ) : (
            <button type="button" onClick={() => setIsDialogOpen(true)} className={textButton}>
              Pakai Secret Key
            </button>
          )}
        </div>
      </div>

      <SecretKeyDialog
        open={isDialogOpen}
        onClose={() => setIsDialogOpen(false)}
        onSaved={() => {
          setIsDialogOpen(false)
          onChanged({ title: 'Akun Middleware AI dipakai', description: 'Akun AI di Luma sekarang sama dengan di web Middleware AI' })
        }}
      />

      <CustomConfirmModal
        open={isConfirmOpen}
        title="Kembali ke akun Luma?"
        description={
          <>
            Luma berhenti memakai akun web Middleware AI-mu dan kembali ke akun AI bawaan Luma untuk bisnismu. Akun web Middleware
            AI-mu tidak dihapus.
            {remove.isError && (
              <span className="mt-2 block text-[#c83e50]">
                {getAIConnectorErrorMessage(remove.error, 'Gagal kembali ke akun Luma. Silakan coba lagi.')}
              </span>
            )}
          </>
        }
        icon={<DynamicLucideIcon name="undo-2" size={22} />}
        iconBgClassName="bg-[#edeffb] text-[#4e5bd6]"
        cancelButtonClassName="border-[#4e5bd6] text-[#4e5bd6] hover:bg-[#f7f8fc]"
        confirmButtonClassName="bg-[#4e5bd6] hover:bg-[#3f4bc0] text-[#fdfeff]"
        confirmText="Ya, Kembali"
        isLoading={remove.isPending}
        onConfirm={() =>
          remove.mutate(undefined, {
            onSuccess: () => {
              setIsConfirmOpen(false)
              onChanged({ title: 'Kembali ke akun Luma', description: 'Luma AI memakai akun AI bawaan bisnismu lagi' })
            },
          })
        }
        onCancel={() => {
          setIsConfirmOpen(false)
          remove.reset()
        }}
      />
    </>
  )
}
