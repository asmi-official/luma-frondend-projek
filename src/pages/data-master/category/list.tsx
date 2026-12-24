import PageHeader from '../../../components/global/PageHeader'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useDeleteFlexParam, useInfiniteFlexParams } from '../../../api/flexParams'
import CategoryCard from '../../../components/data-master/category/CategoryCard'
import CopyCategoriesDrawer, { type CopyCategoriesTarget } from '../../../components/data-master/category/CopyCategoriesDrawer'
import CreateCategoryModal from '../../../components/data-master/category/CreateCategoryModal'
import StatCard from '../../../components/data-master/role-management/StatCard'
import CopyToBranchButton from '../../../components/global/CopyToBranchButton'
import { SuccessToast } from '../../../components/global/SuccessToast'
import ConfirmDeleteModal from '../../../components/global/ConfirmDeleteModal'
import BranchPage from '../../../components/global/BranchPage'
import BoxIcon from '../../../icon/BoxIcon'
import DynamicLucideIcon from '../../../icon/DynamicLucideIcon'
import { useActiveBranch } from '../../../hooks/useActiveBranch'
import { useOwnerId } from '../../../hooks/useOwnerId'
import type { Category, CategoryFormValues } from './types'

const CATEGORY_TYPE_PARAM = 'CATEGORY_OWNER'

export default function CategoryList() {
    return (
        <BranchPage pageTitle="Kategori">
            {(branch) => <CategoryListContent branchId={branch.id} />}
        </BranchPage>
    )
}

function CategoryListContent({ branchId }: { branchId: string }) {
    const [isModalOpen, setIsModalOpen] = useState(false)
    const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null)
    const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null)
    const { branches } = useActiveBranch()
    const canCopy = branches.length > 1
    const [copyTarget, setCopyTarget] = useState<CopyCategoriesTarget | null>(null)
    const [copySummary, setCopySummary] = useState<string | null>(null)
    const closeCopySummary = useCallback(() => setCopySummary(null), [])
    const sentinelRef = useRef<HTMLDivElement>(null)

    const ownerId = useOwnerId()

    const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteFlexParams({
        filter: [
            { key: 'type_param', operator: 'equal', value: CATEGORY_TYPE_PARAM },
            { key: 'company_id', operator: 'equal', value: branchId },
            ...(ownerId ? [{ key: 'owner_id' as const, operator: 'equal' as const, value: ownerId }] : []),
        ],
        sort: 'created_at',
        order: 'desc',
        limit: 20,
    })

    useEffect(() => {
        const sentinel = sentinelRef.current
        if (!sentinel) return

        const observer = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
                fetchNextPage()
            }
        })

        observer.observe(sentinel)
        return () => observer.disconnect()
    }, [fetchNextPage, hasNextPage, isFetchingNextPage])

    const flexParamRows = data?.pages.flatMap((page) => page.data) ?? []

    const categories: Category[] = flexParamRows.map((row) => ({
        id: row.id,
        name: row.value_param,
        description: row.description ?? '',
        itemCount: 0,
        active: row.active,
        icon: row.icon ?? 'tags',
        colorIcon: row.color_icon ?? '#4e5bd6',
        colorBgIcon: row.color_bg_icon ?? '#edeffb',
    }))

    const totalCategory = categories.length
    const activeCategory = categories.filter((category) => category.active).length
    const totalItems = categories.reduce((sum, category) => sum + category.itemCount, 0)

    const handleOpenCreate = () => {
        setCategoryToEdit(null)
        setIsModalOpen(true)
    }

    const handleOpenEdit = (category: Category) => {
        setCategoryToEdit(category)
        setIsModalOpen(true)
    }

    const handleCloseModal = () => {
        setIsModalOpen(false)
        setCategoryToEdit(null)
    }

    const deleteFlexParamMutation = useDeleteFlexParam()

    const handleSubmitCategory = (_values: CategoryFormValues) => {
        handleCloseModal()
    }

    const handleConfirmDelete = () => {
        if (!categoryToDelete) return
        deleteFlexParamMutation.mutate(categoryToDelete.id, {
            onSuccess: () => setCategoryToDelete(null),
        })
    }

    return (
        <>
            <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
                {copySummary && (
                    <SuccessToast message="Kategori berhasil disalin" description={copySummary} onClose={closeCopySummary} />
                )}

                <PageHeader
                  title="Kategori"
                  description="Kelola kategori produk & layanan untuk katalog bisnis Anda."
                  actionLabel="Tambah Kategori"
                  onAction={handleOpenCreate}
                >
                    {canCopy && <CopyToBranchButton onClick={() => setCopyTarget({ category: null })} />}
                </PageHeader>

                <div className="grid w-full grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                    <StatCard
                        icon={<DynamicLucideIcon name="tags" size={18} className="text-[#3e49ab]" />}
                        iconBg="#edeffb"
                        borderColor="#b8c6ff"
                        value={totalCategory}
                        label="Total Kategori"
                    />
                    <StatCard
                        icon={<DynamicLucideIcon name="check" size={18} className="text-[#19875a]" />}
                        iconBg="#e6f7f0"
                        borderColor="#aeffde"
                        value={activeCategory}
                        label="Kategori Aktif"
                    />
                    <StatCard
                        icon={<BoxIcon size={18} className="text-[#cb7b00]" />}
                        iconBg="#fff6e6"
                        borderColor="#ffe7bd"
                        value={totalItems}
                        label="Item Terkategori"
                    />
                </div>

                <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {categories.map((category) => (
                        <CategoryCard
                            key={category.id}
                            category={category}
                            onEdit={() => handleOpenEdit(category)}
                            onCopy={canCopy ? () => setCopyTarget({ category }) : undefined}
                            onDelete={() => setCategoryToDelete(category)}
                        />
                    ))}
                </div>

                <div ref={sentinelRef} className="h-px w-full" />
                {isFetchingNextPage && (
                    <p className="w-full text-center text-xs text-[#8f99a7]">Memuat lebih banyak...</p>
                )}
            </div>

            <CreateCategoryModal
                open={isModalOpen}
                branchId={branchId}
                onClose={handleCloseModal}
                onSubmit={handleSubmitCategory}
                categoryToEdit={categoryToEdit}
            />

            {copyTarget && (
                <CopyCategoriesDrawer
                    branchId={branchId}
                    target={copyTarget}
                    onClose={() => setCopyTarget(null)}
                    onCopied={(summary) => {
                        setCopyTarget(null)
                        setCopySummary(summary)
                    }}
                />
            )}

            <ConfirmDeleteModal
                open={categoryToDelete !== null}
                itemName={categoryToDelete?.name ?? ''}
                isLoading={deleteFlexParamMutation.isPending}
                onCancel={() => setCategoryToDelete(null)}
                onConfirm={handleConfirmDelete}
            />
        </>
    )
}
