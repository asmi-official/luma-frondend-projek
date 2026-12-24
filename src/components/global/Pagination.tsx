import { useIsMobile } from "../../hooks/useIsMobile";
import type { LoadMore } from "../../hooks/usePagedQuery";
import InfiniteScrollTrigger from "./InfiniteScrollTrigger";

type PaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  rangeStart?: number;
  rangeEnd?: number;
  totalItems?: number;
  itemLabel?: string;
  /** From usePagedQuery; leave out when the rows are already in the browser */
  more?: LoadMore;
};

/**
 * Page numbers under a list. On phones and tablets the list grows while scrolling instead: there `onChange` asks for
 * one more page, and the list must show every page up to `page`.
 */
export default function Pagination({
  page,
  totalPages,
  onChange,
  rangeStart,
  rangeEnd,
  totalItems,
  itemLabel = "produk",
  more,
}: PaginationProps) {
  const isMobile = useIsMobile();
  if (isMobile) {
    const hasMore = page < totalPages || Boolean(more?.isLoading || more?.isError);
    return (
      <>
        <InfiniteScrollTrigger hasMore={hasMore} onLoadMore={() => onChange(page + 1)} more={more} />
        {!hasMore && totalPages > 1 && totalItems !== undefined && (
          <p className="w-full text-center text-[13px] text-[#6a7789]">
            Semua {totalItems} {itemLabel} sudah tampil
          </p>
        )}
      </>
    );
  }

  const pages = Array.from({ length: totalPages }, (_, index) => index + 1);

  return (
    <div className="flex w-full flex-col items-center justify-between gap-4 pt-1 sm:flex-row">
      <p className="text-[13px] leading-[normal] whitespace-nowrap text-[#6a7789]">
        {rangeStart !== undefined && rangeEnd !== undefined && totalItems !== undefined
          ? `Menampilkan ${rangeStart}–${rangeEnd} dari ${totalItems} ${itemLabel}`
          : ""}
      </p>

      <div className="flex max-w-full items-center overflow-x-auto rounded-[10px] border border-[#ebedf1] bg-white [&>*]:shrink-0">
        {pages.map((p, i) => (
          <button
            key={p}
            type="button"
            onClick={() => onChange(p)}
            className={`flex items-center justify-center px-3 py-2 text-[12.5px] whitespace-nowrap transition-colors ${
              i > 0 ? "border-l border-[#ebedf1]" : ""
            } ${
              p === page
                ? "bg-[#eff0f3] font-semibold text-[#a6abb4]"
                : "font-medium text-[#4e5bd6] hover:bg-[#f7f8fc]"
            }`}
          >
            {p}
          </button>
        ))}

        {page < totalPages && (
          <button
            type="button"
            onClick={() => onChange(page + 1)}
            className="flex items-center gap-1 border-l border-[#ebedf1] px-3 py-2 text-[12.5px] font-medium text-[#4e5bd6] hover:bg-[#f7f8fc]"
          >
            Next
            <span className="text-[10px]">›</span>
          </button>
        )}
      </div>
    </div>
  );
}
