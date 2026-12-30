import { useQuery } from '@tanstack/react-query'
import { Check } from 'lucide-react'
import { useState } from 'react'
import { cancelProduction, productionDetailOptions, type Production } from '../../api/production'
import { formatNumber } from '../../utils/currency'
import DocumentRecord from '../global/DocumentRecord'
import DrawerPanel from '../global/DrawerPanel'
import FactList from '../global/FactList'
import InfoNote from '../global/InfoNote'
import MaterialList from '../global/MaterialList'
import PanelButton from '../global/PanelButton'
import ReasonForm from '../global/ReasonForm'
import StatusPill from '../global/StatusPill'
import { formatDay } from '../toko/orderStatus'
import { FinishProduction } from './FinishProduction'
import { ProductionCost } from './ProductionCost'
import { describeResult, PRODUCTION_STATUS } from './productionStatus'
import { useProductionAction } from './useProductionAction'

type ProductionDrawerProps = {
  /** As it was in the list; the latest is loaded while the drawer is open */
  picked: Production
  onClose: () => void
}

/** One production: finish it with what came out, or call it off while it runs */
export function ProductionDrawer({ picked, onClose }: ProductionDrawerProps) {
  const { data: production } = useQuery({ ...productionDetailOptions(picked.id), initialData: picked })
  const [step, setStep] = useState<'finish' | 'cancel' | null>(null)
  const cancel = useProductionAction(cancelProduction)
  const close = () => setStep(null)
  const { status, quantity, unit, result_quantity, failure_note } = production
  const isRunning = status === 'running'
  const failed = result_quantity === null ? 0 : quantity - result_quantity

  return (
    <>
      <DrawerPanel
        open
        onClose={onClose}
        title={production.production_no}
        description={`${production.company?.company_name ?? '-'}, ${formatDay(production.created_at)}`}
        headerExtra={<div className="pt-1"><StatusPill tone={PRODUCTION_STATUS[status].tone}>{PRODUCTION_STATUS[status].label}</StatusPill></div>}
        footer={
          isRunning && (
            <PanelButton icon={<Check size={18} />} onClick={() => setStep('finish')}>
              Produksi Selesai
            </PanelButton>
          )
        }
      >
        <div className="flex flex-col gap-5 px-4 py-5 sm:px-6">
          <FactList
            facts={[
              ['Produk', production.product_name],
              ['Rencana', `${formatNumber(quantity)} ${unit}`],
              ...(status === 'done' ? ([['Hasil jadi', describeResult(production)]] as [string, string][]) : []),
              ...(failed > 0 ? ([['Gagal', `${formatNumber(failed)} ${unit}`]] as [string, string][]) : []),
              ['Dikerjakan oleh', production.worker_name],
            ]}
          />
          {failure_note && <InfoNote>{failure_note}</InfoNote>}
          {status === 'cancelled' ? <MaterialList title="Bahan yang dikembalikan" materials={production.materials} /> : <ProductionCost production={production} />}
          <DocumentRecord
            steps={[
              { label: 'Dimulai', by: production.started_by, at: production.created_at },
              { label: 'Diselesaikan', by: production.finished_by, at: production.finished_at },
              { label: 'Dibatalkan', by: production.cancelled_by, at: production.cancelled_at },
            ]}
            reason={production.cancel_reason}
          />
          {isRunning && (
            <button type="button" onClick={() => setStep('cancel')} className="h-9 self-center px-3 text-[13px] font-semibold text-[#d1293d]">
              Batalkan Produksi
            </button>
          )}
        </div>
      </DrawerPanel>
      {step === 'finish' && <FinishProduction production={production} onClose={close} />}
      {step === 'cancel' && (
        <ReasonForm
          title="Batalkan Produksi Ini?"
          subtitle={production.production_no}
          submitLabel="Ya, Batalkan"
          placeholder="Contoh: salah pilih produk"
          hint="Semua bahannya kembali ke stok. Produksi ini tetap tersimpan dan tidak bisa dihapus."
          onSend={(reason) => cancel.mutateAsync({ id: production.id, reason })}
          onClose={close}
        />
      )}
    </>
  )
}
