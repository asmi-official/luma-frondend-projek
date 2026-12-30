import { useCallback, useState } from 'react'
import DashboardLayout from '../../components/global/DashboardLayout'
import PageHeader from '../../components/global/PageHeader'
import { SuccessToast } from '../../components/global/SuccessToast'
import BatchFormDrawer, { type BatchFormTarget } from '../../components/inventory/BatchFormDrawer'
import BatchList from '../../components/inventory/BatchList'
import { menuTitle } from '../../lib/menuAccess'

const TITLE = menuTitle('Inventory')

export default function InventoryList() {
  const [batchTarget, setBatchTarget] = useState<BatchFormTarget | null>(null)
  const [toast, setToast] = useState<{ title: string; description: string } | null>(null)
  const closeToast = useCallback(() => setToast(null), [])

  return (
    <DashboardLayout pageTitle={TITLE}>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toast && <SuccessToast message={toast.title} description={toast.description} onClose={closeToast} />}

        <PageHeader
          title={TITLE}
          description="Catat belanjaan dan produk yang memakainya di setiap cabang."
          actionLabel="Tambah Stok Masuk"
          onAction={() => setBatchTarget({ mode: 'create' })}
        />

        <BatchList
          onEdit={(batch) => setBatchTarget({ mode: 'edit', batch })}
          onBuyAgain={(previous) => setBatchTarget({ mode: 'create', previous })}
          onDeleted={setToast}
        />
      </div>

      {batchTarget && (
        <BatchFormDrawer
          target={batchTarget}
          onClose={() => setBatchTarget(null)}
          onSaved={(message) => {
            setBatchTarget(null)
            setToast(message)
          }}
        />
      )}
    </DashboardLayout>
  )
}
