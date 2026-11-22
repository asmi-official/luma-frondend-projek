import StatusBadge from "../data-master/category/StatusBadge";
import { EmployeeActionMenu } from "./EmployeeActionMenu";
import type { Employee } from "../../api/karyawan";

interface EmployeeTableProps {
  employees: Employee[];
  openMenuId: string | null;
  onToggleMenu: (id: string) => void;
  onViewDetail: (employee: Employee) => void;
  onManageAccess: (employee: Employee) => void;
  onDelete: (employee: Employee) => void;
}

const HEADER_CELL = "px-4 py-2.5 text-xs font-medium text-[#797c81]";

const formatLastLogin = (lastLogin: string | null) =>
  lastLogin
    ? new Intl.DateTimeFormat("id-ID", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(lastLogin))
    : "Belum pernah login";

export function EmployeeTable({
  employees,
  openMenuId,
  onToggleMenu,
  onViewDetail,
  onManageAccess,
  onDelete,
}: EmployeeTableProps) {
  return (
    <div className="w-full overflow-x-auto rounded-xl border border-[#ebedf1] bg-white">
      <div className="flex min-w-[960px] flex-col items-start">
        <div className="flex w-full items-center border-b border-[#ebedf1] bg-[#fafafb]">
          <p className={`min-w-0 flex-1 ${HEADER_CELL}`}>Karyawan</p>
          <p className={`w-[220px] shrink-0 ${HEADER_CELL}`}>Email</p>
          <p className={`w-[120px] shrink-0 ${HEADER_CELL}`}>Role</p>
          <p className={`w-[150px] shrink-0 ${HEADER_CELL}`}>Cabang</p>
          <p className={`w-[110px] shrink-0 ${HEADER_CELL}`}>Status</p>
          <p className={`w-[160px] shrink-0 ${HEADER_CELL}`}>Terakhir Login</p>
          <p className={`w-[56px] shrink-0 text-right ${HEADER_CELL}`}>Aksi</p>
        </div>

        {employees.map((employee, index) => (
          <div
            key={employee.id}
            className={`flex w-full items-center ${index % 2 === 1 ? "bg-[#fafafb]" : "bg-white"}`}
          >
            <button
              type="button"
              onClick={() => onViewDetail(employee)}
              className="flex min-w-0 flex-1 flex-col items-start py-3 pr-2 pl-4 text-left leading-[1.4]"
            >
              <span className="max-w-full truncate text-sm font-medium text-[#20242d] hover:text-[#4e5bd6]">
                {employee.name}
              </span>
              <span className="max-w-full truncate text-xs text-[#8f99a7]">{employee.employeeId}</span>
            </button>

            <p className="w-[220px] shrink-0 truncate px-4 py-3 text-sm leading-[1.4] text-[#6a7789]">
              {employee.email}
            </p>

            <p className="w-[120px] shrink-0 truncate px-4 py-3 text-sm leading-[1.4] font-medium text-[#20242d]">
              {employee.role}
            </p>

            <p className="w-[150px] shrink-0 truncate px-4 py-3 text-sm leading-[1.4] text-[#6a7789]">
              {employee.branch ?? "-"}
            </p>

            <div className="flex w-[110px] shrink-0 items-center px-4 py-3">
              <StatusBadge active={employee.active} />
            </div>

            <p className="w-[160px] shrink-0 truncate px-4 py-3 text-sm leading-[1.4] text-[#8f99a7]">
              {formatLastLogin(employee.lastLogin)}
            </p>

            <div className="flex w-[56px] shrink-0 items-center justify-end px-4 py-3">
              <EmployeeActionMenu
                employee={employee}
                isOpen={openMenuId === employee.id}
                onToggle={() => onToggleMenu(employee.id)}
                onViewDetail={() => onViewDetail(employee)}
                onManageAccess={() => onManageAccess(employee)}
                onDelete={() => onDelete(employee)}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
