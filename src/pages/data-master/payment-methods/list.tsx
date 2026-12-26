import PageHeader from '../../../components/global/PageHeader'
import { useState } from 'react'
import { useCreatePaymentMethod, usePaymentMethods, useUpdatePaymentMethod } from '../../../api/paymentMethod'
import CreatePaymentMethodModal from '../../../components/data-master/payment-methods/CreatePaymentMethodModal'
import MidtransConnection from '../../../components/data-master/payment-methods/MidtransConnection'
import PaymentMethodRow from '../../../components/data-master/payment-methods/PaymentMethodRow'
import WhatsappConnection from '../../../components/data-master/whatsapp/WhatsappConnection'
import StatCard from '../../../components/data-master/role-management/StatCard'
import DashboardLayout from '../../../components/global/DashboardLayout'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { getApiErrorMessage } from '../../../lib/apiError'
import { useAuthStore } from '../../../store/authStore'
import type { PaymentMethodFormValues } from './types'

export default function PaymentMethodList() {
    const [isModalOpen, setIsModalOpen] = useState(false)

    const { data: paymentMethodsData, isLoading: isPaymentMethodsLoading } = usePaymentMethods({
        sort: 'created_at',
        order: 'desc',
        page: 1,
        limit: 100,
    })

    const methods = paymentMethodsData?.data ?? []
    const totalMethod = methods.length
    const activeMethod = methods.filter((method) => method.active).length
    const inactiveMethod = methods.filter((method) => !method.active).length

    const handleOpenCreate = () => {
        setIsModalOpen(true)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
    }

    const createPaymentMethodMutation = useCreatePaymentMethod()

    const handleSubmitMethod = (values: PaymentMethodFormValues) => {
        createPaymentMethodMutation.mutate(
            {
                key_payment_param_id: values.flexParamId,
                active: values.name.trim().toLowerCase() === 'tunai',
            },
            {
                onSuccess: () => handleCloseModal(),
            },
        )
    }

    const updatePaymentMethodMutation = useUpdatePaymentMethod()

    const handleToggleActive = (methodId: string, active: boolean) => {
        updatePaymentMethodMutation.mutate({ id: methodId, active })
    }

    const user = useAuthStore((state) => state.user)
    const isOwner = user?.role === 'Owner'

    return (
        <DashboardLayout pageTitle="Metode Pembayaran">
            <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
                <PageHeader
                  title="Metode Pembayaran"
                  description="Aktifkan metode pembayaran dan atur biaya transaksinya"
                  actionLabel="Tambah Metode"
                  onAction={handleOpenCreate}
                />

                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                    <StatCard
                        icon={<DynamicLucideIcon name="credit-card" size={18} className="text-[#3e49ab]" />}
                        iconBg="#edeffb"
                        borderColor="#b8c6ff"
                        value={totalMethod}
                        label="Total Metode"
                    />
                    <StatCard
                        icon={<DynamicLucideIcon name="circle-check" size={18} className="text-[#19875a]" />}
                        iconBg="#e6f7f0"
                        borderColor="#aeffde"
                        value={activeMethod}
                        label="Metode Aktif"
                    />
                    <StatCard
                        icon={<DynamicLucideIcon name="circle-x" size={18} className="text-[#d1293d]" />}
                        iconBg="#fdecef"
                        borderColor="#ffecf0"
                        value={inactiveMethod}
                        label="Metode Nonaktif"
                    />
                </div>

                {isOwner && <MidtransConnection />}

                {updatePaymentMethodMutation.isError && (
                    <p role="alert" className="w-full rounded-xl border border-[#f2c7ce] bg-[#fdedef] px-4 py-3 text-[13px] leading-[1.4] text-[#a72131]">
                        Status metode belum berubah: {getApiErrorMessage(updatePaymentMethodMutation.error)}
                    </p>
                )}

                <div className="flex w-full flex-col items-start overflow-hidden rounded-2xl border border-[#ebedf1] bg-white">
                    <div className="w-full bg-[#fafafb] px-4 py-3">
                        <p className="text-sm font-medium text-[#797c81]">Metode Pembayaran</p>
                    </div>

                    {!isPaymentMethodsLoading && methods.length === 0 && (
                        <p className="w-full py-10 text-center text-sm text-[#8f99a7]">
                            Belum ada metode pembayaran
                        </p>
                    )}

                    {methods.map((method, index) => (
                        <PaymentMethodRow
                            key={method.id}
                            method={method}
                            isAlternate={index % 2 === 1}
                            onToggleActive={(active) => handleToggleActive(method.id, active)}
                        />
                    ))}
                </div>

                {isOwner && <WhatsappConnection />}
            </div>

            <CreatePaymentMethodModal
                open={isModalOpen}
                onClose={handleCloseModal}
                onSubmit={handleSubmitMethod}
                methodToEdit={null}
                isSubmitting={createPaymentMethodMutation.isPending}
            />
        </DashboardLayout>
    )
}
