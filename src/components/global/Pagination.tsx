import { useState, type FormEvent } from "react";
import { useIsMobile } from "../../hooks/useIsMobile";
import type { LoadMore } from "../../hooks/usePagedQuery";
import { PAGE_SIZES, usePageSize, usePageSizeStore, type PageSize } from "../../hooks/usePageSize";
import { pageNumbers } from "../../lib/pageNumbers";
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
 * Rows per page (usePageSize) and page numbers under a list. On phones the list grows while scrolling instead:
 * there `onChange` asks for one more page, and the list must show every page up to `page`.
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
  const pageSize = usePageSize();
  const setPageSize = usePageSizeStore((state) => state.setPageSize);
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

  return (
    <div className="flex w-full flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-1 text-[13px] text-[#6a7789]">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <label className="flex items-center gap-2 whitespace-nowrap">
          Baris per halaman
          <select
            value={pageSize}
            onChange={(event) => {
              setPageSize(Number(event.target.value) as PageSize);
              onChange(1);
            }}
            className="h-9 rounded-[10px] border border-[#ebedf1] bg-white px-2 font-medium text-[#20242d]"
          >
            {PAGE_SIZES.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </label>
        {rangeStart !== undefined && rangeEnd !== undefined && totalItems !== undefined && (
          <p className="whitespace-nowrap">
            Menampilkan {rangeStart}–{rangeEnd} dari {totalItems} {itemLabel}
          </p>
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center gap-3">
          <nav
            aria-label="Halaman"
            className="flex items-center overflow-hidden rounded-[10px] border border-[#ebedf1] bg-white [&>*+*]:border-l [&>*+*]:border-[#ebedf1]"
          >
            <button type="button" aria-label="Halaman sebelumnya" disabled={page <= 1} onClick={() => onChange(page - 1)} className={STEP_CLASS}>
              ‹
            </button>
            {pageNumbers(page, totalPages).map((number, index) =>
              number === null ? (
                <span key={`gap-${index}`} className="px-2 py-2 text-[12.5px]">
                  …
                </span>
              ) : (
                <button
                  key={number}
                  type="button"
                  aria-current={number === page ? "page" : undefined}
                  onClick={() => onChange(number)}
                  className={`min-w-9 px-2.5 py-2 text-[12.5px] transition-colors ${
                    number === page ? "bg-[#eff0f3] font-semibold text-[#a6abb4]" : "font-medium text-[#4e5bd6] hover:bg-[#f7f8fc]"
                  }`}
                >
                  {number}
                </button>
              ),
            )}
            <button type="button" aria-label="Halaman berikutnya" disabled={page >= totalPages} onClick={() => onChange(page + 1)} className={STEP_CLASS}>
              ›
            </button>
          </nav>
          {totalPages > 7 && <PageJump totalPages={totalPages} onChange={onChange} />}
        </div>
      )}
    </div>
  );
}

const STEP_CLASS =
  "min-w-9 px-2.5 py-2 text-[12.5px] font-medium text-[#4e5bd6] hover:bg-[#f7f8fc] disabled:text-[#c5cad3] disabled:hover:bg-white";

/** Goes straight to a page that has no button of its own */
function PageJump({ totalPages, onChange }: Pick<PaginationProps, "totalPages" | "onChange">) {
  const [value, setValue] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const page = Number(value);
    if (page) onChange(Math.min(page, totalPages));
    setValue("");
  };

  return (
    <form onSubmit={submit} className="flex items-center gap-2 whitespace-nowrap">
      <label className="flex items-center gap-2">
        Ke halaman
        <input
          inputMode="numeric"
          value={value}
          onChange={(event) => setValue(event.target.value.replace(/\D/g, ""))}
          className="h-9 w-14 rounded-[10px] border border-[#ebedf1] bg-white px-2 text-center text-[#20242d]"
        />
      </label>
      <button type="submit" className="h-9 rounded-[10px] border border-[#ebedf1] bg-white px-3 font-medium text-[#4e5bd6] hover:bg-[#f7f8fc]">
        Buka
      </button>
    </form>
  );
}
