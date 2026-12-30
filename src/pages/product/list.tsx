import { ChartColumn, Copy, Eye, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import ListToolbar, { ToolbarSearch } from "../../components/global/ListToolbar";
import { useNavigate } from "react-router-dom";
import { useBranchSelling } from "../../api/businessType";
import type { Cabang } from "../../api/cabang";
import {
  useDeleteProduct,
  productDetailOptions,
  productsOptions,
  useUpdateProduct,
  type Product,
} from "../../api/product";
import { useProductCategoryOptions } from "../../api/productCategory";
import CopyToBranchButton from "../../components/global/CopyToBranchButton";
import CopyProductsDrawer, {
  type CopyProductsTarget,
} from "../../components/product/CopyProductsDrawer";
import AutoCostNotice from "../../components/product/AutoCostNotice";
import ProductCard from "../../components/product/ProductCard";
import ProductTableHeader from "../../components/product/ProductTableHeader";
import ProductTableRow from "../../components/product/ProductTableRow";
import ProductDetailDrawer from "../../components/product/ProductDetailDrawer";
import ProductSalesAnalyticsDrawer from "../../components/product/ProductSalesAnalyticsDrawer";
import ConfirmDeleteModal from "../../components/global/ConfirmDeleteModal";
import { FormErrorMessage } from "../../components/global/FormDrawer";
import { getApiErrorMessage } from "../../lib/apiError";
import BranchPage from "../../components/global/BranchPage";
import DetailMissingNotice from "../../components/global/DetailMissingNotice";
import FilterDropdown, {
  type FilterDropdownOption,
} from "../../components/global/FilterDropdown";
import PageHeader from "../../components/global/PageHeader";
import CopyProgressCard from "../../components/copy/CopyProgressCard";
import Pagination from "../../components/global/Pagination";
import ResponsiveList from "../../components/global/ResponsiveList";
import type { ActionMenuItem } from "../../components/global/ActionMenu";
import { useCopyForm, useDetailView } from "../../hooks/useDetailParam";
import { usePagedQuery } from "../../hooks/usePagedQuery";
import { usePageSize } from "../../hooks/usePageSize";
import { useActiveBranch } from "../../hooks/useActiveBranch";

type ProductStatusValue = "active" | "inactive";

const STATUS_OPTIONS: FilterDropdownOption<ProductStatusValue>[] = [
  { value: "active", label: "Aktif" },
  { value: "inactive", label: "Nonaktif" },
];

export default function ProductList() {
  return (
    <BranchPage pageTitle="Produk">
      {(branch) => <ProductListContent branch={branch} />}
    </BranchPage>
  );
}

function ProductListContent({ branch }: { branch: Cabang }) {
  const branchId = branch.id;
  const selling = useBranchSelling(branch.business_type_id);
  const isBulk = selling?.direct === false;
  const pageSize = usePageSize();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [status, setStatus] = useState<ProductStatusValue | null>(null);
  const [page, setPage] = useState(1);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const { view: productToView, setView: setProductToView, isMissing, dismissMissing } = useDetailView(productDetailOptions);
  const [productToAnalyze, setProductToAnalyze] = useState<Product | null>(
    null,
  );

  const { branches } = useActiveBranch();
  const canCopy = branches.length > 1;
  const copyForm = useCopyForm<CopyProductsTarget>({ product: null });

  const { data, isLoading, more } = usePagedQuery((page) => productsOptions({
    search: search.trim() || undefined,
    filter: [
      { key: "company_id", operator: "equal", value: branchId },
      ...(categoryId
        ? [
            {
              key: "category_id" as const,
              operator: "equal" as const,
              value: categoryId,
            },
          ]
        : []),
      ...(status
        ? [
            {
              key: "active" as const,
              operator: "equal" as const,
              value: status === "active",
            },
          ]
        : []),
    ],
    sort: "created_at",
    order: "desc",
    page,
    limit: pageSize,
  }), page);

  const categoryOptions = useProductCategoryOptions(branchId);

  const products = data?.data ?? [];
  const totalProducts = (data?.total_active ?? 0) + (data?.total_inactive ?? 0);
  const activeProducts = data?.total_active ?? 0;
  const inactiveProducts = data?.total_inactive ?? 0;

  const deleteProductMutation = useDeleteProduct();

  const handleConfirmDelete = () => {
    if (!productToDelete) return;
    deleteProductMutation.mutate(productToDelete.id, {
      // The reason is shown above the list, where the popup would hide it
      onError: () => {
        setProductToDelete(null);
        setProductToView(null);
      },
      onSuccess: () => {
        setProductToDelete(null);
        setProductToView(null);
      },
    });
  };

  const updateProductMutation = useUpdateProduct();

  const handleToggleActive = (product: Product) => {
    updateProductMutation.mutate(
      {
        id: product.id,
        name: product.name,
        category: product.category,
        category_id: product.category_id,
        unit: product.unit,
        cost_price: Number(product.cost_price),
        sell_price: Number(product.sell_price),
        description: product.description ?? undefined,
        active: !product.active,
      },
      {
        onSuccess: (response) => {
          setProductToView(response.data);
        },
      },
    );
  };

  const totalPages = data?.meta.total_pages ?? 1;
  const currentPage = data?.meta.page ?? page;
  const rangeStart =
    products.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + products.length - 1;

  const getMenuItems = (product: Product): ActionMenuItem[] => [
    { label: "Ubah Produk", icon: <Pencil size={16} />, onClick: () => navigate(`/product/${product.id}/update`) },
    { label: "Lihat Detail", icon: <Eye size={16} />, onClick: () => setProductToView(product) },
    { label: "Analitik Penjualan", icon: <ChartColumn size={16} />, onClick: () => setProductToAnalyze(product) },
    ...(canCopy
      ? [{ label: "Salin ke Cabang Lain", icon: <Copy size={16} />, onClick: () => copyForm.open({ product }) }]
      : []),
    { label: "Hapus Produk", icon: <Trash2 size={16} />, destructive: true, onClick: () => setProductToDelete(product) },
  ];

  return (
    <>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        <PageHeader
          title="Produk"
          description="Kelola produk yang tersedia di bisnis Anda."
          actionLabel="Tambah Produk"
          onAction={() => navigate("/product/create")}
        >
          {canCopy && <CopyToBranchButton kind="PRODUCT" onClick={() => copyForm.open({ product: null })} />}
        </PageHeader>

        {canCopy && <CopyProgressCard kind="PRODUCT" />}
        <FormErrorMessage message={deleteProductMutation.isError ? getApiErrorMessage(deleteProductMutation.error, 'Produk gagal dihapus. Silakan coba lagi.') : null} />
        {isMissing && <DetailMissingNotice onClose={dismissMissing} />}

        <AutoCostNotice branchId={branchId} isBulk={isBulk} />

        <ListToolbar
          search={
            <ToolbarSearch
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Cari nama produk atau SKU...."
            />
          }
        >
          <FilterDropdown
            allLabel="Semua Kategori"
            icon="tag"
            searchPlaceholder="Cari kategori..."
            options={categoryOptions}
            value={categoryId}
            onChange={(value) => {
              setCategoryId(value);
              setPage(1);
            }}
          />

          <FilterDropdown
            allLabel="Semua Status"
            icon="circle-dot"
            options={STATUS_OPTIONS}
            value={status}
            onChange={(value) => {
              setStatus(value);
              setPage(1);
            }}
          />
        </ListToolbar>

        <div className="flex w-full items-center gap-2">
          <p className="text-[13px] leading-[1.4] font-medium whitespace-nowrap text-[#4e5bd6]">
            {totalProducts} Produk
          </p>
          <span className="size-[5px] shrink-0 rounded-full bg-[#d0d5dc]" />
          <p className="text-[13px] leading-[1.4] whitespace-nowrap text-[#1fa971]">
            {activeProducts} Aktif
          </p>
          <span className="size-[5px] shrink-0 rounded-full bg-[#d0d5dc]" />
          <p className="text-[13px] leading-[1.4] whitespace-nowrap text-[#94a3b8]">
            {inactiveProducts} Nonaktif
          </p>
        </div>

        <ResponsiveList
          message={
            !isLoading &&
            products.length === 0 && (
              <p className="py-10 text-center text-sm text-[#8f99a7]">
                Tidak ada produk ditemukan
              </p>
            )
          }
          cards={products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isBulk={isBulk}
              menuItems={getMenuItems(product)}
              onView={() => setProductToView(product)}
            />
          ))}
        >
          <div className={`flex flex-col items-start ${isBulk ? "min-w-[1170px]" : "min-w-[1040px]"}`}>
          <ProductTableHeader isBulk={isBulk} />

          {products.map((product, index) => (
            <ProductTableRow
              key={product.id}
              product={product}
              isAlternate={index % 2 === 1}
              isBulk={isBulk}
              menuItems={getMenuItems(product)}
            />
          ))}
          </div>
        </ResponsiveList>

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onChange={setPage}
          rangeStart={rangeStart}
          rangeEnd={rangeEnd}
          totalItems={data?.meta.total ?? 0}
          itemLabel="produk"
          more={more}
        />
      </div>

      <ProductDetailDrawer
        product={productToView}
        selling={selling}
        onClose={() => setProductToView(null)}
        onToggleActive={() =>
          productToView && handleToggleActive(productToView)
        }
        onEdit={() =>
          productToView && navigate(`/product/${productToView.id}/update`)
        }
        onDelete={() => productToView && setProductToDelete(productToView)}
      />

      <ProductSalesAnalyticsDrawer
        product={productToAnalyze}
        onClose={() => setProductToAnalyze(null)}
      />

      {canCopy && copyForm.target && (
        <CopyProductsDrawer
          branchId={branchId}
          target={copyForm.target}
          reportId={copyForm.reportId}
          onClose={copyForm.close}
        />
      )}

      <ConfirmDeleteModal
        open={productToDelete !== null}
        itemName={productToDelete?.name ?? ""}
        entityLabel="produk"
        description={
          <>
            Produk <span className="font-medium">{productToDelete?.name}</span>{" "}
            akan dihapus secara permanen dari katalog, tindakan ini tidak dapat
            dibatalkan.
          </>
        }
        isLoading={deleteProductMutation.isPending}
        onCancel={() => setProductToDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
