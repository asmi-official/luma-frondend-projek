import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import { Download } from "lucide-react";
import { useEffect, useState } from "react";
import CloseIcon from "../../icon/CloseIcon";
import DateTimeInput from "./DateTimeInput";

/** Same limit as the API (MAX_DATE_RANGE_DAYS), so a long range is caught here before any request */
export const MAX_EXPORT_RANGE_DAYS = 90;
const DEFAULT_RANGE_DAYS = 30;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

export type ExportDateRange = {
  /** YYYY-MM-DD */
  startDate: string;
  /** YYYY-MM-DD */
  endDate: string;
};

/** YYYY-MM-DD in the user's local time zone */
function toIsoDate(date: Date) {
  return date.toLocaleDateString("en-CA");
}

function daysAgo(days: number) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return toIsoDate(date);
}

function formatLongDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

type ExportDateRangeModalProps = {
  open: boolean;
  onClose: () => void;
  /** Runs the export; a rejected promise shows its message in the modal */
  onExport: (range: ExportDateRange) => Promise<void>;
  /** e.g. "inventory", shown in the description */
  itemLabel?: string;
};

/**
 * Asks for a start and end date before exporting. The export combines this range with the filters
 * already active on the page, so only that slice of data is requested.
 */
export default function ExportDateRangeModal({
  open,
  onClose,
  onExport,
  itemLabel = "data",
}: ExportDateRangeModalProps) {
  const today = toIsoDate(new Date());
  const [startDate, setStartDate] = useState(daysAgo(DEFAULT_RANGE_DAYS - 1));
  const [endDate, setEndDate] = useState(today);
  const [error, setError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  // Every time the modal opens it starts from the last 30 days
  useEffect(() => {
    if (!open) return;
    setStartDate(daysAgo(DEFAULT_RANGE_DAYS - 1));
    setEndDate(toIsoDate(new Date()));
    setError(null);
  }, [open]);

  const validate = () => {
    if (!startDate || !endDate) return "Tanggal awal dan tanggal akhir wajib diisi";
    if (endDate < startDate) return "Tanggal akhir tidak boleh sebelum tanggal awal";
    const rangeDays =
      Math.round((new Date(`${endDate}T00:00:00`).getTime() - new Date(`${startDate}T00:00:00`).getTime()) / MS_PER_DAY) + 1;
    if (rangeDays > MAX_EXPORT_RANGE_DAYS) return `Rentang tanggal maksimal ${MAX_EXPORT_RANGE_DAYS} hari`;
    return null;
  };

  const handleExport = async () => {
    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setIsExporting(true);
    try {
      await onExport({ startDate, endDate });
      onClose();
    } catch (exportError) {
      setError(exportError instanceof Error && exportError.message ? exportError.message : "Export gagal. Silakan coba lagi.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={isExporting ? undefined : onClose}
      maxWidth={false}
      slotProps={{
        paper: { sx: { borderRadius: "20px", width: "480px", maxWidth: "calc(100vw - 32px)", padding: { xs: 0, sm: "8px" } } },
      }}
    >
      <div className="flex w-full flex-col items-start gap-5 p-4 sm:p-6">
        <div className="flex w-full items-start justify-between">
          <div className="flex items-center gap-3.5">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[#eef2ff] text-[#4e5bd6]">
              <Download size={22} />
            </span>
            <div className="flex flex-col gap-0.5">
              <p className="text-base font-semibold text-[#20242d]">Export Data</p>
              <p className="text-xs text-[#8f99a7]">Pilih rentang tanggal data yang ingin diekspor</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isExporting}
            aria-label="Tutup"
            className="flex size-7 items-center justify-center rounded-lg text-[#8f99a7] hover:bg-[#f0f1f5] hover:text-[#20242d]"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:gap-3">
          <div className="flex w-full min-w-0 flex-col gap-1.5 sm:flex-1">
            <label className="flex items-center gap-1 text-[13px] font-medium text-[#20242d]">
              Tanggal Awal <span className="text-[#a72131]">*</span>
            </label>
            <DateTimeInput
              type="date"
              value={startDate}
              onChange={setStartDate}
              max={endDate || today}
              placeholder="Pilih tanggal awal"
              formatValue={formatLongDate}
              hasError={Boolean(error) && !startDate}
            />
          </div>
          <div className="flex w-full min-w-0 flex-col gap-1.5 sm:flex-1">
            <label className="flex items-center gap-1 text-[13px] font-medium text-[#20242d]">
              Tanggal Akhir <span className="text-[#a72131]">*</span>
            </label>
            <DateTimeInput
              type="date"
              value={endDate}
              onChange={setEndDate}
              min={startDate}
              max={today}
              placeholder="Pilih tanggal akhir"
              formatValue={formatLongDate}
              hasError={Boolean(error) && !endDate}
            />
          </div>
        </div>

        {error && <p className="-mt-2 text-xs text-[#d1293d]">{error}</p>}

        <p className="w-full rounded-lg bg-[#f6f7fe] px-3 py-2.5 text-xs leading-[1.5] text-[#6a7789]">
          Data {itemLabel} yang diekspor mengikuti filter yang sedang aktif, dalam rentang tanggal di atas (maksimal{" "}
          {MAX_EXPORT_RANGE_DAYS} hari).
        </p>

        <div className="flex w-full items-center gap-3 pt-1">
          <Button
            type="button"
            variant="outlined"
            onClick={onClose}
            disabled={isExporting}
            sx={{
              flex: 1,
              height: "44px",
              borderColor: "#4e5bd6",
              color: "#4e5bd6",
              textTransform: "none",
              borderRadius: "12px",
              fontWeight: 600,
              fontSize: "14px",
              "&:hover": { bgcolor: "#f0f1fc", borderColor: "#4e5bd6" },
            }}
          >
            Batal
          </Button>
          <Button
            type="button"
            variant="contained"
            onClick={handleExport}
            disabled={isExporting}
            sx={{
              flex: 1,
              height: "44px",
              bgcolor: "#4e5bd6",
              color: "#fdfeff",
              textTransform: "none",
              borderRadius: "12px",
              fontWeight: 600,
              fontSize: "14px",
              boxShadow: "none",
              "&:hover": { bgcolor: "#3f4bc0", boxShadow: "none" },
            }}
          >
            {isExporting ? "Mengekspor..." : "Export"}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
