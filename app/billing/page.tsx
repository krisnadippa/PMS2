import Link from "next/link";
import { Receipt, ArrowLeft, CheckCircle2, Clock } from "lucide-react";

const SAMPLE_INVOICES = [
  {
    id: "INV-2026-101",
    tenant: "Clarissa Wijaya",
    unit: "FHL-03 • Unit 08B (2 BR)",
    periode: "Desember 2026",
    nominal: "Rp 8.500.000",
    status: "Lunas",
  },
  {
    id: "INV-2026-102",
    tenant: "Bagas Prakoso",
    unit: "FHL-01 • Unit 12A (1 BR)",
    periode: "Desember 2026",
    nominal: "Rp 5.500.000",
    status: "Menunggu Pembayaran",
  },
  {
    id: "INV-2026-103",
    tenant: "Michelle Tan",
    unit: "FHL-02 • Unit 03C (Studio)",
    periode: "Desember 2026",
    nominal: "Rp 4.200.000",
    status: "Menunggu Pembayaran",
  },
];

export default function BillingPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-amber-50 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Penagihan & Invoice Sewa
          </h1>
          <p className="text-sm text-slate-500">
            Ringkasan tagihan sewa apartemen FamilHaus Living.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center gap-2">
          <Receipt className="w-5 h-5 text-orange-500" />
          <h2 className="text-base font-bold text-slate-900">
            Daftar Tagihan Aktif
          </h2>
        </div>
        <div className="divide-y divide-slate-100">
          {SAMPLE_INVOICES.map((inv) => (
            <div
              key={inv.id}
              className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-slate-900">
                    {inv.tenant}
                  </span>
                  <span className="text-xs font-mono text-slate-500">
                    {inv.id}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  {inv.unit} • Periode {inv.periode}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm font-bold text-slate-900 tabular-nums">
                  {inv.nominal}
                </span>
                {inv.status === "Lunas" ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Lunas
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                    <Clock className="w-3.5 h-3.5" />
                    {inv.status}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
