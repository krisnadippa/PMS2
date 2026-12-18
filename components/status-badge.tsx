import { ShowUnitStatus } from "@/lib/types";

const STATUS_STYLES: Record<ShowUnitStatus, string> = {
  Terjadwal: "bg-amber-50 text-amber-700 border-amber-200",
  Selesai: "bg-sky-50 text-sky-700 border-sky-200",
  Deal: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Dibatalkan: "bg-rose-50 text-rose-700 border-rose-200",
};

const DOT_STYLES: Record<ShowUnitStatus, string> = {
  Terjadwal: "bg-amber-500",
  Selesai: "bg-sky-500",
  Deal: "bg-emerald-500",
  Dibatalkan: "bg-rose-500",
};

export function StatusBadge({ status }: { status: ShowUnitStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${STATUS_STYLES[status]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${DOT_STYLES[status]}`} />
      {status}
    </span>
  );
}
