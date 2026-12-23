import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useCreateProduct } from '../../api/product'
import DashboardLayout from '../../components/global/DashboardLayout'
import FormPageHeader from '../../components/global/FormPageHeader'
import ProductForm from '../../components/product/ProductForm'
import type { ProductFormValues } from './types'

export default function CreateProduct() {
    const navigate = useNavigate()
    const { control, handleSubmit, setValue } = useForm<ProductFormValues>({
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

    const createProductMutation = useCreateProduct()

    const onSubmit = (values: ProductFormValues) => {
        createProductMutation.mutate(
            {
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
                    title="Tambah Produk"
                    description="Lengkapi detail produk baru untuk ditambahkan ke katalog bisnis Anda."
                    submitLabel="Simpan"
                    isSubmitting={createProductMutation.isPending}
                    onCancel={() => navigate('/product')}
                />

                <ProductForm control={control} setValue={setValue} />
            </form>
        </DashboardLayout>
    )
}
