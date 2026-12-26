import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate, useParams } from 'react-router-dom'
import { useProductDetail, useUpdateProduct } from '../../api/product'
import DashboardLayout from '../../components/global/DashboardLayout'
import FormPageHeader from '../../components/global/FormPageHeader'
import ProductForm from '../../components/product/ProductForm'
import type { ProductFormValues } from './types'

export default function UpdateProduct() {
    const navigate = useNavigate()
    const { id } = useParams<{ id: string }>()
    const { control, handleSubmit, setValue, reset } = useForm<ProductFormValues>({
        defaultValues: {
            name: '',
            category: '',
            category_id: '',
            sku: '',
            unit: '',
            cost_price: 0,
            sell_price: 0,
            stock: 0,
            description: '',
            active: true,
            image: null,
        },
    })

    const { data: productDetail } = useProductDetail(id)

    useEffect(() => {
        if (!productDetail) return
        const product = productDetail.data
        reset({
            name: product.name,
            category: product.category,
            category_id: product.category_id,
            sku: product.sku,
            unit: product.unit,
            cost_price: Number(product.cost_price),
            sell_price: Number(product.sell_price),
            stock: product.stock,
            description: product.description ?? '',
            active: product.active,
            image: null,
        })
    }, [productDetail, reset])

    const updateProductMutation = useUpdateProduct()

    const onSubmit = (values: ProductFormValues) => {
        if (!id) return

        updateProductMutation.mutate(
            {
                id,
                name: values.name,
                category: values.category,
                category_id: values.category_id,
                unit: values.unit,
                cost_price: values.cost_price,
                sell_price: values.sell_price,
                stock: values.stock,
                description: values.description,
                active: values.active,
                photo: values.image,
            },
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
                    onCancel={() => navigate('/product')}
                />

                <ProductForm
                    control={control}
                    setValue={setValue}
                    branchId={productDetail?.data.company_id ?? null}
                    existingPhotoUrl={productDetail?.data.photo_url}
                />
            </form>
        </DashboardLayout>
    )
}
