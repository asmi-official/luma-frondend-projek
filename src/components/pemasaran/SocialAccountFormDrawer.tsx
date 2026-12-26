import Switch from '@mui/material/Switch'
import { isAxiosError } from 'axios'
import { Info } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Controller, useForm, useWatch, type Path } from 'react-hook-form'
import { useCreateSocialAccount, useUpdateSocialAccount } from '../../api/socialAccount'
import { applyFieldErrors } from '../../lib/apiError'
import { PUBLISH_MODES, type PublishMode, type SocialAccount, type SocialPlatformOption } from '../../pages/pemasaran/types'
import FieldLabel from '../global/FieldLabel'
import FormDrawer, { FormErrorMessage } from '../global/FormDrawer'
import RadioCards from '../global/RadioCards'
import PlatformMark from './PlatformMark'
import { ManualAccountFields, TokenFields } from './SocialAccountFields'
import { newSocialAccountValues, savedSocialAccountValues, toSocialAccountPayload, type SocialAccountFormValues } from './socialAccountForm'

const PUBLISH_MODE_DESCRIPTIONS: Record<PublishMode, string> = {
  api: 'Luma memposting sendiri sesuai jadwal',
  manual: 'Konten disiapkan, kamu yang mengunggah',
}

const PUBLISH_MODE_OPTIONS = (Object.keys(PUBLISH_MODES) as PublishMode[]).map((value) => ({
  value,
  title: PUBLISH_MODES[value],
  description: PUBLISH_MODE_DESCRIPTIONS[value],
}))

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

/** Whose form this is: the saved account, or the platform a new one is added to */
function AccountHeading({ platform, account }: { platform: SocialAccount['platform'] | SocialPlatformOption | null; account: SocialAccount | null }) {
  return (
    <div className="flex w-full items-center gap-3 rounded-xl border border-[#ebedf1] bg-[#fafafb] px-4 py-3">
      {account?.avatar_url ? (
        <img src={account.avatar_url} alt="" className="size-9 shrink-0 rounded-full object-cover" />
      ) : (
        <PlatformMark platform={platform} size={36} />
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <p className="truncate text-sm leading-[1.4] font-medium text-[#20242d]">
          {account?.account_name ?? platform?.value_param}
        </p>
        <p className="truncate text-xs leading-[1.4] text-[#8f99a7]">
          {account
            ? [platform?.value_param, account.username && `@${account.username}`].filter(Boolean).join(' · ')
            : platform?.description}
        </p>
      </div>
    </div>
  )
}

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
  const { control, handleSubmit, reset, setError, setValue } = useForm<SocialAccountFormValues>({ defaultValues: newSocialAccountValues })
  const publishMode = useWatch({ control, name: 'publish_mode' })
  // the token fields are for admins/developers only, so they stay folded away until asked for
  const [showsTokenFields, setShowsTokenFields] = useState(false)
  const createMutation = useCreateSocialAccount()
  const updateMutation = useUpdateSocialAccount()
  const isSaving = createMutation.isPending || updateMutation.isPending
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => {
    if (!target) return
    reset(target.mode === 'edit' ? savedSocialAccountValues(target.account) : newSocialAccountValues)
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

  const handleError = (error: unknown) => {
    if (isAxiosError(error) && error.code === 'ECONNABORTED') {
      setFormError('Platform terlalu lama merespons. Silakan coba lagi.')
      return
    }
    setFormError(
      applyFieldErrors(error, (field, message) => {
        const formField = FORM_FIELDS.find((name) => name === field)
        if (formField) setError(formField, { type: 'server', message })
        return formField !== undefined
      }),
    )
  }

  const submit = (values: SocialAccountFormValues) => {
    if (!target) return
    setFormError(null)
    const payload = toSocialAccountPayload(values)

    const handleSaved = (response: { data: SocialAccount }) =>
      onSaved(response.data, {
        title: editingAccount ? 'Akun sosial media berhasil diubah' : 'Akun sosial media berhasil dihubungkan',
        description: values.publish_mode === 'api'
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
    <FormDrawer
      open={target !== null}
      onClose={onClose}
      title={title}
      width={520}
      onSubmit={handleSubmit(submit)}
      submitLabel={isSaving ? (publishMode === 'api' ? 'Menghubungkan...' : 'Menyimpan...') : editingAccount ? 'Simpan' : 'Hubungkan'}
      isSaving={isSaving}
    >
      <AccountHeading platform={platform} account={editingAccount} />

      {editingAccount?.last_error && (
        <p className="w-full rounded-lg border border-[#ffe2b8] bg-[#fff5e5] px-3 py-2 text-xs leading-[1.5] text-[#a65e00]">
          {editingAccount.last_error}
        </p>
      )}

      <FormErrorMessage message={formError} />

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
              <RadioCards options={PUBLISH_MODE_OPTIONS} value={field.value} onChange={field.onChange} />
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
        <TokenFields control={control} isOptional={tokenIsOptional} platformName={platform?.value_param ?? 'platform'}>
          {creatingPlatform && (
            <button type="button" onClick={() => chooseTokenMode(false)} className="text-xs font-medium text-[#4e5bd6] hover:underline">
              Batal, catat untuk unggah manual saja
            </button>
          )}
        </TokenFields>
      )}

      {publishMode === 'manual' && <ManualAccountFields control={control} />}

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
    </FormDrawer>
  )
}
