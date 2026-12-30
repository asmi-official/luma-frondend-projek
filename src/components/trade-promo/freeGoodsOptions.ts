import type { FreeGoods, PromoMaterial } from '../../api/tradePromo'
import { formatQuantity } from '../../utils/quantity'
import type { SearchableSelectOption } from '../global/SearchableSelect'

type FreeGoodsOption = SearchableSelectOption & { group: string; goods: FreeGoods }
type Product = { id: string; name: string; unit: string; stock: number }

const writeStock = ({ stock, unit }: { stock: number; unit: string }) => `Stok ${formatQuantity(stock)} ${unit}`

/** What was typed comes first, because that works without keeping stock of it at all */
export function toFreeGoodsOptions(typed: string, unitGuess: string, materials: PromoMaterial[], products: Product[]): FreeGoodsOption[] {
  const added: FreeGoodsOption[] = typed
    ? [{ value: 'typed', label: `Tambah “${typed}”`, note: 'Tanpa stok', group: 'Ditambah langsung', goods: { id: null, source: 'other', name: typed, unit: unitGuess } }]
    : []
  return [
    ...added,
    ...materials.map(({ name, unit, stock }): FreeGoodsOption => ({ value: `material:${name}`, label: name, note: writeStock({ stock, unit }), group: 'Dari Inventory', goods: { id: null, source: 'material', name, unit } })),
    ...products.map(({ id, name, unit, stock }): FreeGoodsOption => ({ value: id, label: name, note: writeStock({ stock, unit }), group: 'Dari Produk', goods: { id, name, unit } })),
  ]
}
