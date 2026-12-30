import Button from "@mui/material/Button";
import type { ReactNode } from "react";
import PlusIcon from "../../icon/PlusIcon";

const TAILWIND_MD = "@media (min-width: 768px)";

type PageHeaderProps = {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  actionIcon?: ReactNode;
  /** A label short enough to stay readable on phones too */
  isLabelShown?: boolean;
  children?: ReactNode;
};

/**
 * Page title, description and the main "create" button.
 * The button stays on the title row at every width; on phones it shrinks to its icon (the label stays as aria-label).
 */
export default function PageHeader({
  title,
  description,
  actionLabel,
  onAction,
  actionIcon = <PlusIcon size={18} className="text-[#fdfeff]" />,
  isLabelShown = false,
  children,
}: PageHeaderProps) {
  return (
    <div className="flex w-full items-start justify-between gap-3 sm:items-center">
      <div className="flex min-w-0 flex-col gap-1">
        <h1 className="truncate text-xl leading-[1.2] font-semibold text-[#20242d] sm:text-2xl">
          {title}
        </h1>
        <p className="text-xs leading-[1.4] text-[#6a7789] sm:text-sm">
          {description}
        </p>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {children}
        {actionLabel && onAction && (
          <Button
            type="button"
            variant="contained"
            onClick={onAction}
            startIcon={actionIcon}
            aria-label={actionLabel}
            title={actionLabel}
            sx={{
              height: "40px",
              // Phones: a square icon button
              minWidth: "40px",
              px: isLabelShown ? "14px" : 0,
              bgcolor: "#4e5bd6",
              color: "#fdfeff",
              textTransform: "none",
              borderRadius: "8px",
              fontWeight: 600,
              boxShadow: "none",
              "& .MuiButton-startIcon": { ml: 0, mr: isLabelShown ? "6px" : 0 },
              // From Tailwind's md (768px) — where the label appears — icon + label with MUI's own icon margins.
              // MUI's own `md` is 900px, so its breakpoint keys would leave the label without padding on tablets
              [TAILWIND_MD]: { minWidth: "64px", px: "16px", "& .MuiButton-startIcon": { ml: "-4px", mr: "8px" } },
              "&:hover": { bgcolor: "#3f4bc0", boxShadow: "none" },
            }}
          >
            <span className={`whitespace-nowrap ${isLabelShown ? "" : "hidden md:inline"}`}>{actionLabel}</span>
          </Button>
        )}
      </div>
    </div>
  );
}
