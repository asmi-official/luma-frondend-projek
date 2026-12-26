import { useCallback, useState } from 'react'
import { useDeleteMcpConnection, useMcpConnections, type McpConnection } from '../../api/mcpConnections'
import CopyButton from '../../components/global/CopyButton'
import CustomConfirmModal from '../../components/global/CustomConfirmModal'
import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import { SuccessToast } from '../../components/global/SuccessToast'
import CallbackDialog from '../../components/luma-ai/mcp/CallbackDialog'
import CreateKeyDialog from '../../components/luma-ai/mcp/CreateKeyDialog'
import EditAccessDialog from '../../components/luma-ai/mcp/EditAccessDialog'
import McpConnectionList from '../../components/luma-ai/mcp/McpConnectionList'
import McpGuide from '../../components/luma-ai/mcp/McpGuide'
import DynamicLucideIcon from '../../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../../lib/apiError'

function McpAddress({ url }: { url: string }) {
  return (
    <section className="flex w-full flex-col gap-3 rounded-2xl border border-[#ebedf1] bg-white p-4 sm:p-5">
      <h2 className="text-base leading-[1.4] font-semibold text-[#20242d]">Alamat Luma MCP</h2>
      <div className="flex w-full items-center gap-3 rounded-xl bg-[#f7f8fc] p-3">
        <code className="min-w-0 flex-1 text-sm leading-[1.5] break-all text-[#20242d]">{url}</code>
        <CopyButton value={url} label="alamat Luma MCP" />
      </div>
      <p className="text-xs leading-[1.5] text-[#8f99a7]">
        AI bisa membaca data usahamu, dan hanya mengubah data yang kamu izinkan di bawah. Data yang dibaca akan diproses oleh penyedia AI yang kamu
        pakai.
      </p>
    </section>
  )
}

export default function LumaMcp() {
  const { data: status, isLoading, isError, error } = useMcpConnections()
  const disconnect = useDeleteMcpConnection()
  const [isCreating, setIsCreating] = useState(false)
  const [disconnectTarget, setDisconnectTarget] = useState<McpConnection | null>(null)
  const [accessTarget, setAccessTarget] = useState<McpConnection | null>(null)
  const [callbackTarget, setCallbackTarget] = useState<McpConnection | null>(null)
  const [toast, setToast] = useState<{ message: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  const handleDisconnect = () => {
    if (!disconnectTarget) return
    disconnect.mutate(disconnectTarget.id, {
      onSuccess: () => {
        setToast({ message: 'Sambungan diputuskan', description: `${disconnectTarget.name} tidak bisa membuka data usahamu lagi.` })
        setDisconnectTarget(null)
      },
    })
  }

  return (
    <DashboardLayout pageTitle="Luma MCP">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast {...toast} onClose={closeToast} />}

        <PageHeader title="Luma MCP" description="Sambungkan AI yang biasa kamu pakai supaya bisa menjawab dari data usahamu di Luma, dan mengerjakan yang kamu izinkan." />

        {isLoading && <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Memuat sambungan AI...</p>}

        {isError && (
          <p className="w-full rounded-lg border border-[#f2c7ce] bg-[#fdedef] px-3 py-2 text-xs leading-[1.4] text-[#c83e50]">
            {getApiErrorMessage(error, 'Sambungan AI gagal dimuat. Silakan coba lagi.')}
          </p>
        )}

        {status && !status.url && (
          <div className="flex w-full items-start gap-3 rounded-2xl border border-[#ebedf1] bg-white p-4 text-sm leading-[1.5] text-[#6a7789]">
            <DynamicLucideIcon name="unplug" size={20} className="shrink-0" />
            Luma MCP belum disiapkan di server ini. Hubungi admin Luma untuk menyalakannya.
          </div>
        )}

        {status?.url && (
          <>
            <McpAddress url={status.url} />
            <McpGuide url={status.url} />
          </>
        )}
        {status && (status.url || status.connections.length > 0) && (
          <McpConnectionList
            connections={status.connections}
            modules={status.modules}
            onCreateKey={() => setIsCreating(true)}
            onEditAccess={setAccessTarget}
            onEditCallback={setCallbackTarget}
            onDisconnect={setDisconnectTarget}
          />
        )}
      </div>

      {status && isCreating && <CreateKeyDialog modules={status.modules} onClose={() => setIsCreating(false)} />}

      {status && accessTarget && (
        <EditAccessDialog
          connection={accessTarget}
          modules={status.modules}
          onSaved={() => {
            setToast({ message: 'Izin disimpan', description: `Izin ${accessTarget.name} langsung berlaku.` })
            setAccessTarget(null)
          }}
          onClose={() => setAccessTarget(null)}
        />
      )}

      {callbackTarget && (
        <CallbackDialog
          connection={callbackTarget}
          onSaved={(isCalled) => {
            setToast({
              message: isCalled ? 'Panggilan otomatis aktif' : 'Panggilan otomatis dimatikan',
              description: isCalled ? `Luma memanggil ${callbackTarget.name} saat ada konten untuknya.` : 'Kontennya menunggu perintah dari chat.',
            })
            setCallbackTarget(null)
          }}
          onClose={() => setCallbackTarget(null)}
        />
      )}

      <CustomConfirmModal
        open={disconnectTarget !== null}
        title="Putuskan AI Ini?"
        description={
          <>
            <span className="font-medium">{disconnectTarget?.name}</span> langsung tidak bisa membuka data usahamu lagi. Untuk
            memakainya lagi, kamu perlu menyambungkannya dari awal.
            {disconnect.isError && (
              <span className="mt-2 block text-[#c83e50]">
                {getApiErrorMessage(disconnect.error, 'Sambungan gagal diputuskan. Silakan coba lagi.')}
              </span>
            )}
          </>
        }
        icon={<DynamicLucideIcon name="unlink" size={22} />}
        confirmText="Ya, Putuskan"
        isLoading={disconnect.isPending}
        onConfirm={handleDisconnect}
        onCancel={() => {
          setDisconnectTarget(null)
          disconnect.reset()
        }}
      />
    </DashboardLayout>
  )
}
