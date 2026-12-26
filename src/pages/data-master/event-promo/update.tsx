import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { usePromoDetail, useUpdatePromo } from '../../../api/promo'
import PromoForm from '../../../components/data-master/event-promo/PromoForm'
import DashboardLayout from '../../../components/global/DashboardLayout'
import FormPageHeader from '../../../components/global/FormPageHeader'
import { getApiErrorMessage } from '../../../lib/apiError'
import { newPromoValues, savedPromoValues, toPromoPayload } from './promoForm'
import type { PromoFormValues } from './types'

const LIST_PATH = '/data-master/event-promo'

export default function UpdatePromo() {
    const navigate = useNavigate()
    const { id } = useParams<{ id: string }>()
    const [serverError, setServerError] = useState<string | null>(null)

    const { data: promoDetail, isLoading, isError } = usePromoDetail(id)
    const promo = promoDetail?.data
    const updatePromoMutation = useUpdatePromo()

    const { control, handleSubmit, setValue, reset } = useForm<PromoFormValues>({ defaultValues: newPromoValues })

    useEffect(() => {
        if (!promo) return
        reset(savedPromoValues(promo))
        // Only re-seed the form when another promo (or a newer version of it) is loaded, not on every refetch
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [promo?.id, promo?.updated_at, reset])

    if (isError) return <Navigate to={LIST_PATH} replace />

    if (isLoading || !promo) {
        return (
            <DashboardLayout pageTitle="Promo & Event">
                <p className="px-7 py-6 text-sm text-[#8f99a7]">Memuat promo...</p>
            </DashboardLayout>
        )
    }

    // The API does not allow editing a promo that has already finished
    const isFinished = promo.status === 'Selesai'

    const onSubmit = (values: PromoFormValues) => {
        if (!id) return
        setServerError(null)

        updatePromoMutation.mutate(
            {
                id,
                ...toPromoPayload(values),
                // The API rejects a start date before today, so an unchanged (already started) one is left out
                ...(values.startDate !== promo.start_date && { start_date: values.startDate }),
                start_time: values.useTime ? values.startTime : null,
                end_time: values.useTime ? values.endTime : null,
                // An update always sets the promo to Aktif; the API worker moves it to Terjadwal/Selesai later
                status: 'Terjadwal',
            },
            {
                onSuccess: () => navigate(LIST_PATH),
                onError: (error) => setServerError(getApiErrorMessage(error, 'Gagal menyimpan promo. Coba lagi.')),
            },
        )
    }

    return (
        <DashboardLayout pageTitle="Promo & Event">
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6"
            >
                <FormPageHeader
                    title="Ubah Promo"
                    description="Perbarui detail promo dan produk yang mendapatkan promo."
                    submitLabel="Ubah"
                    isSubmitting={updatePromoMutation.isPending}
                    isDisabled={isFinished}
                    onCancel={() => navigate(LIST_PATH)}
                />

                {isFinished && (
                    <p className="w-full rounded-xl border border-[#fed07a] bg-[#fff6e6] px-4 py-3 text-sm text-[#7a4f00]">
                        Promo yang sudah selesai tidak dapat diubah.
                    </p>
                )}

                {serverError && (
                    <p className="w-full rounded-xl border border-[#f6c7cc] bg-[#fce9ea] px-4 py-3 text-sm text-[#d1293d]">
                        {serverError}
                    </p>
                )}

                <PromoForm control={control} setValue={setValue} branchId={promo.company_id} originalStartDate={promo.start_date} />
            </form>
        </DashboardLayout>
    )
}
