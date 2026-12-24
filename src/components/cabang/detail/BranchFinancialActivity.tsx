import { ArrowUpRight, ArrowDownRight, Wallet, type LucideIcon } from "lucide-react";
import type { BranchTotals } from "../../../api/cabang";
import { formatRupiahWithPrefix } from "../../../utils/currency";

function CashFlowCard({ label, amount, icon: Icon, iconClass }: { label: string; amount: number; icon: LucideIcon; iconClass: string }) {
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[#eef0f4] bg-[#fafafa] p-4">
      <div className={`flex items-center gap-2 ${iconClass}`}>
        <Icon size={16} />
        <span className="text-xs font-medium text-[#7e8999]">{label}</span>
      </div>
      <p className={`text-xl font-bold ${amount < 0 ? "text-[#d1293d]" : "text-[#20242d]"}`}>
        {amount < 0 && "-"}
        {formatRupiahWithPrefix(Math.abs(amount))}
      </p>
    </div>
  );
}

export function BranchFinancialActivity({ month }: { month: BranchTotals }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-[#eef0f4] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-[#20242d]">
          Aktivitas Keuangan
        </h2>
        <p className="text-xs text-[#7e8999]">
          Ringkasan arus kas cabang ini bulan berjalan.
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <CashFlowCard label="Pemasukan" amount={month.sales_total} icon={ArrowUpRight} iconClass="text-[#36b985]" />
        <CashFlowCard label="Pengeluaran" amount={month.expense_total} icon={ArrowDownRight} iconClass="text-[#d1293d]" />
        <CashFlowCard label="Arus Bersih" amount={month.sales_total - month.expense_total} icon={Wallet} iconClass="text-[#4e5bd6]" />
      </div>
    </section>
  );
}
