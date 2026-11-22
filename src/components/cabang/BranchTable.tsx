import type { Cabang } from "../../api/cabang";
import { formatRupiahWithPrefix } from "../../utils/currency";
import { BranchActionMenu } from "./BranchActionMenu";
import { HeadOfficeBadge } from "./HeadOfficeBadge";
import { formatOperationalHours } from "./operationalHours";

interface BranchTableProps {
  isLoading: boolean;
  isError: boolean;
  branches: Cabang[];
  openMenuId: string | null;
  onToggleMenu: (id: string) => void;
  onViewDetail: (id: string) => void;
  onEditBranch: (id: string) => void;
  onDeleteBranch: (branch: Cabang) => void;
}

const HEADER_CELL = "px-4 py-2.5 text-xs font-medium text-[#797c81]";

export function BranchTable({
  isLoading,
  isError,
  branches,
  openMenuId,
  onToggleMenu,
  onViewDetail,
  onEditBranch,
  onDeleteBranch,
}: BranchTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#ebedf1] bg-white">
      <div className="flex min-w-[960px] flex-col items-start">
        <div className="flex w-full items-center border-b border-[#ebedf1] bg-[#fafafb]">
          <p className={`min-w-0 flex-1 ${HEADER_CELL}`}>Cabang</p>
          <p className={`w-[260px] shrink-0 ${HEADER_CELL}`}>Alamat</p>
          <p className={`w-[140px] shrink-0 ${HEADER_CELL}`}>Jam Operasional</p>
          <p className={`w-[130px] shrink-0 ${HEADER_CELL}`}>Penjualan</p>
          <p className={`w-[100px] shrink-0 ${HEADER_CELL}`}>Transaksi</p>
          <p className={`w-[130px] shrink-0 ${HEADER_CELL}`}>Pengeluaran</p>
          <p className={`w-[56px] shrink-0 text-right ${HEADER_CELL}`}>Aksi</p>
        </div>

        {isLoading && (
          <p className="w-full py-10 text-center text-sm text-[#8f99a7]">Memuat data cabang...</p>
        )}

        {isError && (
          <p className="w-full py-10 text-center text-sm text-[#8f99a7]">
            Data cabang gagal dimuat. Silakan coba lagi.
          </p>
        )}

        {!isLoading &&
          !isError &&
          branches.map((branch, index) => (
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

              <p
                className="w-[260px] shrink-0 truncate px-4 py-3 text-sm leading-[1.4] text-[#6a7789]"
                title={branch.address ?? undefined}
              >
                {branch.address || "-"}
              </p>

              <p className="w-[140px] shrink-0 px-4 py-3 text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">
                {formatOperationalHours(branch.open_time, branch.close_time)}
              </p>

              <p className="w-[130px] shrink-0 px-4 py-3 text-sm leading-[1.4] font-medium whitespace-nowrap text-[#20242d]">
                {formatRupiahWithPrefix(branch.sales_total ?? 0)}
              </p>

              <p className="w-[100px] shrink-0 px-4 py-3 text-sm leading-[1.4] whitespace-nowrap text-[#6a7789]">
                {branch.transaction_count ?? 0}
              </p>

              <p className="w-[130px] shrink-0 px-4 py-3 text-sm leading-[1.4] font-medium whitespace-nowrap text-[#d1293d]">
                {formatRupiahWithPrefix(branch.expense_total ?? 0)}
              </p>

              <div className="flex w-[56px] shrink-0 items-center justify-end px-4 py-3">
                <BranchActionMenu
                  branch={branch}
                  isOpen={openMenuId === branch.id}
                  onToggle={() => onToggleMenu(branch.id)}
                  onViewDetail={() => onViewDetail(branch.id)}
                  onEdit={() => onEditBranch(branch.id)}
                  onDelete={() => onDeleteBranch(branch)}
                />
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}
