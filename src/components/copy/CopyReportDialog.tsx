import { useNavigate } from 'react-router-dom'
import type { CopyResult } from '../../api/copyJob'
import type { AppNotification } from '../../api/notification'
import { useAccess } from '../../hooks/useAccess'
import { canOpenMenu, routeByLabel } from '../../lib/menuAccess'
import { useBranchStore } from '../../store/branchStore'
import DialogPanel from '../global/DialogPanel'
import TextLink from '../global/TextLink'

const COUNTS = [
  { key: 'copied' as const, label: 'baru' },
  { key: 'updated' as const, label: 'diperbarui' },
  { key: 'skipped' as const, label: 'dilewati' },
]

function BranchResult({ result }: { result: CopyResult }) {
  return (
    <section className="flex flex-col gap-2 rounded-xl border border-[#ebedf1] p-4">
      <h3 className="text-sm font-semibold break-words text-[#20242d]">{result.company_name}</h3>
      <dl className="grid grid-cols-3 gap-2">
        {COUNTS.map(({ key, label }) => (
          <div key={key} className="flex flex-col-reverse rounded-lg bg-[#f7f8fc] px-3 py-2">
            <dt className="text-xs text-[#6a7789]">{label}</dt>
            <dd className="text-base font-semibold text-[#20242d]">{result[key].toLocaleString('id-ID')}</dd>
          </div>
        ))}
      </dl>
      {!!result.missing_categories?.length && (
        <div className="flex flex-col gap-1 rounded-lg bg-[#fff6e6] px-3 py-2 text-xs leading-[1.6] text-[#4a5361]">
          <p className="font-semibold text-[#20242d]">Kategori yang belum ada di cabang ini:</p>
          <ul>
            {result.missing_categories.map(({ name, products }) => (
              <li key={name} className="flex justify-between gap-3">
                <span className="min-w-0 break-words">{name}</span>
                <span className="shrink-0">{products} produk dilewati</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  )
}

type CopyReportDialogProps = {
  notification: AppNotification
  results: CopyResult[]
  onClose: () => void
}

/** The result of one copy per target branch, opened from its notification */
export default function CopyReportDialog({ notification, results, onClose }: CopyReportDialogProps) {
  const { menus } = useAccess()
  const navigate = useNavigate()
  const setBranchId = useBranchStore((state) => state.setBranchId)

  const openCategories = () => {
    onClose()
    // The missing categories are copied from the same branch as the products
    if (notification.company_id) setBranchId(notification.company_id)
    navigate(routeByLabel.Kategori)
  }

  const isMissingCategories = notification.type === 'PRODUCT_COPY_SKIPPED'

  return (
    <DialogPanel open onClose={onClose} title={notification.title} subtitle={notification.message} width={520}>
      <div className="flex flex-col gap-3 p-4 sm:p-6">
        {isMissingCategories && (
          <div className="flex flex-col items-start gap-1 text-[13px] leading-[1.6] text-[#4a5361]">
            <p>Salin kategorinya ke cabang itu dulu, lalu salin lagi produknya.</p>
            {canOpenMenu(menus, 'Kategori') && <TextLink onClick={openCategories}>Buka Kategori</TextLink>}
          </div>
        )}
        {results.map((result) => (
          <BranchResult key={result.company_id} result={result} />
        ))}
      </div>
    </DialogPanel>
  )
}
