import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import { Info, X } from 'lucide-react'
import { useEffect, useState, type ReactNode } from 'react'
import { isAxiosError } from 'axios'
import { Controller, useForm, useWatch, type Path } from 'react-hook-form'
import {
  useCreateSocialAccount,
  useUpdateSocialAccount,
  type CreateSocialAccountPayload,
} from '../../api/socialAccount'
import { PUBLISH_MODES, type PublishMode, type SocialAccount, type SocialPlatformOption } from '../../pages/pemasaran/types'
import DateTimeInput from '../global/DateTimeInput'
import PlatformMark from './PlatformMark'

type SocialAccountFormValues = {
  publish_mode: PublishMode
  access_token: string
  refresh_token: string
  /** YYYY-MM-DD, optional */
  token_expires_at: string
  account_name: string
  username: string
  is_active: boolean
}

const PUBLISH_MODE_DESCRIPTIONS: Record<PublishMode, string> = {
  api: 'Luma memposting sendiri sesuai jadwal',
  manual: 'Konten disiapkan, kamu yang mengunggah',
}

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

function FieldLabel({ children, required = false }: { children: ReactNode; required?: boolean }) {
  return (
    <label className="flex items-center gap-1 text-sm leading-[1.4] font-medium whitespace-nowrap text-[#20242d]">
      {children}
      {required && <span className="text-xs text-[#a72131]">*</span>}
    </label>
  )
}

function formatLongDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

export type SocialAccountFormTarget =
  /** only for platforms whose own sign-in page is not available (can_connect = false) */
  | { mode: 'create'; platform: SocialPlatformOption }
  | { mode: 'edit'; account: SocialAccount }

const FORM_FIELDS: Path<SocialAccountFormValues>[] = [
  'publish_mode',
  'access_token',
  'refresh_token',
  'token_expires_at',
  'account_name',
  'username',
]

type SocialAccountFormDrawerProps = {
  branchId: string
  target: SocialAccountFormTarget | null
  onClose: () => void
  onSaved: (account: SocialAccount, message: { title: string; description: string }) => void
}

