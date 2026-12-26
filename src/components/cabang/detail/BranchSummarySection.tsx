import { useBranchSummary, type Cabang } from "../../../api/cabang";
import { BranchActivityList } from "./BranchActivityList";
import { BranchFinancialActivity } from "./BranchFinancialActivity";
import { BranchModulesGrid } from "./BranchModulesGrid";
import { BranchOperationalSummary } from "./BranchOperationalSummary";

/** Everything on the branch page that is counted from its sales, expenses and stock */
export function BranchSummarySection({ branch }: { branch: Cabang }) {
  const { data: summary, isError } = useBranchSummary(branch.id);

  if (!summary) {
    return (
      <div className="rounded-xl border border-[#eef0f4] bg-white px-6 py-12 text-center text-sm text-[#8f99a7]">
        {isError ? "Ringkasan cabang gagal dimuat. Silakan coba lagi." : "Memuat ringkasan cabang..."}
      </div>
    );
  }

  return (
    <>
      <BranchOperationalSummary today={summary.today} lowStockCount={summary.low_stock.count} />
      <BranchFinancialActivity month={summary.month} />
      <BranchModulesGrid branchId={branch.id} lowStock={summary.low_stock} />
      <BranchActivityList activities={summary.activities} />
    </>
  );
}
