import type { Cabang } from "../../api/cabang";
import type { ActionMenuItem } from "../global/ActionMenu";
import RowActionMenu from "../global/RowActionMenu";
import { Eye, Pencil, QrCode, Trash2 } from "lucide-react";

interface BranchActionMenuProps {
  branch: Cabang;
  canManage: boolean;
  onViewDetail: () => void;
  onShowQr: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function BranchActionMenu({
  branch,
  canManage,
  onViewDetail,
  onShowQr,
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
      label: "QR Code Menu",
      icon: <QrCode size={16} />,
      onClick: onShowQr,
    },
    ...(canManage ? [{
      label: "Ubah Cabang",
      icon: <Pencil size={16} />,
      onClick: onEdit,
    }] : []),
    // The head office cannot be deleted: new branches are attached to it
    ...(canManage && branch.company_cabang ? [{
      label: "Hapus Cabang",
      icon: <Trash2 size={16} />,
      onClick: onDelete,
      destructive: true,
    }] : []),
  ];

  return <RowActionMenu items={items} ariaLabel={`Aksi untuk ${branch.company_name}`} />;
}
