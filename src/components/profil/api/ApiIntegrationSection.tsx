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
      contentClassName="mt-4 flex flex-col gap-4"
    >
      <div className="flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => setIsCreating(true)}
          disabled={!data}
          className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#4e5bd6] px-4 text-sm font-semibold text-[#fdfeff] hover:bg-[#3f4bc0] disabled:opacity-50"
        >
          <DynamicLucideIcon name="key-round" size={16} />
          Buat x-api-key
        </button>
        <Link
          to={API_DOCS_PATH}
          target="_blank"
          className="flex h-10 items-center justify-center gap-2 rounded-lg border border-[#4e5bd6] px-4 text-sm font-semibold text-[#4e5bd6] hover:bg-[#f7f8fc]"
        >
          <DynamicLucideIcon name="book-open" size={16} />
          Dokumentasi untuk Developer
        </Link>
      </div>

      {isLoading && <p className="py-4 text-center text-sm text-[#8f99a7]">Memuat key...</p>}
      <FormErrorMessage message={isError ? getApiErrorMessage(error, 'Key gagal dimuat. Silakan coba lagi.') : null} />
      {data?.keys.length === 0 && (
        <p className="rounded-xl bg-[#f7f8fc] px-4 py-5 text-center text-sm leading-[1.5] text-[#8f99a7]">
          Belum ada key. Buat satu untuk setiap aplikasi yang mau dihubungkan.
        </p>
      )}
      {data && data.keys.length > 0 && (
        <ul className="flex w-full flex-col divide-y divide-[#f0f1f5]">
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
