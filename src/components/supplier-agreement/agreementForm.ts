import type { Material } from '../../api/purchaseOrder'
import type { AgreedPrice, AgreedPricePayload, SupplierAgreement } from '../../api/supplierAgreement'
import { attachmentFromUrl, type Attachment } from '../../utils/attachment'
import { toIsoDate } from '../../utils/period'
import { packProblem, type PackDraft } from '../global/PackFields'

/** One product while its price is written */
export type PriceLine = {
  name: string
  /** Empty while the unit of something new is not picked */
  unit: string
  /** Only for something that was never bought before */
  unit_id?: string
  pack: PackDraft | null
  /** In the unit it is agreed in: per karton when it has a pack */
  price: number | null
}

/** What both kinds of agreement ask */
export type AgreementDraft = { supplier_id: string; starts_on: string; ends_on: string; proof: Attachment | null; lines: PriceLine[]; name: string; isLimited: boolean; max_amount: number | null }
export type AgreementErrors = Partial<Record<'supplier_id' | 'starts_on' | 'ends_on' | 'proof' | 'prices' | 'name' | 'max_amount', string>>

const fromAgreed = ({ name, unit, unit_id, price, pack_unit, pack_size }: AgreedPrice): PriceLine => {
  const pack = pack_unit && pack_size ? { unit: pack_unit, size: pack_size } : null
  return { name, unit, unit_id, pack, price: Math.round(price * (pack?.size ?? 1)) }
}

/** Starts in the unit it was last bought in. Its last price may be the wrong one, so the price stays empty */
export const fromMaterial = ({ name, unit, pack_unit, pack_size }: Material): PriceLine => ({ name, unit, pack: pack_unit && pack_size ? { unit: pack_unit, size: pack_size } : null, price: null })

export const toDraft = (agreement: SupplierAgreement | null): AgreementDraft => ({
  supplier_id: agreement?.supplier_id ?? '',
  starts_on: agreement?.starts_on ?? toIsoDate(new Date()),
  ends_on: agreement?.ends_on ?? '',
  proof: attachmentFromUrl(agreement?.proof_url ?? null),
  lines: (agreement?.prices ?? []).map(fromAgreed),
  name: agreement?.kind === 'cost' ? agreement.name : '',
  isLimited: agreement !== null && agreement.max_amount !== null,
  max_amount: agreement?.max_amount ?? null,
})

/** What is wrong with the products, or undefined. The API checks it again */
export function linesProblem(lines: PriceLine[]) {
  if (lines.length === 0) return 'Pilih minimal 1 barang'
  const unpacked = lines.find(({ pack, unit }) => pack && packProblem(pack, unit))
  if (unpacked) return `${unpacked.name}: ${packProblem(unpacked.pack!, unpacked.unit)}`
  const unpriced = lines.find(({ price }) => !price)
  return unpriced && `Isi harga ${unpriced.name}`
}

export function findProblems(kind: SupplierAgreement['kind'], { supplier_id, starts_on, ends_on, lines, name, isLimited, max_amount }: AgreementDraft): AgreementErrors {
  const problems: AgreementErrors = {
    supplier_id: supplier_id ? undefined : 'Supplier wajib dipilih',
    starts_on: starts_on ? undefined : 'Tanggal mulai wajib diisi',
    ends_on: !ends_on ? 'Tanggal selesai wajib diisi' : ends_on < starts_on ? 'Tidak boleh sebelum tanggal mulai' : undefined,
    ...(kind === 'price' ? { prices: linesProblem(lines) } : { name: name.trim() ? undefined : 'Tulis biayanya', max_amount: isLimited && !max_amount ? 'Batasnya wajib diisi' : undefined }),
  }
  return Object.fromEntries(Object.entries(problems).filter(([, problem]) => problem))
}

export const toPricePayload = ({ name, unit_id, pack, price }: PriceLine): AgreedPricePayload => ({ name, price: price ?? 0, unit_id, ...(pack && { pack_unit: pack.unit, pack_size: pack.size }) })
