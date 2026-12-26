import { Package, ShoppingBag, TrendingDown, type LucideIcon } from "lucide-react";
import type { BranchActivity } from "../../../api/cabang";
import { formatRupiahWithPrefix } from "../../../utils/currency";
import { formatLastUpdated } from "../../../utils/relativeTime";

const ACTIVITY_TYPES: Record<BranchActivity["type"], { label: string; icon: LucideIcon; iconClass: string }> = {
  sale: { label: "Penjualan", icon: ShoppingBag, iconClass: "bg-[#eef0ff] text-[#4e5bd6]" },
  expense: { label: "Pengeluaran", icon: TrendingDown, iconClass: "bg-[#fce9ea] text-[#d1293d]" },
  stock_in: { label: "Stok masuk", icon: Package, iconClass: "bg-[#fef6e7] text-[#f59e0b]" },
};

function ActivityRow({ activity }: { activity: BranchActivity }) {
  const { label, icon: Icon, iconClass } = ACTIVITY_TYPES[activity.type];
  return (
    <li className="flex items-center gap-3 border-t border-[#f0f1f5] py-3">
      <span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${iconClass}`}>
        <Icon size={16} />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-medium wrap-anywhere text-[#20242d]">
          {label} {activity.title}
        </p>
        <p className="truncate text-xs text-[#8f99a7]">
          {[activity.user_name, formatLastUpdated(activity.created_at)].filter(Boolean).join(" · ")}
        </p>
      </div>
      {activity.amount !== null && (
        <p className="shrink-0 text-[13px] font-semibold text-[#20242d]">{formatRupiahWithPrefix(activity.amount)}</p>
      )}
    </li>
  );
}

export function BranchActivityList({ activities }: { activities: BranchActivity[] }) {
  return (
    <section className="flex flex-col gap-4 rounded-xl border border-[#eef0f4] bg-white p-6 shadow-[0_1px_2px_rgba(16,24,40,0.03)]">
      <h2 className="text-base font-semibold text-[#20242d]">Aktivitas Terbaru</h2>
      {activities.length > 0 ? (
        <ul className="flex flex-col">
          {activities.map((activity) => (
            <ActivityRow key={`${activity.type}-${activity.id}`} activity={activity} />
          ))}
        </ul>
      ) : (
        <p className="py-8 text-center text-xs text-[#8f99a7]">Belum ada aktivitas tercatat</p>
      )}
    </section>
  );
}
