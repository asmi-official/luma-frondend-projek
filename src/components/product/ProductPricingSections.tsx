import type { Control } from 'react-hook-form'
import type { Selling } from '../../api/businessType'
import type { ProductFormValues } from '../../pages/product/types'
import BulkOrderFields from './BulkOrderFields'
import { CurrencyField, SectionCard } from './ProductFormFields'
import ProductCostSection from './ProductCostSection'
import ProductPreparation from './ProductPreparation'
import ProfitLine from './ProfitLine'

type SectionProps = { control: Control<ProductFormValues> }

type StockSectionProps = SectionProps & {
  /** Left out while the product is new */
  productId?: string
}

function DirectSection({ control, productId, hasPack }: StockSectionProps & { hasPack: boolean }) {
  return (
    <SectionCard title="Harga & Stok">
      <ProductCostSection control={control} productId={productId} />
      <CurrencyField
        control={control}
        name="sell_price"
        label="Harga Jual"
        required
        rules={{
          required: 'Harga jual wajib diisi',
          min: { value: 1, message: 'Harga jual wajib diisi' },
        }}
      />
      <ProfitLine control={control} priceField="sell_price" productId={productId} />
      <ProductPreparation control={control} productId={productId} hasPack={hasPack} />
    </SectionCard>
  )
}

/** Prices and amounts, following what the branch does: sells directly, supplies other businesses, or both */
export default function ProductPricingSections({ control, selling, productId }: StockSectionProps & { selling: Selling }) {
  if (!selling.direct) {
    return (
      <>
        {/* First, because the unit and the karton decide which prices are asked */}
        <SectionCard title="Stok">
          <ProductPreparation control={control} productId={productId} hasPack />
        </SectionCard>
        <SectionCard title="Harga & Minimal Order">
          <ProductCostSection control={control} productId={productId} />
          <BulkOrderFields control={control} required>
            <ProfitLine control={control} priceField="bulk_price" productId={productId} />
          </BulkOrderFields>
        </SectionCard>
      </>
    )
  }

  return (
    <>
      <DirectSection control={control} productId={productId} hasPack={selling.supply} />
      {selling.supply && (
        // Optional here, so a product that is only sold directly can still be saved
        <SectionCard title="Pesanan Supply Chain">
          <BulkOrderFields control={control} required={false} />
        </SectionCard>
      )}
    </>
  )
}
