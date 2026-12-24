import { Store, ShoppingBag, TrendingDown, Package } from "lucide-react";
import { StatCard } from "../BranchDetailComponents";
import { formatRupiahWithPrefix } from "../../../utils/currency";
import type { BranchTotals } from "../../../api/cabang";

export function BranchOperationalSummary({ today, lowStockCount }: { today: BranchTotals; lowStockCount: number }) {
  const { sales_total, transaction_count, expense_total, expense_count } = today;
  const averageSale = transaction_count > 0 ? Math.round(sales_total / transaction_count) : 0;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Penjualan Hari Ini"
        value={formatRupiahWithPrefix(sales_total)}
        description={`${transaction_count} transaksi`}
        icon={<Store size={18} />}
        iconClass="bg-[#eef0ff] text-[#4e5bd6] border-[#cdd3ff]"
      />
      <StatCard
        label="Transaksi Hari Ini"
        value={String(transaction_count)}
        description={`Rata-rata ${formatRupiahWithPrefix(averageSale)}`}
        icon={<ShoppingBag size={18} />}
        iconClass="bg-[#eef0ff] text-[#4e5bd6] border-[#cdd3ff]"
      />
      <StatCard
        label="Pengeluaran Hari Ini"
        value={formatRupiahWithPrefix(expense_total)}
        description={`${expense_count} pencatatan`}
        icon={<TrendingDown size={18} />}
        iconClass="bg-[#fce9ea] text-[#d1293d] border-[#ffd1b7]"
      />
      <StatCard
        label="Stok Menipis"
        value={`${lowStockCount} produk`}
        description={lowStockCount > 0 ? "Perlu restock segera" : "Semua stok aman"}
        icon={<Package size={18} />}
        iconClass="bg-[#fef6e7] text-[#f59e0b] border-[#fde68a]"
      />
    </div>
  );
}
