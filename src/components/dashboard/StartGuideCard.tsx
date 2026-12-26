import { Check, ChevronRight, X } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { productsOptions } from '../../api/product'
import { transactionsOptions } from '../../api/transaction'
import { useFlexParams } from '../../api/flexParams'
import { useOwnerId } from '../../hooks/useOwnerId'
import { routeByLabel } from '../../lib/menuAccess'
import { useKasirPaymentMethods } from '../kasir/useKasirPaymentMethods'
import { guidePath } from '../panduan/guide'

const HIDDEN_KEY = 'start_guide_hidden'

/** Steps of a new business up to its first sale, ticked from its real data. Gone after that sale, or when closed. */
export default function StartGuideCard() {
  const ownerId = useOwnerId()
  const [isHidden, setIsHidden] = useState(() => localStorage.getItem(HIDDEN_KEY) === 'true')
  const { data: sales } = useQuery({ ...transactionsOptions({ page: 1, limit: 1 }), enabled: !isHidden })
  const isNew = !isHidden && sales?.meta.total === 0

  if (!isNew || !ownerId) return null

  const hide = () => {
    localStorage.setItem(HIDDEN_KEY, 'true')
    setIsHidden(true)
  }
  return <StartSteps ownerId={ownerId} onHide={hide} />
}

function StartSteps({ ownerId, onHide }: { ownerId: string; onHide: () => void }) {
  const { activeMethods } = useKasirPaymentMethods()
  const { data: categories } = useFlexParams({
    filter: [
      { key: 'type_param', operator: 'equal', value: 'CATEGORY_OWNER' },
      { key: 'owner_id', operator: 'equal', value: ownerId },
    ],
    limit: 1,
  })
  const { data: products } = useQuery(productsOptions({ page: 1, limit: 1 }))

  // Waits for all of them, so no step is seen changing from undone to done
  if (!activeMethods || !categories || !products) return null

  const steps = [
    { title: 'Nyalakan pembayaran Tunai', to: routeByLabel['Metode Pembayaran'], isDone: activeMethods.length > 0 },
    { title: 'Buat kategori produk', to: routeByLabel.Kategori, isDone: categories.meta.total > 0 },
    { title: 'Tambah produk pertama', to: routeByLabel.Produk, isDone: products.meta.total > 0 },
    { title: 'Buka Kasir dan coba jualan', to: routeByLabel.Kasir, isDone: false },
  ]
  const next = steps.findIndex((step) => !step.isDone)

  return (
    <section className="flex w-full flex-col gap-4 rounded-2xl border border-[#cecaf8] bg-white p-4 sm:p-5">
      <div className="flex w-full items-start gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-0.5">
          <h2 className="text-base leading-[1.4] font-semibold text-[#20242d]">Mulai di sini</h2>
          <p className="text-[13px] leading-[1.5] text-[#6a7789]">
            {steps.filter((step) => step.isDone).length} dari {steps.length} langkah selesai sebelum usahamu siap jualan.
          </p>
        </div>
        <button
          type="button"
          onClick={onHide}
          aria-label="Sembunyikan"
          title="Sembunyikan"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-[#8f99a7] hover:bg-[#f7f8fc]"
        >
          <X size={16} />
        </button>
      </div>

      <ol className="grid w-full grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.title}>
            <Link
              to={step.to}
              className={`flex h-full min-h-12 w-full items-center gap-3 rounded-xl border px-3 py-2.5 no-underline hover:border-[#4e5bd6] ${
                index === next ? 'border-[#4e5bd6] bg-[#f6f7fe]' : 'border-[#ebedf1] bg-white'
              }`}
            >
              <span
                className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  step.isDone ? 'bg-[#e6f7f0] text-[#19875a]' : 'bg-[#edeffb] text-[#4e5bd6]'
                }`}
              >
                {step.isDone ? <Check size={14} aria-label="Selesai" /> : index + 1}
              </span>
              <span className={`min-w-0 flex-1 text-sm leading-[1.4] font-medium ${step.isDone ? 'text-[#8f99a7]' : 'text-[#20242d]'}`}>
                {step.title}
              </span>
              <ChevronRight size={16} className="shrink-0 text-[#b0b7c3]" />
            </Link>
          </li>
        ))}
      </ol>

      <Link to={guidePath('mulai')} className="self-start text-[13px] font-semibold text-[#4e5bd6] no-underline hover:underline">
        Baca panduan lengkapnya
      </Link>
    </section>
  )
}
