type PaginationProps = {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  rangeStart?: number;
  rangeEnd?: number;
  totalItems?: number;
  itemLabel?: string;
};

export default function Pagination({
  page,
  totalPages,
  onChange,
  rangeStart,
  rangeEnd,
  totalItems,
  itemLabel = "produk",
}: PaginationProps) {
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
