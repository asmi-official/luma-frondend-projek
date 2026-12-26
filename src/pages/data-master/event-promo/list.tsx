import ListToolbar, { ToolbarSearch } from "../../../components/global/ListToolbar";
import { Eye, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useDeletePromo,
  promoDetailOptions,
  promosOptions,
  useUpdatePromoStatus,
  type Promo,
} from "../../../api/promo";
import PromoDetailDrawer from "../../../components/data-master/event-promo/PromoDetailDrawer";
import PromoCard from "../../../components/data-master/event-promo/PromoCard";
import PromoTableRow from "../../../components/data-master/event-promo/PromoTableRow";
import ConfirmDeleteModal from "../../../components/global/ConfirmDeleteModal";
import BranchPage from "../../../components/global/BranchPage";
import DetailMissingNotice from "../../../components/global/DetailMissingNotice";
import FilterDropdown, {
  type FilterDropdownOption,
} from "../../../components/global/FilterDropdown";
import type { ActionMenuItem } from "../../../components/global/ActionMenu";
import Pagination from "../../../components/global/Pagination";
import ResponsiveList from "../../../components/global/ResponsiveList";
import PageHeader from "../../../components/global/PageHeader";
import { PROMO_STATUSES, type PromoStatus } from "./types";
import { useDetailView } from "../../../hooks/useDetailParam";
import { usePagedQuery } from "../../../hooks/usePagedQuery";
import { usePageSize } from "../../../hooks/usePageSize";

const CREATE_PATH = "/data-master/event-promo/create";

const STATUS_OPTIONS: FilterDropdownOption<PromoStatus>[] = PROMO_STATUSES.map(
  (value) => ({
    value,
    label: value,
  }),
);

export default function EventPromoList() {
  return (
    <BranchPage pageTitle="Promo & Event">
      {(branch) => <EventPromoListContent branchId={branch.id} />}
    </BranchPage>
  );
}

