import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import EllipsisVerticalIcon from "../../icon/EllipsisVerticalIcon";

export type ActionMenuItem = {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  destructive?: boolean;
};

type ActionMenuProps = {
  isOpen: boolean;
  onToggle: () => void;
  items: ActionMenuItem[];
  ariaLabel?: string;
};

const MENU_WIDTH = 200;
const MENU_GAP = 4;
const VIEWPORT_MARGIN = 8;

/**
 * Row action menu. The menu is rendered in a portal with fixed positioning so a table's
 * overflow (e.g. horizontal scroll) can never clip it, and it opens upwards near the bottom
 * of the screen.
 */
export default function ActionMenu({
  isOpen,
  onToggle,
  items,
  ariaLabel = "Menu Aksi",
}: ActionMenuProps) {
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    if (!isOpen) {
      setPosition(null);
      return;
    }

    const updatePosition = () => {
      const triggerRect = triggerRef.current?.getBoundingClientRect();
      if (!triggerRect) return;

      const menuHeight = menuRef.current?.offsetHeight ?? 0;
      const fitsBelow =
        triggerRect.bottom + MENU_GAP + menuHeight <= window.innerHeight - VIEWPORT_MARGIN;

      setPosition({
        top: fitsBelow
          ? triggerRect.bottom + MENU_GAP
          : Math.max(VIEWPORT_MARGIN, triggerRect.top - MENU_GAP - menuHeight),
        left: Math.max(VIEWPORT_MARGIN, triggerRect.right - MENU_WIDTH),
      });
    };

    updatePosition();
    window.addEventListener("scroll", updatePosition, true);
    window.addEventListener("resize", updatePosition);
    return () => {
      window.removeEventListener("scroll", updatePosition, true);
      window.removeEventListener("resize", updatePosition);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (menuRef.current?.contains(target) || triggerRef.current?.contains(target)) return;
      onToggle();
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onToggle]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={onToggle}
        // The ::before only widens the touch area; the button keeps its size in the table
        className="relative flex size-6 items-center justify-center rounded-md text-[#8f99a7] before:absolute before:-inset-2 before:content-[''] hover:bg-[#f0f1f5]"
      >
        <EllipsisVerticalIcon size={18} />
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={menuRef}
            role="menu"
            style={{
              top: position?.top ?? 0,
              left: position?.left ?? 0,
              width: MENU_WIDTH,
              // Hidden for the first frame, until the menu has been measured and placed
              visibility: position ? "visible" : "hidden",
            }}
            className="fixed z-[1300] flex flex-col items-start gap-0.5 rounded-xl border border-[#eceef0] bg-white p-2 shadow-lg"
          >
            {items.map((item) => (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                onClick={() => {
                  onToggle();
                  item.onClick();
                }}
                className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left hover:bg-[#f7f8fc]"
              >
                <span
                  className={`flex shrink-0 items-center ${
                    item.destructive ? "text-[#d1293d]" : "text-[#20242d]"
                  }`}
                >
                  {item.icon}
                </span>
                <span
                  className={`text-[13px] whitespace-nowrap ${
                    item.destructive ? "text-[#d1293d]" : "text-[#20242d]"
                  }`}
                >
                  {item.label}
                </span>
              </button>
            ))}
          </div>,
          document.body,
        )}
    </>
  );
}
