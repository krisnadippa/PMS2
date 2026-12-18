"use client";

import {
  AlertTriangle,
  Building2,
  CalendarCheck,
  Clock,
  FileText,
  Send,
  Wrench,
} from "lucide-react";
import { useWorkOrders } from "@/lib/maintenance-store";
import { useFinance } from "@/lib/finance-store";
import { useOwnerFinance } from "@/lib/owner-finance-store";
import { useMaterials } from "@/lib/material-store";
import { useMasterData } from "@/lib/master-data-store";
import { useAdmissions } from "@/lib/admission-store";
import { useShowUnits } from "@/lib/show-unit-store";
import { usePdfPreview } from "@/components/pdf-preview-modal";
import { buildPdfHtml } from "@/lib/pdf-template";

function formatRp(n: number): string {
  return "Rp " + Math.round(n || 0).toLocaleString("id-ID");
}

function parseRp(val: string | number | undefined): number {
  return Number(String(val ?? "0").replace(/\D/g, "")) || 0;
}

export default function ReportTieringPage() {
  const { workOrders } = useWorkOrders();
  const { invoices } = useFinance();
  const { dspList, transfers } = useOwnerFinance();
  const { stocks } = useMaterials();
  const { units } = useMasterData();
  const { admissions } = useAdmissions();
  const { requests } = useShowUnits();
  const { openPdfPreview } = usePdfPreview();

  const totalMaintenanceCost = workOrders.reduce(
    (acc, w) => acc + parseRp(w.hargaTotal),
    0
  );
  const totalPiutang = invoices.reduce(
    (acc, inv) => acc + Math.max(0, (inv.jumlahTagihan || 0) - (inv.terbayar || 0)),
    0
  );
  const totalNetTransferOwner = transfers.reduce(
    (acc, t) => acc + (t.nominalTransfer || 0),
    0
  );
  const totalPotonganBiaya = dspList.reduce(
    (acc, d) => acc + (d.perbaikanLainnya || 0),
    0
  );
  const lowStockCount = stocks.filter((s) => s.stok <= s.minStok).length;

  const totalUnits = units.length;
  const occupiedUnits = units.filter((u) => u.status === "Terisi").length;
  const availableUnits = units.filter((u) => u.status === "Tersedia").length;
  const totalAdmissions = admissions.length;

  const pendingShowUnit = requests.filter((r) => r.status === "Terjadwal").length;
  const doneShowUnit = requests.filter(
    (r) => r.status === "Selesai" || r.status === "Deal"
  ).length;
  const cancelledShowUnit = requests.filter(
    (r) => r.status === "Dibatalkan"
  ).length;

  const handlePreviewPdf = () => {
    const bodyHtml = `
      <div class="section-title">Ringkasan Keuangan &amp; Operasional</div>
      <table class="kv-table">
        <tr>
          <th>Total Biaya Maintenance</th><td>${formatRp(totalMaintenanceCost)} (${workOrders.length} Work Order)</td>
          <th>Piutang Belum Tertagih</th><td>${formatRp(totalPiutang)}</td>
        </tr>
        <tr>
          <th>Total Net Transfer Owner</th><td>${formatRp(totalNetTransferOwner)} (Potongan: ${formatRp(totalPotonganBiaya)})</td>
          <th>Stok Gudang Menipis</th><td>${lowStockCount} Item (dari ${stocks.length} SKU)</td>
        </tr>
      </table>

      <div class="section-title">Ringkasan Unit &amp; Okupansi</div>
      <table class="kv-table">
        <tr>
          <th>Total Unit Terdaftar</th><td>${totalUnits} Unit</td>
          <th>Unit Active (Tersewa)</th><td>${occupiedUnits} Unit</td>
        </tr>
        <tr>
          <th>Unit Available (Siap Dipasarkan)</th><td>${availableUnits} Unit</td>
          <th>Total Tenant Admission</th><td>${totalAdmissions} Tenant</td>
        </tr>
      </table>

      <div class="section-title">Ringkasan Show Unit</div>
      <table class="kv-table">
        <tr>
          <th>Antrian Aktif (Pending)</th><td>${pendingShowUnit}</td>
          <th>Show Unit Selesai / Deal</th><td>${doneShowUnit}</td>
        </tr>
        <tr>
          <th>Show Unit Dibatalkan</th><td colspan="3">${cancelledShowUnit} (tersimpan di DB)</td>
        </tr>
      </table>
    `;

    openPdfPreview({
      title: "Laporan Ringkasan & Tiering",
      subtitle: "Ringkasan Operasional, Okupansi Unit, & Show Unit",
      html: buildPdfHtml({
        docTitle: "Ringkasan & Tiering Operasional",
        docSubtitle: "Ikhtisar Maintenance, Piutang, Stok Gudang, Okupansi, & Show Unit",
        docCode: `TIER-${new Date().toISOString().slice(0, 7)}`,
        statusLabel: "Ringkasan Aktif",
        statusTone: "orange",
        bodyHtml,
      }),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            Ringkasan &amp; Tiering
          </h1>
          <p className="text-xs text-slate-500">
            Ikhtisar cepat biaya maintenance, piutang, transfer owner, stok gudang, okupansi unit, dan performa show unit.
          </p>
        </div>
        <button
          type="button"
          onClick={handlePreviewPdf}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:border-[#EA580C] hover:text-[#EA580C]"
        >
          <FileText className="h-4 w-4 text-red-600" />
          Preview / Download PDF
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Biaya Maintenance
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
              <Wrench className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-bold text-slate-900">
            {formatRp(totalMaintenanceCost)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {workOrders.length} Work Order tercatat
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Piutang Belum Tertagih
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-bold text-amber-700">
            {formatRp(totalPiutang)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Menunggu pelunasan / potong settlement
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Net Transfer Owner
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <Send className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-bold text-emerald-700">
            {formatRp(totalNetTransferOwner)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Terpotong biaya:{" "}
            <span className="font-semibold text-slate-700">
              {formatRp(totalPotonganBiaya)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Stok Gudang Menipis
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-bold text-slate-900">
            {lowStockCount} Item
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Dari total {stocks.length} SKU material
          </div>
        </div>
      </div>

      {/* 2-Column Breakdown */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Ringkasan Unit & Okupansi */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
              <Building2 className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-slate-900">
              Ringkasan Unit &amp; Okupansi
            </h2>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">Total Unit Terdaftar</span>
              <span className="font-bold text-slate-900">{totalUnits}</span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">Unit Active (Tersewa)</span>
              <span className="inline-flex rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-700">
                {occupiedUnits}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">Unit Available (Siap Dipasarkan)</span>
              <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                {availableUnits}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">Total Tenant Admission</span>
              <span className="font-bold text-slate-900">{totalAdmissions}</span>
            </div>
          </div>
        </div>

        {/* Ringkasan Show Unit */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="mb-4 flex items-center gap-2.5 border-b border-slate-100 pb-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
              <CalendarCheck className="h-4 w-4" />
            </span>
            <h2 className="text-base font-bold text-slate-900">
              Ringkasan Show Unit
            </h2>
          </div>

          <div className="divide-y divide-slate-100 text-sm">
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">Antrian Aktif (Pending)</span>
              <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                {pendingShowUnit}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">Show Unit Selesai (Done / Deal)</span>
              <span className="inline-flex rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                {doneShowUnit}
              </span>
            </div>
            <div className="flex items-center justify-between py-3">
              <span className="text-slate-600">
                Show Unit Dibatalkan (Cancelled - tersimpan di DB)
              </span>
              <span className="inline-flex rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                {cancelledShowUnit}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
