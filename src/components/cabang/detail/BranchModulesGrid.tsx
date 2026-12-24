import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { ShoppingBag, TrendingDown, Package, type LucideIcon } from "lucide-react";
import { useNavigate } from "react-router-dom";
import type { BranchSummary } from "../../../api/cabang";
import { purchasesOptions } from "../../../api/purchase";
import { transactionsOptions } from "../../../api/transaction";
import { useAccess } from "../../../hooks/useAccess";
import { canOpenMenu, routeByLabel } from "../../../lib/menuAccess";
import { getPurchaseTotal } from "../../../pages/pengeluaran/types";
import { summarizeLines, TRANSACTION_STATUS_LABELS } from "../../../pages/riwayat-transaksi/types";
import { useBranchStore } from "../../../store/branchStore";
import { formatRupiahWithPrefix } from "../../../utils/currency";
import { formatLastUpdated } from "../../../utils/relativeTime";
import TextLink from "../../global/TextLink";
import { formatShortDate } from "../../pengeluaran/formatShortDate";

const RECENT_ITEMS = 5;

type ModuleRow = { id: string; title: string; detail: string; value: string };

type ModuleCardProps = {
  title: string;
  icon: LucideIcon;
  iconClass: string;
  /** undefined until loaded */
  rows: ModuleRow[] | undefined;
  isError?: boolean;
  emptyText: string;
  onOpen?: () => void;
};

function ModuleCard({ title, icon: Icon, iconClass, rows, isError, emptyText, onOpen }: ModuleCardProps) {
  let content: ReactNode;
  if (rows?.length) {
    content = (
      <ul className="mt-3 flex flex-col">
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between gap-3 border-t border-[#f0f1f5] py-2.5">
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium text-[#20242d]">{row.title}</p>
              <p className="truncate text-xs text-[#8f99a7]">{row.detail}</p>
            </div>
            <p className="shrink-0 text-[13px] font-semibold text-[#20242d]">{row.value}</p>
          </li>
        ))}
      </ul>
    );
  } else {
    const loadingText = isError ? "Data gagal dimuat. Silakan coba lagi." : "Memuat...";
    content = <p className="py-10 text-center text-xs text-[#8f99a7]">{rows ? emptyText : loadingText}</p>;
  }

  return (
    <div className="min-w-0 rounded-xl border border-[#eef0f4] bg-white p-5 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${iconClass}`}>
            <Icon size={16} />
          </span>
          <h3 className="truncate text-sm font-semibold text-[#20242d]">{title}</h3>
        </div>
        {onOpen && <TextLink onClick={onOpen}>Lihat Semua</TextLink>}
      </div>
      {content}
    </div>
  );
}

/** The latest records of the branch. Sales and expenses only show to users who may open those menus. */
export function BranchModulesGrid({ branchId, lowStock }: { branchId: string; lowStock: BranchSummary["low_stock"] }) {
  const navigate = useNavigate();
  const setBranchId = useBranchStore((state) => state.setBranchId);
  const { menus, isLoading } = useAccess();
  const canOpen = (label: string) => !isLoading && canOpenMenu(menus, label);

  // The list pages follow the branch picked in the sidebar, so it moves to this branch as well
  const openMenu = (label: string) => () => {
    setBranchId(branchId);
    navigate(routeByLabel[label]);
  };

  const branchFilter = { key: "company_id" as const, operator: "equal" as const, value: branchId };
  const sales = useQuery({
    ...transactionsOptions({ filter: [branchFilter], sort: "created_at", order: "desc", limit: RECENT_ITEMS }),
    enabled: canOpen("Riwayat Transaksi"),
  });
  const expenses = useQuery({
    ...purchasesOptions({ filter: [branchFilter], sort: "purchase_date", order: "desc", limit: RECENT_ITEMS }),
    enabled: canOpen("Pengeluaran"),
  });

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      {canOpen("Riwayat Transaksi") && (
        <ModuleCard
          title="Transaksi"
          icon={ShoppingBag}
          iconClass="bg-[#eef0ff] text-[#4e5bd6]"
          rows={sales.data?.data.map((sale) => ({
            id: sale.id,
            title: summarizeLines(sale.lines),
            detail: `${TRANSACTION_STATUS_LABELS[sale.status]} · ${formatLastUpdated(sale.date)}`,
            value: formatRupiahWithPrefix(sale.total),
          }))}
          isError={sales.isError}
          emptyText="Belum ada data transaksi"
          onOpen={openMenu("Riwayat Transaksi")}
        />
      )}
      {canOpen("Pengeluaran") && (
        <ModuleCard
          title="Pengeluaran"
          icon={TrendingDown}
          iconClass="bg-[#fce9ea] text-[#d1293d]"
          rows={expenses.data?.data.map((purchase) => ({
            id: purchase.id,
            title: purchase.items.map((item) => item.item_name).join(", ") || purchase.purchase_number,
            detail: `${purchase.status} · ${formatShortDate(purchase.purchase_date)}`,
            value: formatRupiahWithPrefix(getPurchaseTotal(purchase)),
          }))}
          isError={expenses.isError}
          emptyText="Belum ada data pengeluaran"
          onOpen={openMenu("Pengeluaran")}
        />
      )}
      <ModuleCard
        title="Stok Menipis"
        icon={Package}
        iconClass="bg-[#fef6e7] text-[#f59e0b]"
        rows={lowStock.items.map((product) => ({
          id: product.id,
          title: product.name,
          detail: product.stock === 0 ? "Stok habis" : "Perlu restock",
          value: `${product.stock} ${product.unit}`,
        }))}
        emptyText="Tidak ada stok yang menipis"
        onOpen={canOpen("Produk") ? openMenu("Produk") : undefined}
      />
    </div>
  );
}
