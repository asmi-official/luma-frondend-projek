import { useCallback, useState } from 'react'
import {
  getAIConnectorErrorMessage,
  useAIConnectorStatus,
  useCheckAIAccount,
  useDisconnectAIAccount,
  type AIAccount,
} from '../../api/aiConnector'
import CustomConfirmModal from '../../components/global/CustomConfirmModal'
import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import { SuccessToast } from '../../components/global/SuccessToast'
import AILoginDrawer, { type AILoginTarget } from '../../components/luma-ai/AILoginDrawer'
import AIProviderCard from '../../components/luma-ai/AIProviderCard'
import MiddlewareAccountOption from '../../components/luma-ai/MiddlewareAccountOption'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'

function NoticeCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="flex w-full items-start gap-3 rounded-2xl border border-[#ebedf1] bg-white p-4">
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[#f7f8fc]">
        <DynamicLucideIcon name={icon} size={22} className="text-[#6a7789]" />
      </span>
      <div className="flex min-w-0 flex-col gap-1">
        <p className="text-base leading-[1.4] font-semibold text-[#20242d]">{title}</p>
        <p className="text-xs leading-[1.4] text-[#8f99a7]">{description}</p>
      </div>
    </div>
  )
}

export default function AIConnect() {
  const { data, isLoading, isError, error } = useAIConnectorStatus()
  const checkAccount = useCheckAIAccount()
  const disconnectAccount = useDisconnectAIAccount()
  const [loginTarget, setLoginTarget] = useState<AILoginTarget | null>(null)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [disconnectTarget, setDisconnectTarget] = useState<AIAccount | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const status = data?.data
  // only providers that can make something for Luma AI (e.g. ChatGPT is not ready yet)
  const connections = (status?.connections ?? []).filter(
    ({ provider }) => provider.enabled && (provider.driver_info.text || provider.driver_info.image || provider.driver_info.video),
  )

  const handleCheck = (account: AIAccount) => {
    setOpenMenuId(null)
    checkAccount.mutate(account.id, {
      onSuccess: (res) => {
        const ok = res.data.status === 'ok'
        setToast({
          message: ok ? 'Sesi akun masih aktif' : 'Akun perlu login ulang',
          description: ok ? `${account.name} siap dipakai Luma AI.` : `Login ulang ${account.name} agar bisa dipakai lagi.`,
        })
      },
    })
  }

  const handleDisconnect = () => {
    if (!disconnectTarget) return
    disconnectAccount.mutate(disconnectTarget.id, {
      onSuccess: () => {
        setToast({ message: 'Akun AI diputuskan', description: `${disconnectTarget.name} tidak dipakai lagi oleh Luma AI.` })
        setDisconnectTarget(null)
      },
    })
  }

  return (
    <DashboardLayout pageTitle="AI Connect">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.message} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title="AI Connect"
          description="Hubungkan akun AI supaya Luma AI bisa menulis teks serta membuat gambar dan video promosi untuk bisnismu."
        />

        {isLoading && <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Memuat koneksi AI...</p>}

        {isError && (
          <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs leading-[1.4] text-[#c83e50]">
            {getAIConnectorErrorMessage(error, 'Koneksi AI gagal dimuat. Silakan coba lagi.')}
          </p>
        )}

        {checkAccount.isError && (
          <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs leading-[1.4] text-[#c83e50]">
            {getAIConnectorErrorMessage(checkAccount.error, 'Sesi akun gagal dicek. Silakan coba lagi.')}
          </p>
        )}

        {status && !status.configured && (
          <NoticeCard
            icon="unplug"
            title="Luma AI belum disambungkan"
            description="Server Luma belum tersambung ke layanan AI. Hubungi admin Luma untuk menyalakannya."
          />
        )}

        {status?.configured && (
          <div className="flex w-full flex-col gap-3">
            {connections.map((connection) => (
              <AIProviderCard
                key={connection.provider.id}
                connection={connection}
                loginAvailable={status.login_available}
                openMenuId={openMenuId}
                checkingId={checkAccount.isPending ? (checkAccount.variables ?? null) : null}
                onToggleMenu={(accountId) => setOpenMenuId((current) => (current === accountId ? null : accountId))}
                onConnect={() => setLoginTarget({ provider: connection.provider })}
                onCheck={handleCheck}
                onRelogin={(account) => {
                  setOpenMenuId(null)
                  setLoginTarget({ provider: connection.provider, account })
                }}
                onDisconnect={(account) => {
                  setOpenMenuId(null)
                  setDisconnectTarget(account)
                }}
              />
            ))}
            <MiddlewareAccountOption
              connection={status.middleware}
              existingAccountEmail={status.existing_account_email}
              onChanged={(message) => setToast({ message: message.title, description: message.description })}
            />
          </div>
        )}
      </div>

      <AILoginDrawer
        target={loginTarget}
        onClose={() => setLoginTarget(null)}
        onSaved={(account) =>
          setToast({ message: 'Akun AI terhubung', description: `${account.name} siap dipakai Luma AI.` })
        }
      />

      <CustomConfirmModal
        open={disconnectTarget !== null}
        title="Putuskan Akun AI?"
        description={
          <>
            Akun <span className="font-medium">{disconnectTarget?.name}</span> tidak akan dipakai lagi untuk membuat teks,
            gambar, dan video. Untuk memakainya lagi, kamu perlu login ulang.
            {disconnectAccount.isError && (
              <span className="mt-2 block text-[#c83e50]">
                {getAIConnectorErrorMessage(disconnectAccount.error, 'Akun gagal diputuskan. Silakan coba lagi.')}
              </span>
            )}
          </>
        }
        icon={<DynamicLucideIcon name="unlink" size={22} />}
        confirmText="Ya, Putuskan"
        isLoading={disconnectAccount.isPending}
        onConfirm={handleDisconnect}
        onCancel={() => {
          setDisconnectTarget(null)
          disconnectAccount.reset()
        }}
      />
    </DashboardLayout>
  )
}