function EventPromoListContent({ branchId }: { branchId: string }) {
  const pageSize = usePageSize();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<PromoStatus | null>(null);
  const [page, setPage] = useState(1);
  const [promoToDelete, setPromoToDelete] = useState<Promo | null>(null);
  const { view: promoToView, setView: setPromoToView, isMissing, dismissMissing } = useDetailView(promoDetailOptions);

  const { data, isLoading, more } = usePagedQuery((page) => promosOptions({
    search: search.trim() || undefined,
    filter: [
      { key: "company_id", operator: "equal", value: branchId },
      ...(status
        ? [{ key: "status" as const, operator: "equal" as const, value: status }]
        : []),
    ],
    sort: "created_at",
    order: "desc",
    page,
    limit: pageSize,
  }), page);

  const promos = data?.data ?? [];

  const deletePromoMutation = useDeletePromo();
  const updatePromoStatusMutation = useUpdatePromoStatus();

  const handleConfirmDelete = () => {
    if (!promoToDelete) return;
    deletePromoMutation.mutate(promoToDelete.id, {
      onSuccess: () => {
        setPromoToDelete(null);
        setPromoToView(null);
      },
    });
  };

  const handleDeactivate = (promo: Promo) => {
    updatePromoStatusMutation.mutate(
      {
        id: promo.id,
        status: "Nonaktif",
        // The API needs the product list on every update, so send the current one unchanged
        products: promo.products.map((product) => ({
          id: product.id,
          promo_discount:
            product.promo_discount === null
              ? null
              : Number(product.promo_discount),
        })),
      },
      {
        // The API returns the promo with its new status, so the open drawer stays in sync
        onSuccess: (response) => setPromoToView(response.data),
      },
    );
  };

  const totalPages = data?.meta.total_pages ?? 1;
  const currentPage = data?.meta.page ?? page;
  const rangeStart =
    promos.length === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const rangeEnd = rangeStart === 0 ? 0 : rangeStart + promos.length - 1;

  const getMenuItems = (promo: Promo): ActionMenuItem[] => [
    { label: "Ubah Promo", icon: <Pencil size={16} />, onClick: () => navigate(`/data-master/event-promo/${promo.id}/update`) },
    { label: "Lihat Detail", icon: <Eye size={16} />, onClick: () => setPromoToView(promo) },
    { label: "Hapus Promo", icon: <Trash2 size={16} />, destructive: true, onClick: () => setPromoToDelete(promo) },
  ];

  return (
    <>
      <div className="flex w-full flex-col gap-5 px-4 pt-4 pb-4 sm:px-7 sm:pt-6">
        <PageHeader
          title="Promo & Event"
          description="Buat dan kelola promo, voucher, serta kampanye diskon"
          actionLabel="Tambah Promo"
          onAction={() => navigate(CREATE_PATH)}
        />

        {isMissing && <DetailMissingNotice onClose={dismissMissing} />}

        <ListToolbar
          search={
            <ToolbarSearch
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Cari nama promo...."
            />
          }
        >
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

        <div className="flex w-full flex-wrap items-center gap-2">
          <p className="text-sm leading-[1.4] font-medium whitespace-nowrap text-[#4e5bd6]">
            {data?.total_promo ?? 0} Promo
          </p>
          <span className="size-[5px] shrink-0 rounded-full bg-[#d0d5dc]" />
          <p className="text-sm leading-[1.4] font-medium whitespace-nowrap text-[#1fa971]">
            {data?.total_aktif ?? 0} Aktif
          </p>
          <span className="size-[5px] shrink-0 rounded-full bg-[#d0d5dc]" />
          <p className="text-sm leading-[1.4] font-medium whitespace-nowrap text-[#8066b5]">
            {data?.total_terjadwal ?? 0} Terjadwal
          </p>
          <span className="size-[5px] shrink-0 rounded-full bg-[#d0d5dc]" />
          <p className="text-sm leading-[1.4] font-medium whitespace-nowrap text-[#268f89]">
            {data?.total_selesai ?? 0} Selesai
          </p>
          <span className="size-[5px] shrink-0 rounded-full bg-[#d0d5dc]" />
          <p className="text-sm leading-[1.4] font-medium whitespace-nowrap text-[#94a3b8]">
            {data?.total_nonaktif ?? 0} Nonaktif
          </p>
        </div>

        <ResponsiveList
          message={
            !isLoading &&
            promos.length === 0 && (
              <p className="py-10 text-center text-sm text-[#8f99a7]">
                Tidak ada promo ditemukan
              </p>
            )
          }
          cards={promos.map((promo) => (
            <PromoCard
              key={promo.id}
              promo={promo}
              menuItems={getMenuItems(promo)}
              onView={() => setPromoToView(promo)}
            />
          ))}
        >
          <div className="flex min-w-[960px] flex-col items-start">
            <div className="flex h-11 w-full items-center border-b border-[#ebedf1] bg-[#fbfcfe]">
              <p className="min-w-0 flex-1 pr-6 pl-4 text-xs leading-[1.4] font-medium text-[#797c81]">
                Promo
              </p>
              <p className="w-[236px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">
                Produk
              </p>
              <p className="w-[136px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">
                Diskon
              </p>
              <p className="w-[196px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">
                Periode
              </p>
              <p className="w-[160px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">
                Status
              </p>
              <p className="w-[84px] shrink-0 text-xs leading-[1.4] font-medium text-[#797c81]">
                Aksi
              </p>
            </div>

            {promos.map((promo, index) => (
              <PromoTableRow
                key={promo.id}
                promo={promo}
                isAlternate={index % 2 === 1}
                menuItems={getMenuItems(promo)}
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
          itemLabel="promo & event"
          more={more}
        />
      </div>

      <PromoDetailDrawer
        promo={promoToView}
        isDeactivating={updatePromoStatusMutation.isPending}
        onClose={() => setPromoToView(null)}
        onDeactivate={() => promoToView && handleDeactivate(promoToView)}
        onEdit={() =>
          promoToView &&
          navigate(`/data-master/event-promo/${promoToView.id}/update`)
        }
      />

      <ConfirmDeleteModal
        open={promoToDelete !== null}
        itemName={promoToDelete?.name ?? ""}
        entityLabel="promo"
        description={
          <>
            <span className="font-medium">{promoToDelete?.name} </span>
            akan dihapus secara permanen. Tindakan ini tidak dapat dibatalkan.
          </>
        }
        onCancel={() => setPromoToDelete(null)}
        isLoading={deletePromoMutation.isPending}
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
