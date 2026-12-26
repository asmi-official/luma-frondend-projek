import { useState } from "react";
import { SuccessToast } from "../../components/global/SuccessToast";
import { useLocation, useNavigate } from "react-router-dom";
import {
  cabangsOptions,
  useBranchTodayTotals,
  useDeleteCabang,
  type Cabang,
} from "../../api/cabang";
import { useAccess } from "../../hooks/useAccess";
import DashboardLayout from "../../components/global/DashboardLayout";
import { BranchQrDialog } from "../../components/cabang/BranchQrDialog";
import { BranchTable } from "../../components/cabang/BranchTable";
import ConfirmDeleteModal from "../../components/global/ConfirmDeleteModal";
import EmptyState from "../../components/global/EmptyState";
import PageHeader from "../../components/global/PageHeader";
import Pagination from "../../components/global/Pagination";
import DynamicLucideIcon from "../../icon/DynamicLucideIcon";
import emptyBranchesIllustration from "../../assets/empty-cabang.png";
import { usePagedQuery } from "../../hooks/usePagedQuery";
import { usePageSize } from "../../hooks/usePageSize";


export default function CabangList() {
  const pageSize = usePageSize();
  const navigate = useNavigate();
  const location = useLocation();
  const { isOwner } = useAccess();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [branchToDelete, setBranchToDelete] = useState<Cabang | null>(null);
  const [qrBranch, setQrBranch] = useState<Cabang | null>(null);
  const [toastInfo, setToastInfo] = useState<{
    message: string;
    description: string;
  } | null>(
    location.state?.successMessage
      ? {
          message: location.state.successMessage,
          description: location.state.description || "Aksi cabang berhasil dilakukan",
        }
      : null,
  );

  const { data, isLoading, isError, more } = usePagedQuery((page) => cabangsOptions({
    search: search.trim() || undefined,
    sort: "created_at",
    order: "desc",
    page,
    limit: pageSize,
  }), page);

  const { data: totals } = useBranchTodayTotals();
  const deleteCabangMutation = useDeleteCabang();
  const branches = data?.data ?? [];
  const totalBranches = data?.meta.total ?? 0;
  const hasActiveFilters = Boolean(search.trim());
  const isEmptyBranchList =
    !isLoading && !isError && branches.length === 0 && !hasActiveFilters;
  const isNoSearchResult =
    !isLoading && !isError && branches.length === 0 && hasActiveFilters;

  const handleConfirmDelete = () => {
    if (!branchToDelete) return;

    deleteCabangMutation.mutate(branchToDelete.id, {
      onSuccess: () => {
        setToastInfo({
          message: "Cabang berhasil dihapus",
          description: "Data cabang telah berhasil dihapus dari sistem",
        });
        setBranchToDelete(null);
        if (branches.length === 1 && page > 1) setPage(page - 1);
      },
    });
  };

  const meta = data?.meta;

  return (
    <DashboardLayout pageTitle="Cabang">
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        {toastInfo && (
          <SuccessToast
            message={toastInfo.message}
            description={toastInfo.description}
            onClose={() => {
              setToastInfo(null);
              window.history.replaceState({}, document.title);
            }}
          />
        )}

        <PageHeader
          title="Cabang"
          description="Kelola cabang dan operasional bisnis Anda di satu tempat."
          actionLabel={isOwner ? "Tambah Cabang" : undefined}
          onAction={() => navigate("/cabang/create")}
        />

        {!isEmptyBranchList && (
          <>
            <div className="flex w-full items-center gap-2 rounded-xl border border-[#e9e9ea] bg-white p-3">
              <DynamicLucideIcon
                name="search"
                size={18}
                className="text-[#8f99a7]"
              />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Cari nama atau kode cabang..."
                className="w-full text-sm text-[#20242d] placeholder:text-[#8f99a7] focus:outline-none"
              />
            </div>

            <p className="text-[13px] leading-[1.4] font-medium whitespace-nowrap text-[#4e5bd6]">
              {totalBranches} Cabang
            </p>
          </>
        )}

        {isEmptyBranchList || isNoSearchResult ? (
          <EmptyState
            image={emptyBranchesIllustration}
            title={isNoSearchResult ? "Cabang tidak ditemukan" : "Belum ada cabang"}
            description={
              isNoSearchResult
                ? "Coba ubah kata kunci pencarian Anda."
                : "Tambahkan cabang pertama untuk mulai mengatur tim dan operasional di setiap lokasi."
            }
          />
        ) : (
          <BranchTable
            isLoading={isLoading}
            isError={isError}
            branches={branches}
            totals={totals}
            canManage={isOwner}
            onViewDetail={(id) => navigate(`/cabang/detail/${id}`)}
            onShowQr={setQrBranch}
            onEditBranch={(id) => navigate(`/cabang/update/${id}`)}
            onDeleteBranch={(branch) => setBranchToDelete(branch)}
          />
        )}

        {meta && meta.total > 0 && (
          <Pagination
            page={meta.page}
            totalPages={meta.total_pages}
            onChange={setPage}
            rangeStart={Math.min((meta.page - 1) * pageSize + 1, meta.total)}
            rangeEnd={Math.min(meta.page * pageSize, meta.total)}
            totalItems={meta.total}
            itemLabel="cabang"
            more={more}
          />
        )}
      </div>

      {qrBranch && <BranchQrDialog branch={qrBranch} onClose={() => setQrBranch(null)} />}

      <ConfirmDeleteModal
        open={Boolean(branchToDelete)}
        itemName={branchToDelete?.company_name ?? ""}
        entityLabel="cabang"
        isLoading={deleteCabangMutation.isPending}
        onConfirm={handleConfirmDelete}
        onCancel={() => setBranchToDelete(null)}
      />
    </DashboardLayout>
  );
}
