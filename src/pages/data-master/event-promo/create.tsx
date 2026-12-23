import { isAxiosError } from 'axios'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useCreatePromo } from '../../../api/promo'
import PromoForm from '../../../components/data-master/event-promo/PromoForm'
import BranchPage from '../../../components/global/BranchPage'
import FormPageHeader from '../../../components/global/FormPageHeader'
import {
    PROMO_DISCOUNT_TYPE_DESCRIPTION,
    PROMO_DISCOUNT_TYPE_TITLE,
    type PromoFormValues,
} from './types'

const LIST_PATH = '/data-master/event-promo'

export default function CreatePromo() {
    return (
        <BranchPage pageTitle="Promo & Event">
            {(branch) => <CreatePromoContent branchId={branch.id} />}
        </BranchPage>
    )
}

function CreatePromoContent({ branchId }: { branchId: string }) {
    const navigate = useNavigate()
    const createPromoMutation = useCreatePromo()
    const [serverError, setServerError] = useState<string | null>(null)

    const { control, handleSubmit, setValue } = useForm<PromoFormValues>({
        defaultValues: {
            name: '',
            description: '',
            products: [],
            discountType: 'percentage',
            discountValue: 0,
            specialPrices: {},
            startDate: '',
            endDate: '',
            useTime: false,
            startTime: '',
            endTime: '',
        },
    })

    const onSubmit = (values: PromoFormValues) => {
        setServerError(null)

        const isSpecialPrice = values.discountType === 'special_price'

        createPromoMutation.mutate(
            {
                company_id: branchId,
                name: values.name.trim(),
                description: values.description.trim(),
                discount_type: values.discountType,
                // A special price promo has no shared value, so its title is sent instead
                discount_value: isSpecialPrice
                    ? PROMO_DISCOUNT_TYPE_TITLE.special_price
                    : String(values.discountValue),
                discount_text: PROMO_DISCOUNT_TYPE_TITLE[values.discountType],
                discount_description: PROMO_DISCOUNT_TYPE_DESCRIPTION[values.discountType],
                start_date: values.startDate,
                end_date: values.endDate,
                ...(values.useTime && { start_time: values.startTime, end_time: values.endTime }),
                products: values.products.map((product) => {
                    let promoDiscount = values.discountValue
                    if (isSpecialPrice) {
                        // Each product has its own price
                        promoDiscount = values.specialPrices[product.id] ?? 0
                    } else if (values.discountType === 'percentage') {
                        // The percentage of this product's own price, e.g. 20% of 10000 = 2000
                        promoDiscount = Math.round((product.price * values.discountValue) / 100)
                    }
                    // Fixed: every product gets the same entered amount

                    return { id: product.id, promo_discount: promoDiscount }
                }),
            },
            {
                onSuccess: () => navigate(LIST_PATH),
                onError: (error) => {
                    setServerError(
                        isAxiosError(error) && error.response?.data?.message
                            ? error.response.data.message
                            : 'Gagal menyimpan promo. Coba lagi.',
                    )
                },
            },
        )
    }

    return (
        <>
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6"
            >
                <FormPageHeader
                    title="Buat Promo"
                    description="Buat promo dan tentukan produk yang mendapatkan promo."
                    submitLabel="Simpan"
                    isSubmitting={createPromoMutation.isPending}
                    onCancel={() => navigate(LIST_PATH)}
                />

                {serverError && (
                    <p className="w-full rounded-xl border border-[#f6c7cc] bg-[#fce9ea] px-4 py-3 text-sm text-[#d1293d]">
                        {serverError}
                    </p>
                )}

                <PromoForm control={control} setValue={setValue} branchId={branchId} />
            </form>
        </>
    )
}
