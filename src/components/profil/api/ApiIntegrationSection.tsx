import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useApiKeys, useDeleteApiKey, type ApiKey } from '../../../api/apiKeys'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../../../lib/apiError'
import { API_DOCS_PATH } from '../../../lib/publicPaths'
import CustomConfirmModal from '../../global/CustomConfirmModal'
import { FormErrorMessage } from '../../global/FormDrawer'
import { FormSection } from '../../global/FormSection'
import ApiKeyItem from './ApiKeyItem'
import CreateApiKeyDialog from './CreateApiKeyDialog'
import ResetSandbox from './ResetSandbox'

/** x-api-keys for apps outside Luma. Only for the Owner: the backend refuses everyone else */
export default function ApiIntegrationSection() {
  const { data, isLoading, isError, error } = useApiKeys()
  const revoke = useDeleteApiKey()
  const [isCreating, setIsCreating] = useState(false)
  const [revokeTarget, setRevokeTarget] = useState<ApiKey | null>(null)

  const closeRevoke = () => {
    setRevokeTarget(null)
    revoke.reset()
  }

  return (
    <FormSection
      title="API Integrasi"
      description="Hubungkan aplikasi khusus bisnismu atau aplikasi lain ke data Luma."
      className="border border-[#eef0f4] sm:p-6"
      contentClassName="mt-5 flex flex-col gap-3"
      actions={
        <>
          <Link
            to={API_DOCS_PATH}
            target="_blank"
            className="order-1 flex h-10 items-center justify-center gap-2 rounded-lg border border-[#dfe2ea] px-4 text-sm font-semibold text-[#20242d] hover:bg-[#f7f8fc] sm:order-none"
          >
            <DynamicLucideIcon name="book-open" size={16} />
            Dokumentasi
          </Link>
          <button
            type="button"
            onClick={() => setIsCreating(true)}
            disabled={!data}
            className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:opacity-50"
          >
            <DynamicLucideIcon name="key-round" size={16} />
            Buat x-api-key
          </button>
        </>
      }
    >
      {isLoading && <p className="py-4 text-center text-sm text-[#8f99a7]">Memuat key...</p>}
      <FormErrorMessage message={isError ? getApiErrorMessage(error, 'Key gagal dimuat. Silakan coba lagi.') : null} />
      {data?.keys.length === 0 && (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-[#dfe2ea] px-6 py-8 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-[#eef0ff] text-[#4e5bd6]">
            <DynamicLucideIcon name="key-round" size={20} />
          </span>
          <p className="mt-3 text-sm font-semibold text-[#20242d]">Belum ada key</p>
          <p className="mt-1 max-w-sm text-xs leading-5 text-[#6a7789]">
            Buat satu key untuk setiap aplikasi. Mulai dari key Uji coba, supaya developer bisa mencoba tanpa mengubah data asli.
          </p>
        </div>
      )}
      {data && data.keys.length > 0 && (
        <ul className="flex w-full flex-col gap-3">
          {data.keys.map((apiKey) => (
            <ApiKeyItem key={apiKey.id} apiKey={apiKey} modules={data.modules} onRevoke={() => setRevokeTarget(apiKey)} />
          ))}
        </ul>
      )}

      {data?.keys.some((key) => key.access.test) && <ResetSandbox />}

      {isCreating && data && <CreateApiKeyDialog modules={data.modules} onClose={() => setIsCreating(false)} />}

      <CustomConfirmModal
        open={revokeTarget !== null}
        title="Cabut Key Ini?"
        description={
          <>
            <span className="font-medium">{revokeTarget?.name}</span> langsung tidak bisa membuka data Luma lagi. Key yang sudah dicabut
            tidak bisa dipakai kembali.
            {revoke.isError && (
              <span className="mt-2 block text-[#c83e50]">{getApiErrorMessage(revoke.error, 'Key gagal dicabut. Silakan coba lagi.')}</span>
            )}
          </>
        }
        icon={<DynamicLucideIcon name="unlink" size={22} />}
        confirmText="Ya, Cabut"
        isLoading={revoke.isPending}
        onConfirm={() => revokeTarget && revoke.mutate(revokeTarget.id, { onSuccess: closeRevoke })}
        onCancel={closeRevoke}
      />
    </FormSection>
  )
}
