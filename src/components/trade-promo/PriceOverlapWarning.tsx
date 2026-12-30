import { useQuery } from '@tanstack/react-query'
import { priceOverlapOptions } from '../../api/supplierAgreement'
import { formatRupiahWithPrefix } from '../../utils/currency'
import WarningNote from '../global/WarningNote'

type PriceOverlapWarningProps = { branchId: string; supplierId: string | null; names: string[]; isClaim?: boolean }

/**
 * Yellow, never blocking: a product whose price was already cut on the purchase order, promoted and claimed again with
 * the same supplier, is cut twice. It can still go on when both were really agreed
 */
export function PriceOverlapWarning({ branchId, supplierId, names, isClaim = false }: PriceOverlapWarningProps) {
  const isReady = Boolean(supplierId) && names.length > 0
  const { data } = useQuery({ ...priceOverlapOptions({ company_id: branchId, supplier_id: supplierId ?? '', names }), enabled: isReady, retry: false })
  if (!isReady || !data || data.length === 0) return null
  const list = data.map(({ name, unit, price, agreement_no }) => `${name} (${formatRupiahWithPrefix(price)} per ${unit}, ${agreement_no})`).join(', ')
  return (
    <WarningNote title="Harganya sudah dipotong di PO">
      {list} sudah punya harga sepakat dengan supplier ini. {isClaim ? 'Klaim ini' : 'Promo ini'} bisa membuat potongannya dobel. Lanjutkan kalau memang disepakati dua-duanya.
    </WarningNote>
  )
}
