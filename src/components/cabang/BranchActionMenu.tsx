import type { Cabang } from "../../api/cabang";
import ActionMenu, { type ActionMenuItem } from "../global/ActionMenu";
import { Eye, Pencil, Trash2 } from "lucide-react";

interface BranchActionMenuProps {
  branch: Cabang;
  isOpen: boolean;
  onToggle: () => void;
  onViewDetail: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function BranchActionMenu({
  branch,
  isOpen,
  onToggle,
  onViewDetail,
  onEdit,
  onDelete,
}: BranchActionMenuProps) {
  const items: ActionMenuItem[] = [
    {
      label: "Lihat Detail",
      icon: <Eye size={16} />,
      onClick: onViewDetail,
    },
    {
      label: "Ubah Cabang",
      icon: <Pencil size={16} />,
      onClick: onEdit,
    },
    // The head office cannot be deleted: new branches are attached to it
    ...(branch.company_cabang ? [{
      label: "Hapus Cabang",
      icon: <Trash2 size={16} />,
      onClick: onDelete,
      destructive: true,
    }] : []),
  ];

  return (
    <ActionMenu
      isOpen={isOpen}
      onToggle={onToggle}
      items={items}
      ariaLabel={`Aksi untuk ${branch.company_name}`}
    />
  );
}
