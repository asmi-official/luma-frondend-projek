import type { ReactNode } from "react";
import { useBusinessTypes } from "../../api/businessType";
import type { BranchTotals, Cabang } from "../../api/cabang";
import { formatRupiahWithPrefix } from "../../utils/currency";
import RecordCard from "../global/RecordCard";
import ResponsiveList from "../global/ResponsiveList";
import { BranchActionMenu } from "./BranchActionMenu";
import { HeadOfficeBadge } from "./HeadOfficeBadge";
import { formatOperationalHours } from "./operationalHours";

interface BranchTableProps {
  isLoading: boolean;
  isError: boolean;
  branches: Cabang[];
  /** Today's figures; undefined until they are loaded */
  totals?: BranchTotals[];
  /** Only the owner may change or delete a branch */
  canManage: boolean;
  onViewDetail: (id: string) => void;
  onShowQr: (branch: Cabang) => void;
  onEditBranch: (id: string) => void;
  onDeleteBranch: (branch: Cabang) => void;
}

const HEADER_CELL = "px-4 py-2.5 text-xs font-medium text-[#797c81]";

export function BranchTable({
  isLoading,
  isError,
  branches,
  totals,
  canManage,
  onViewDetail,
  onShowQr,
  onEditBranch,
  onDeleteBranch,
}: BranchTableProps) {
  const totalsByBranch = new Map(totals?.map((row) => [row.company_id, row]));
  const formatAmount = (amount: number | undefined) => (amount === undefined ? "-" : formatRupiahWithPrefix(amount));

  const { businessTypes } = useBusinessTypes();
  const businessTypeNames = new Map(businessTypes.map((type) => [type.id, type.value_param]));

  let message: ReactNode = null;
  if (isLoading) {
    message = <p className="py-10 text-center text-sm text-[#8f99a7]">Memuat data cabang...</p>;
  } else if (isError) {
    message = (
      <p className="py-10 text-center text-sm text-[#8f99a7]">Data cabang gagal dimuat. Silakan coba lagi.</p>
    );
  }

  return (
    <ResponsiveList
      message={message}
      cards={branches.map((branch) => (
        <RecordCard
          key={branch.id}
          title={branch.company_name}
          subtitle={branch.company_code}
          badges={!branch.company_cabang && <HeadOfficeBadge />}
          fields={[
            { label: "Penjualan Hari Ini", value: formatAmount(totalsByBranch.get(branch.id)?.sales_total) },
            {
              label: "Pengeluaran Hari Ini",
              value: <span className="text-[#d1293d]">{formatAmount(totalsByBranch.get(branch.id)?.expense_total)}</span>,
            },
            { label: "Transaksi Hari Ini", value: totalsByBranch.get(branch.id)?.transaction_count ?? "-" },
            { label: "Jam Operasional", value: formatOperationalHours(branch.open_time, branch.close_time) },
            { label: "Jenis Usaha", value: businessTypeNames.get(branch.business_type_id) ?? "-", isWide: true },
            { label: "Alamat", value: branch.address || "-", isWide: true },
          ]}
          menu={
            <BranchActionMenu
              branch={branch}
              canManage={canManage}
              onViewDetail={() => onViewDetail(branch.id)}
              onShowQr={() => onShowQr(branch)}
              onEdit={() => onEditBranch(branch.id)}
              onDelete={() => onDeleteBranch(branch)}
            />
          }
          onView={() => onViewDetail(branch.id)}
        />
      ))}
    >
      <div className="flex min-w-[1090px] flex-col items-start">
        <div className="flex w-full items-center border-b border-[#ebedf1] bg-[#fafafb]">
          <p className={`min-w-0 flex-1 ${HEADER_CELL}`}>Cabang</p>
          <p className={`w-[120px] shrink-0 ${HEADER_CELL}`}>Jenis Usaha</p>
          <p className={`w-[160px] shrink-0 ${HEADER_CELL}`}>Alamat</p>
          <p className={`w-[130px] shrink-0 ${HEADER_CELL}`}>Jam Operasional</p>
          <p className={`w-[148px] shrink-0 ${HEADER_CELL}`}>Penjualan Hari Ini</p>
          <p className={`w-[134px] shrink-0 ${HEADER_CELL}`}>Transaksi Hari Ini</p>
          <p className={`w-[148px] shrink-0 ${HEADER_CELL}`}>Pengeluaran Hari Ini</p>
          <p className={`w-[56px] shrink-0 text-right ${HEADER_CELL}`}>Aksi</p>
        </div>

        {branches.map((branch, index) => (
            <div
              key={branch.id}
              className={`flex w-full items-center ${index % 2 === 1 ? "bg-[#fafafb]" : "bg-white"}`}
            >
              <button
                type="button"
                onClick={() => onViewDetail(branch.id)}
                className="flex min-w-0 flex-1 flex-col items-start py-3 pr-2 pl-4 text-left leading-[1.4]"
              >
                <span className="flex max-w-full items-center gap-2">
                  <span className="truncate text-sm font-medium text-[#20242d] hover:text-[#4e5bd6]">
                    {branch.company_name}
                  </span>
                  {!branch.company_cabang && <HeadOfficeBadge />}
                </span>
                <span className="max-w-full truncate text-xs text-[#8f99a7]">{branch.company_code}</span>
              </button>

              <p className="w-[120px] shrink-0 px-4 py-3 text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">
                {businessTypeNames.get(branch.business_type_id) ?? "-"}
              </p>

              <p
                className="w-[160px] shrink-0 truncate px-4 py-3 text-sm leading-[1.4] text-[#6a7789]"
                title={branch.address ?? undefined}
              >
                {branch.address || "-"}
              </p>

              <p className="w-[130px] shrink-0 px-4 py-3 text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">
                {formatOperationalHours(branch.open_time, branch.close_time)}
              </p>

              <p className="w-[148px] shrink-0 px-4 py-3 text-sm leading-[1.4] font-medium whitespace-nowrap text-[#20242d]">
                {formatAmount(totalsByBranch.get(branch.id)?.sales_total)}
              </p>

              <p className="w-[134px] shrink-0 px-4 py-3 text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">
                {totalsByBranch.get(branch.id)?.transaction_count ?? "-"}
              </p>

              <p className="w-[148px] shrink-0 px-4 py-3 text-sm leading-[1.4] font-medium whitespace-nowrap text-[#d1293d]">
                {formatAmount(totalsByBranch.get(branch.id)?.expense_total)}
              </p>

              <div className="flex w-[56px] shrink-0 items-center justify-end px-4 py-3">
                <BranchActionMenu
                  branch={branch}
                  canManage={canManage}
                  onViewDetail={() => onViewDetail(branch.id)}
                  onShowQr={() => onShowQr(branch)}
                  onEdit={() => onEditBranch(branch.id)}
                  onDelete={() => onDeleteBranch(branch)}
                />
              </div>
            </div>
          ))}
      </div>
    </ResponsiveList>
  );
}
