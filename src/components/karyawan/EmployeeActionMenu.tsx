import ShieldIcon from "../../icon/ShieldIcon";
import type { ActionMenuItem } from "../global/ActionMenu";
import RowActionMenu from "../global/RowActionMenu";
import type { Employee } from "../../api/karyawan";
import DynamicLucideIcon from "../../icon/DynamicLucideIcon";

type EmployeeActionMenuProps = {
  employee: Employee;
  onViewDetail: () => void;
  onManageAccess: () => void;
  onDelete: () => void;
};

export function EmployeeActionMenu({
  employee,
  onViewDetail,
  onManageAccess,
  onDelete,
}: EmployeeActionMenuProps) {
  const items: ActionMenuItem[] = [
    {
      label: "Lihat Detail",
      icon: <DynamicLucideIcon name="eye" size={16} />,
      onClick: onViewDetail,
    },
    {
      label: "Kelola Akses",
      icon: <ShieldIcon size={16} />,
      onClick: onManageAccess,
    },
    {
      label: "Hapus Karyawan",
      icon: <DynamicLucideIcon name="trash-2" size={16} />,
      onClick: onDelete,
      destructive: true,
    },
  ];

  return <RowActionMenu items={items} ariaLabel={`Aksi untuk ${employee.name}`} />;
}
