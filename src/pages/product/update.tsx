import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useBranchSelling } from '../../api/businessType'
import { useProductDetail, useUpdateProduct } from '../../api/product'
import DashboardLayout from '../../components/global/DashboardLayout'
import { FormErrorMessage } from '../../components/global/FormDrawer'
import FormPageHeader from '../../components/global/FormPageHeader'
import ProductForm from '../../components/product/ProductForm'
import { useActiveBranch } from '../../hooks/useActiveBranch'
import { getApiErrorMessage } from '../../lib/apiError'
import { EMPTY_PRODUCT, toProductForm, toProductPayload, type ProductFormValues } from './types'

export default function UpdateProduct() {
    const navigate = useNavigate()
    const { id } = useParams<{ id: string }>()
    const { control, handleSubmit, setValue, reset } = useForm<ProductFormValues>({
        defaultValues: EMPTY_PRODUCT,
    })

    const { data: productDetail } = useProductDetail(id)
    // The product's own branch, which may differ from the one picked in the sidebar
    const { branches } = useActiveBranch()
    const branchId = productDetail?.data.company_id ?? null
    const selling = useBranchSelling(branches.find((branch) => branch.id === branchId)?.business_type_id)

    useEffect(() => {
        if (productDetail) reset(toProductForm(productDetail.data))
    }, [productDetail, reset])

    const updateProductMutation = useUpdateProduct()

    const onSubmit = (values: ProductFormValues) => {
        if (!id || !selling) return

        updateProductMutation.mutate(
            { id, ...toProductPayload(values, selling, productDetail?.data) },
            {
                onSuccess: () => navigate('/product'),
            },
        )
    }

    return (
        <DashboardLayout pageTitle="Produk">
            <form
                onSubmit={handleSubmit(onSubmit)}
                className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6"
            >
                <FormPageHeader
                    title="Edit Produk"
                    description="Perbarui detail produk di katalog bisnis Anda."
                    submitLabel="Ubah"
                    isSubmitting={updateProductMutation.isPending}
                    isDisabled={!selling}
                    onCancel={() => navigate('/product')}
                />

                <FormErrorMessage message={updateProductMutation.isError ? getApiErrorMessage(updateProductMutation.error, 'Produk gagal disimpan. Silakan coba lagi.') : null} />

                {selling && (
                    <ProductForm
                        control={control}
                        setValue={setValue}
                        branchId={branchId}
                        selling={selling}
                        productId={id}
                        existingPhotoUrl={productDetail?.data.photo_url}
                    />
                )}
            </form>
        </DashboardLayout>
    )
}
