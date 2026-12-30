import { useState } from 'react'
import type { PromoGoods } from '../../api/tradePromo'
import AmountInput from '../global/AmountInput'
import CountInput from '../global/CountInput'
import LabeledField from '../global/LabeledField'
import RupiahInput from '../global/RupiahInput'
import SegmentedChoice from '../global/SegmentedChoice'
import { FreeGoodsField } from './FreeGoodsField'
import { PickedChips } from './PickedChips'
import { withForm } from './promoForm'
import { PromoProductSelect } from './PromoProductSelect'
import type { PromoFormState } from './usePromoForm'

type FieldsProps = PromoFormState & { branchId: string }

/** What the customer gets, for which products: money off, or free products */
export function PromoBenefitFields(props: FieldsProps) {
  const { draft, change } = props
  const isGoods = draft.form === 'goods'
  return (
    <>
      <LabeledField label="Bentuk promo">
        <SegmentedChoice
          label="Bentuk promo"
          options={[{ value: 'money', label: 'Potongan Uang' }, { value: 'goods', label: 'Barang Gratis' }]}
          value={isGoods ? 'goods' : 'money'}
          onChange={(choice) => (choice === 'goods') !== isGoods && change(withForm(draft, choice === 'goods' ? 'goods' : 'percent'))}
        />
      </LabeledField>
      {isGoods ? <FreeGoodsFields {...props} /> : <DiscountFields {...props} />}
    </>
  )
}

function DiscountFields({ draft, change, errors, branchId }: FieldsProps) {
  const { form, value, products, min_quantity } = draft
  const unit = products[0]?.unit ?? 'barang'
  return (
    <>
      <LabeledField label="Barang yang ikut" error={errors.products}>
        <PickedChips items={products} onRemove={(id) => change({ products: products.filter((goods) => goods.id !== id) })} />
        <PromoProductSelect
          // A new key empties the field after each pick, ready for the next one
          key={products.length}
          branchId={branchId}
          value={null}
          onChange={(goods) => goods && change({ products: [...products, goods] })}
          excludedIds={products.map(({ id }) => id)}
          placeholder={products.length > 0 ? 'Tambah barang lain...' : undefined}
        />
      </LabeledField>
      <LabeledField label="Hitungan potongan" hint={draft.funded_by === 'supplier' ? 'Dengan persen, supplier bisa menghitung harga jualmu. Dengan rupiah per barang, tidak.' : undefined}>
        <SegmentedChoice
          label="Hitungan potongan"
          options={[{ value: 'percent', label: 'Persen' }, { value: 'amount', label: 'Rupiah per barang' }]}
          value={form === 'amount' ? 'amount' : 'percent'}
          onChange={(next) => next !== form && change(withForm(draft, next))}
        />
      </LabeledField>
      <div className="grid w-full grid-cols-2 items-start gap-3">
        <LabeledField label={form === 'percent' ? 'Potongan' : `Potongan per ${unit}`} error={errors.value}>
          {form === 'percent' ? (
            <AmountInput label="Potongan" unit="%" value={value} onChange={(next) => change({ value: next })} max={100} hasError={Boolean(errors.value)} />
          ) : (
            <RupiahInput label="Potongan" value={value || null} onChange={(next) => change({ value: next ?? 0 })} hasError={Boolean(errors.value)} />
          )}
        </LabeledField>
        <LabeledField label="Minimal per SO" isOptional error={errors.min_quantity}>
          <CountInput label="Minimal per SO" unit={unit} value={min_quantity} onChange={(next) => change({ min_quantity: next })} hasError={Boolean(errors.min_quantity)} />
        </LabeledField>
      </div>
    </>
  )
}

function FreeGoodsFields({ draft, change, errors, branchId }: FieldsProps) {
  const { products, buy_quantity, free_quantity, free_product, value } = draft
  const [bought = null] = products
  const freeUnit = free_product?.unit ?? 'barang'
  // Most bonuses are the same product, so that is filled in until another one was picked
  const [isFreePicked, setIsFreePicked] = useState(free_product !== null && free_product.id !== bought?.id)

  const pickBought = (goods: PromoGoods | null) => change({ products: goods ? [goods] : [], ...(!isFreePicked && { free_product: goods }) })

  return (
    <>
      <LabeledField label="Barang yang dibeli" error={errors.products}>
        <PromoProductSelect branchId={branchId} value={bought} onChange={pickBought} />
      </LabeledField>
      <div className="grid w-full grid-cols-2 items-start gap-3">
        <LabeledField label="Setiap beli" error={errors.buy_quantity}>
          <CountInput label="Setiap beli" unit={bought?.unit ?? 'barang'} value={buy_quantity} onChange={(next) => change({ buy_quantity: next })} hasError={Boolean(errors.buy_quantity)} />
        </LabeledField>
        <LabeledField label="Gratis" error={errors.free_quantity}>
          <CountInput label="Gratis" unit={freeUnit} value={free_quantity} onChange={(next) => change({ free_quantity: next })} hasError={Boolean(errors.free_quantity)} />
        </LabeledField>
      </div>
      <LabeledField label="Barang gratisnya" error={errors.free_product}>
        <FreeGoodsField
          branchId={branchId}
          value={free_product}
          unitGuess={bought?.unit ?? ''}
          onChange={(goods) => {
            setIsFreePicked(true)
            change({ free_product: goods })
          }}
        />
      </LabeledField>
      {draft.funded_by === 'supplier' && (
        <LabeledField label={`Diganti supplier per ${freeUnit}`} error={errors.value} hint="Dipakai kalau supplier mengganti dengan uang, bukan barang. Isi sebesar modalnya supaya tidak rugi.">
          <RupiahInput label="Diganti supplier" value={value || null} onChange={(next) => change({ value: next ?? 0 })} hasError={Boolean(errors.value)} />
        </LabeledField>
      )}
    </>
  )
}
