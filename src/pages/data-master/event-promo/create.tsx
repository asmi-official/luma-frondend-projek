import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useCreatePromo } from '../../../api/promo'
import PromoForm from '../../../components/data-master/event-promo/PromoForm'
import BranchPage from '../../../components/global/BranchPage'
import FormPageHeader from '../../../components/global/FormPageHeader'
import { getApiErrorMessage } from '../../../lib/apiError'
import { newPromoValues, toPromoPayload } from './promoForm'
import type { PromoFormValues } from './types'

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

    const { control, handleSubmit, setValue } = useForm<PromoFormValues>({ defaultValues: newPromoValues })

    const onSubmit = (values: PromoFormValues) => {
        setServerError(null)

        createPromoMutation.mutate(
            {
                company_id: branchId,
                ...toPromoPayload(values),
                start_date: values.startDate,
                ...(values.useTime && { start_time: values.startTime, end_time: values.endTime }),
            },
            {
                onSuccess: () => navigate(LIST_PATH),
                onError: (error) => setServerError(getApiErrorMessage(error, 'Gagal menyimpan promo. Coba lagi.')),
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