/** Connect a new account (after the platform is picked) or edit / reconnect a saved one */
export default function SocialAccountFormDrawer({ branchId, target, onClose, onSaved }: SocialAccountFormDrawerProps) {
  const editingAccount = target?.mode === 'edit' ? target.account : null
  const platform = target?.mode === 'edit' ? target.account.platform : (target?.platform ?? null)
  const title = editingAccount ? 'Edit Akun Sosial Media' : `Tambah Akun ${platform?.value_param ?? ''}`.trim()
  const { control, handleSubmit, reset, setError, setValue } = useForm<SocialAccountFormValues>({
    defaultValues: {
      publish_mode: 'api',
      access_token: '',
      refresh_token: '',
      token_expires_at: '',
      account_name: '',
      username: '',
      is_active: true,
    },
  })
  const publishMode = useWatch({ control, name: 'publish_mode' })
  // the token fields are for admins/developers only, so they stay folded away until asked for
  const [showsTokenFields, setShowsTokenFields] = useState(false)
  const createMutation = useCreateSocialAccount()
  const updateMutation = useUpdateSocialAccount()
  const isSaving = createMutation.isPending || updateMutation.isPending
  const [formError, setFormError] = useState<string | null>(null)

  // A saved account starts from its own values; the tokens are never sent back, so their fields start empty
  useEffect(() => {
    if (!target) return
    reset(
      target.mode === 'edit'
        ? {
            publish_mode: target.account.publish_mode,
            access_token: '',
            refresh_token: '',
            token_expires_at: '',
            account_name: target.account.account_name,
            username: target.account.username ?? '',
            is_active: target.account.is_active,
          }
        : {
            // a new account starts as manual upload: just a name, no token to look for
            publish_mode: 'manual',
            access_token: '',
            refresh_token: '',
            token_expires_at: '',
            account_name: '',
            username: '',
            is_active: true,
          },
    )
    setFormError(null)
    setShowsTokenFields(false)
  }, [target, reset])

  // An account that already posts through the API keeps its token when the field is left empty
  const tokenIsOptional = editingAccount?.publish_mode === 'api'
  const creatingPlatform = target?.mode === 'create' ? target.platform : null
  // Luma can post to this platform by itself once it has a token (a new platform may not be supported yet)
  const canUseToken = creatingPlatform ? creatingPlatform.can_auto_post : true
  // switching a manual account to automatic needs a token, so the fields cannot stay hidden then
  const tokenFieldsVisible = publishMode === 'api' && (showsTokenFields || (!!editingAccount && !tokenIsOptional))

  const chooseTokenMode = (enabled: boolean) => {
    setShowsTokenFields(enabled)
    setValue('publish_mode', enabled ? 'api' : 'manual')
  }
  // The name of an API account comes from the platform, so it is only typed in for manual accounts
  const showsAccountFields = publishMode === 'manual'
  const today = new Date().toLocaleDateString('en-CA')

  const handleError = (error: unknown) => {
    if (!isAxiosError(error)) {
      setFormError('Terjadi kesalahan. Silakan coba lagi.')
      return
    }
    if (error.code === 'ECONNABORTED') {
      setFormError('Platform terlalu lama merespons. Silakan coba lagi.')
      return
    }
    const data = error.response?.data as { message?: string; errors?: { field: string; message: string }[] } | undefined
    let shownOnField = false
    data?.errors?.forEach(({ field, message }) => {
      if (FORM_FIELDS.includes(field as Path<SocialAccountFormValues>)) {
        setError(field as Path<SocialAccountFormValues>, { type: 'server', message })
        shownOnField = true
      }
    })
    if (!shownOnField) setFormError(data?.errors?.[0]?.message ?? data?.message ?? 'Terjadi kesalahan. Silakan coba lagi.')
  }

  const submit = (values: SocialAccountFormValues) => {
    if (!target) return
    setFormError(null)
    const isApi = values.publish_mode === 'api'
    const payload: Omit<CreateSocialAccountPayload, 'platform_id' | 'company_id'> = {
      publish_mode: values.publish_mode,
      is_active: values.is_active,
      ...(isApi && {
        access_token: values.access_token.trim() || undefined,
        refresh_token: values.refresh_token.trim() || undefined,
        // end of the chosen day, local time
        token_expires_at: values.token_expires_at ? new Date(`${values.token_expires_at}T23:59:59`).toISOString() : undefined,
      }),
      ...(!isApi && {
        account_name: values.account_name.trim(),
        username: values.username.trim().replace(/^@/, ''),
      }),
    }

    const handleSaved = (response: { data: SocialAccount }) =>
      onSaved(response.data, {
        title: editingAccount ? 'Akun sosial media berhasil diubah' : 'Akun sosial media berhasil dihubungkan',
        description: isApi
          ? `${response.data.account_name} siap memposting otomatis`
          : `Konten untuk ${response.data.account_name} akan disiapkan untuk kamu unggah sendiri`,
      })

    if (editingAccount) {
      updateMutation.mutate({ id: editingAccount.id, ...payload }, { onSuccess: handleSaved, onError: handleError })
    } else if (target.mode === 'create') {
      createMutation.mutate({ platform_id: target.platform.id, company_id: branchId, ...payload }, { onSuccess: handleSaved, onError: handleError })
    }
  }

  return (
    <Drawer
      anchor="right"
      open={target !== null}
      onClose={onClose}
      slotProps={{
        backdrop: { sx: { backgroundColor: 'rgba(32, 36, 45, 0.4)' } },
        paper: { sx: { width: '520px', maxWidth: '100vw', boxShadow: '-8px 0px 32px 0px rgba(16, 24, 40, 0.16)' } },
      }}
    >
      <form onSubmit={handleSubmit(submit)} className="flex h-full w-full flex-col items-start bg-white">
        <div className="flex w-full shrink-0 items-center border-b border-[#e7e9ed] px-4 sm:px-6 py-[18px]">
          <p className="min-w-0 flex-1 text-base leading-[1.4] font-semibold text-[#20242d]">{title}</p>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Tutup ${title.toLowerCase()}`}
            className="flex size-5 shrink-0 items-center justify-center text-[#6a7789]"
          >
            <X size={20} strokeWidth={1} absoluteStrokeWidth />
          </button>
        </div>

        <div className="flex min-h-0 w-full flex-1 flex-col items-start gap-5 overflow-y-auto p-4 sm:p-6 [&>*]:shrink-0">
          <div className="flex w-full items-center gap-3 rounded-xl border border-[#ebedf1] bg-[#fafafb] px-4 py-3">
            {editingAccount?.avatar_url ? (
              <img src={editingAccount.avatar_url} alt="" className="size-9 shrink-0 rounded-full object-cover" />
            ) : (
              <PlatformMark platform={platform} size={36} />
            )}
            <div className="flex min-w-0 flex-1 flex-col">
              <p className="truncate text-sm leading-[1.4] font-medium text-[#20242d]">
                {editingAccount?.account_name ?? platform?.value_param}
              </p>
              <p className="truncate text-xs leading-[1.4] text-[#8f99a7]">
                {editingAccount
                  ? [platform?.value_param, editingAccount.username && `@${editingAccount.username}`].filter(Boolean).join(' · ')
                  : platform?.description}
              </p>
            </div>
          </div>

          {editingAccount?.last_error && (
            <p className="w-full rounded-lg border border-[#ffe2b8] bg-[#fff5e5] px-3 py-2 text-xs leading-[1.5] text-[#a65e00]">
              {editingAccount.last_error}
            </p>
          )}

          {formError && (
            <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs text-[#c83e50]">{formError}</p>
          )}

          {creatingPlatform && (
            <div className="flex w-full items-start gap-3 rounded-xl border border-[#d3dcf3] bg-[#f7f8fc] p-4">
              <span className="mt-0.5 text-[#4e5bd6]">
                <Info size={16} />
              </span>
              <p className="text-xs leading-[1.6] text-[#6a7789]">
                {creatingPlatform.can_auto_post
                  ? `Login langsung ke ${creatingPlatform.value_param} belum disiapkan oleh admin Luma. `
                  : `Luma belum bisa memposting otomatis ke ${creatingPlatform.value_param}. `}
                Untuk sementara, catat akunmu di sini:{' '}
                <span className="font-medium text-[#20242d]">konten tetap disiapkan lengkap untuk kamu unggah sendiri.</span>
              </p>
            </div>
          )}

          {editingAccount && (
          <Controller
            control={control}
            name="publish_mode"
            render={({ field, fieldState }) => (
              <div className="flex w-full flex-col gap-2">
                <FieldLabel required>Cara Tayang</FieldLabel>
                <div role="radiogroup" className="flex w-full flex-col items-stretch gap-2 sm:flex-row sm:gap-3">
                  {(Object.keys(PUBLISH_MODES) as PublishMode[]).map((option) => {
                    const checked = field.value === option
                    return (
                      <button
                        key={option}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        onClick={() => field.onChange(option)}
                        className={`flex min-w-0 items-start gap-2 rounded-xl border px-4 py-3 text-left sm:flex-1 ${
                          checked ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#e9e9ea] bg-white hover:border-[#c7c9ce]'
                        }`}
                      >
                        <span
                          className={`mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border bg-white ${
                            checked ? 'border-[#4e5bd6]' : 'border-[#cbced2]'
                          }`}
                        >
                          {checked && <span className="size-1.5 rounded-full bg-[#4a54c4]" />}
                        </span>
                        <span className="flex min-w-0 flex-col leading-[1.4]">
                          <span className="text-sm font-medium text-[#20242d]">{PUBLISH_MODES[option]}</span>
                          <span className="text-xs text-[#8f99a7]">{PUBLISH_MODE_DESCRIPTIONS[option]}</span>
                        </span>
                      </button>
                    )
                  })}
                </div>
                {fieldState.error && <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>}
              </div>
            )}
          />
          )}

          {/* edit: an automatic account only needs a new token when it is reconnected without the sign-in page */}
          {editingAccount && publishMode === 'api' && tokenIsOptional && !showsTokenFields && (
            <button type="button" onClick={() => setShowsTokenFields(true)} className="text-xs font-medium text-[#4e5bd6] hover:underline">
              Ganti access token (lanjutan)
            </button>
          )}

          {tokenFieldsVisible && (
            <>
              <Controller
                control={control}
                name="access_token"
                rules={{
                  validate: (value) => tokenIsOptional || value.trim() !== '' || 'Access token wajib diisi untuk posting otomatis',
                }}
                render={({ field, fieldState }) => (
                  <div className="flex w-full flex-col gap-2">
                    <FieldLabel required={!tokenIsOptional}>Access Token</FieldLabel>
                    <TextField
                      {...field}
                      type="password"
                      autoComplete="off"
                      placeholder={tokenIsOptional ? 'Kosongkan bila tidak diganti' : 'Tempel access token dari halaman developer'}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      sx={inputSx}
                      fullWidth
                    />
                  </div>
                )}
              />

              <Controller
                control={control}
                name="refresh_token"
                render={({ field, fieldState }) => (
                  <div className="flex w-full flex-col gap-2">
                    <FieldLabel>Refresh Token (Opsional)</FieldLabel>
                    <TextField
                      {...field}
                      type="password"
                      autoComplete="off"
                      placeholder={tokenIsOptional ? 'Kosongkan bila tidak diganti' : 'Isi bila platform memberikannya'}
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message ?? 'Mis. TikTok, supaya izinnya diperpanjang otomatis.'}
                      sx={inputSx}
                      fullWidth
                    />
                  </div>
                )}
              />

              <Controller
                control={control}
                name="token_expires_at"
                render={({ field, fieldState }) => (
                  <div className="flex w-full flex-col gap-2">
                    <FieldLabel>Izin Berlaku s/d (Opsional)</FieldLabel>
                    <DateTimeInput
                      type="date"
                      value={field.value}
                      onChange={field.onChange}
                      onBlur={field.onBlur}
                      min={today}
                      placeholder="Bila diketahui dari halaman developer"
                      formatValue={formatLongDate}
                      hasError={!!fieldState.error}
                    />
                    {fieldState.error && <p className="text-xs text-[#d32f2f]">{fieldState.error.message}</p>}
                  </div>
                )}
              />

              <p className="w-full text-xs leading-[1.6] text-[#6a7789]">
                Token dicoba ke {platform?.value_param ?? 'platform'} sebelum disimpan, lalu nama dan foto akun diambil dari sana.
                Token disimpan terenkripsi dan tidak pernah ditampilkan lagi.
              </p>

              {creatingPlatform && (
                <button type="button" onClick={() => chooseTokenMode(false)} className="text-xs font-medium text-[#4e5bd6] hover:underline">
                  Batal, catat untuk unggah manual saja
                </button>
              )}
            </>
          )}

          {showsAccountFields && (
            <>
              <Controller
                control={control}
                name="account_name"
                rules={{ validate: (value) => value.trim() !== '' || 'Nama akun wajib diisi' }}
                render={({ field, fieldState }) => (
                  <div className="flex w-full flex-col gap-2">
                    <FieldLabel required>Nama Akun</FieldLabel>
                    <TextField
                      {...field}
                      placeholder="Mis. Luma Coffee"
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      sx={inputSx}
                      fullWidth
                    />
                  </div>
                )}
              />

              <Controller
                control={control}
                name="username"
                render={({ field, fieldState }) => (
                  <div className="flex w-full flex-col gap-2">
                    <FieldLabel>Username (Opsional)</FieldLabel>
                    <TextField
                      {...field}
                      placeholder="Mis. lumacoffee"
                      error={!!fieldState.error}
                      helperText={fieldState.error?.message}
                      sx={inputSx}
                      fullWidth
                    />
                  </div>
                )}
              />
            </>
          )}

          {/* create: for admins/developers who already have a token from the platform's developer page */}
          {creatingPlatform && canUseToken && !showsTokenFields && (
            <button type="button" onClick={() => chooseTokenMode(true)} className="text-xs font-medium text-[#4e5bd6] hover:underline">
              Hubungkan dengan access token (lanjutan)
            </button>
          )}

          <div className="flex w-full items-start gap-3 rounded-xl border border-[#ebedf1] px-4 py-3">
            <div className="flex flex-1 flex-col gap-1">
              <p className="text-sm leading-[1.4] font-medium text-[#20242d]">Aktifkan Akun</p>
              <p className="text-xs leading-[1.4] text-[#8f99a7]">
                Akun nonaktif tetap tersimpan, tapi dilewati saat konten ditayangkan.
              </p>
            </div>
            <Controller
              control={control}
              name="is_active"
              render={({ field }) => <Switch checked={field.value} onChange={(e) => field.onChange(e.target.checked)} />}
            />
          </div>
        </div>

        <div className="flex w-full shrink-0 items-center justify-end gap-3 border-t border-[#e7e9ed] px-4 sm:px-6 py-4 [&>*]:flex-1 sm:[&>*]:flex-none">
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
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
            disabled={isSaving}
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
            {isSaving ? (publishMode === 'api' ? 'Menghubungkan...' : 'Menyimpan...') : editingAccount ? 'Simpan' : 'Hubungkan'}
          </Button>
        </div>
      </form>
    </Drawer>
  )
}
