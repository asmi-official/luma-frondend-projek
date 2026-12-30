import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useBranchSelling } from '../../api/businessType'
import type { Cabang } from '../../api/cabang'
import { useCreateProduct } from '../../api/product'
import BranchPage from '../../components/global/BranchPage'
import FormPageHeader from '../../components/global/FormPageHeader'
import ProductForm from '../../components/product/ProductForm'
import { EMPTY_PRODUCT, toProductPayload, type ProductFormValues } from './types'

export default function CreateProduct() {
    return (
        <BranchPage pageTitle="Produk">
            {(branch) => <CreateProductContent branch={branch} />}
        </BranchPage>
    )
}

function CreateProductContent({ branch }: { branch: Cabang }) {
    const navigate = useNavigate()
    const { control, handleSubmit, setValue } = useForm<ProductFormValues>({
        defaultValues: EMPTY_PRODUCT,
    })

    const selling = useBranchSelling(branch.business_type_id)
    const createProductMutation = useCreateProduct()

    const onSubmit = (values: ProductFormValues) => {
        if (!selling) return

        createProductMutation.mutate(
            { company_id: branch.id, ...toProductPayload(values, selling) },
            {
                onSuccess: () => navigate('/product'),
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
                    title="Tambah Produk"
                    description="Lengkapi detail produk baru untuk ditambahkan ke katalog bisnis Anda."
                    submitLabel="Simpan"
                    isSubmitting={createProductMutation.isPending}
                    isDisabled={!selling}
                    onCancel={() => navigate('/product')}
                />

                {selling && <ProductForm control={control} setValue={setValue} branchId={branch.id} selling={selling} />}
            </form>
        </>
    )
}
