"use client";

import { useState } from "react";
import {
  AlertCircle,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  FileText,
  TrendingUp,
} from "lucide-react";
import { useWorkOrders } from "@/lib/maintenance-store";
import { useShowUnits } from "@/lib/show-unit-store";
import { usePdfPreview } from "@/components/pdf-preview-modal";
import { buildPdfHtml, escapePdfHtml } from "@/lib/pdf-template";

function parseRp(val: string | number | undefined): number {
  return Number(String(val ?? "0").replace(/\D/g, "")) || 0;
}

function formatRp(n: number): string {
  return "Rp " + Math.round(n || 0).toLocaleString("id-ID");
}

function getMonthKey(dateStr: string): string {
  return (dateStr || "").slice(0, 7); // YYYY-MM
}

export default function LaporanBulananCsTrPage() {
  const { workOrders } = useWorkOrders();
  const { requests } = useShowUnits();
  const { openPdfPreview } = usePdfPreview();

  const [monthFilter, setMonthFilter] = useState<string>("Semua");

  const monthOptions = Array.from(
    new Set([
      ...workOrders.map((w) => getMonthKey(w.tanggalPengerjaan)),
      ...requests.map((r) => getMonthKey(r.tanggalShowUnit)),
    ])
  )
    .filter((m) => /^\d{4}-\d{2}$/.test(m))
    .sort()
    .reverse();

  const filteredWos =
    monthFilter === "Semua"
      ? workOrders
      : workOrders.filter((w) => getMonthKey(w.tanggalPengerjaan) === monthFilter);

  const filteredShowUnits =
    monthFilter === "Semua"
      ? requests
      : requests.filter((r) => getMonthKey(r.tanggalShowUnit) === monthFilter);

  const activeComplaints = filteredWos.filter(
    (w) => w.statusPekerjaan !== "Selesai" && w.statusPekerjaan !== "Batal"
  );
  const doneComplaints = filteredWos.filter(
    (w) => w.statusPekerjaan === "Selesai"
  );

  const internalDone = doneComplaints.filter(
    (w) => w.kodeVendor.toLowerCase() === "int" || w.kodeVendor.toLowerCase() === "internal"
  );
  const vendorDone = doneComplaints.filter(
    (w) => w.kodeVendor.toLowerCase() !== "int" && w.kodeVendor.toLowerCase() !== "internal"
  );

  const paidByTenant = doneComplaints
    .filter((w) => w.kodePembayaran === "Tenant")
    .reduce((a, w) => a + parseRp(w.hargaTotal), 0);
  const paidByOwner = doneComplaints
    .filter((w) => w.kodePembayaran === "Owner")
    .reduce((a, w) => a + parseRp(w.hargaTotal), 0);
  const paidByFhl = doneComplaints
    .filter((w) => w.kodePembayaran === "FHL")
    .reduce((a, w) => a + parseRp(w.hargaTotal), 0);

  const totalShowUnits = filteredShowUnits.length;
  const dealShowUnits = filteredShowUnits.filter(
    (r) => r.status === "Selesai" || r.status === "Deal"
  ).length;
  const dealRate =
    totalShowUnits > 0 ? Math.round((dealShowUnits / totalShowUnits) * 100) : 0;

  const mapShowUnitStatus = (status: string) => {
    if (status === "Selesai" || status === "Deal") return "Done";
    if (status === "Dibatalkan") return "Cancelled";
    return "Pending";
  };

  const handlePreviewPdf = () => {
    const activeRows =
      activeComplaints.length === 0
        ? `<tr><td colspan="5" style="text-align:center;color:#64748B;">Tidak ada keluhan aktif / pending.</td></tr>`
        : activeComplaints
            .map(
              (w, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${escapePdfHtml(w.kodeProperty)} ${escapePdfHtml(w.nomorProperty)}</td>
            <td>${escapePdfHtml(w.kodePekerjaan)}</td>
            <td>${escapePdfHtml(w.keluhan || w.pekerjaan)}</td>
            <td>${escapePdfHtml(w.statusPekerjaan)}</td>
          </tr>`
            )
            .join("");

    const doneRows =
      doneComplaints.length === 0
        ? `<tr><td colspan="6" style="text-align:center;color:#64748B;">Belum ada keluhan selesai.</td></tr>`
        : doneComplaints
            .map((w, i) => {
              const isInt =
                w.kodeVendor.toLowerCase() === "int" ||
                w.kodeVendor.toLowerCase() === "internal";
              return `
          <tr>
            <td>${i + 1}</td>
            <td>${escapePdfHtml(w.kodeProperty)} ${escapePdfHtml(w.nomorProperty)}</td>
            <td>${isInt ? "Team Internal" : escapePdfHtml(w.namaPetugas || w.kodeVendor)}</td>
            <td>${escapePdfHtml(w.pekerjaan)}</td>
            <td class="num">${formatRp(parseRp(w.hargaTotal))}</td>
            <td>${escapePdfHtml(w.kodePembayaran)}</td>
          </tr>`;
            })
            .join("");

    const suRows =
      filteredShowUnits.length === 0
        ? `<tr><td colspan="6" style="text-align:center;color:#64748B;">Belum ada data show unit.</td></tr>`
        : filteredShowUnits
            .map(
              (s, i) => `
          <tr>
            <td>${i + 1}</td>
            <td>${escapePdfHtml(s.tanggalShowUnit)}</td>
            <td>${escapePdfHtml(s.nama)}</td>
            <td>${escapePdfHtml(s.referral || "-")}</td>
            <td>${escapePdfHtml(s.kodeProperty)}</td>
            <td>${mapShowUnitStatus(s.status)}</td>
          </tr>`
            )
            .join("");

    const bodyHtml = `
      <div class="section-title">A. Ringkasan</div>
      <table class="kv-table">
        <tr>
          <th>Keluhan Aktif / Pending</th><td>${activeComplaints.length} Kasus</td>
          <th>Keluhan Selesai</th><td>${doneComplaints.length} Kasus</td>
        </tr>
        <tr>
          <th>Total Show Unit</th><td>${totalShowUnits} Calon</td>
          <th>Deal Show Unit</th><td>${dealShowUnits} (${dealRate}%)</td>
        </tr>
      </table>

      <div class="section-title">B. Complain / Request Masih Aktif / Pending (${activeComplaints.length})</div>
      <table>
        <thead>
          <tr><th>No</th><th>Properti</th><th>Kategori</th><th>Masalah</th><th>Status</th></tr>
        </thead>
        <tbody>${activeRows}</tbody>
      </table>

      <div class="section-title">C. Complain Selesai — Internal (${internalDone.length}) &amp; Vendor (${vendorDone.length})</div>
      <table>
        <thead>
          <tr><th>No</th><th>Properti</th><th>Pelaksana</th><th>Pekerjaan</th><th class="num">Harga Inv</th><th>Paid By</th></tr>
        </thead>
        <tbody>${doneRows}</tbody>
      </table>
      <div class="note-box">
        <strong>Paid by Tenant:</strong> ${formatRp(paidByTenant)} &nbsp;|&nbsp;
        <strong>Paid by Owner:</strong> ${formatRp(paidByOwner)} &nbsp;|&nbsp;
        <strong>Paid by FHL:</strong> ${formatRp(paidByFhl)}
      </div>

      <div class="section-title">D. Show Unit (${totalShowUnits} Calon Tenant • Deal ${dealRate}%)</div>
      <table>
        <thead>
          <tr><th>No</th><th>Tanggal</th><th>Nama CT</th><th>Source</th><th>Properti</th><th>Status</th></tr>
        </thead>
        <tbody>${suRows}</tbody>
      </table>
    `;

    openPdfPreview({
      title: `Laporan Bulanan CS TR (${monthFilter === "Semua" ? "Semua Periode" : monthFilter})`,
      subtitle: "Customer Service & Tenant Relations Monthly Report",
      html: buildPdfHtml({
        docTitle: "Laporan Bulanan CS TR",
        docSubtitle: `Periode: ${monthFilter === "Semua" ? "Semua Periode" : monthFilter}`,
        docCode: `CSTR-${monthFilter === "Semua" ? "ALL" : monthFilter}`,
        statusLabel: `Deal ${dealRate}%`,
        statusTone: "emerald",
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
            Laporan Bulanan CS TR
          </h1>
          <p className="text-xs text-slate-500">
            Rekap keluhan aktif &amp; selesai, biaya pekerjaan (Tenant / Owner / FHL), serta performa Show Unit bulanan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5">
            <Calendar className="h-4 w-4 text-slate-400" />
            <select
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="Semua">Semua Periode</option>
              {monthOptions.map((m) => (
                <option key={m} value={m}>
                  Periode {m}
                </option>
              ))}
            </select>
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
      </div>

      {/* A. Ringkasan */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wide text-slate-700">
          A. Ringkasan
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Keluhan Aktif / Pending
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
                <AlertCircle className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">
              {activeComplaints.length} Kasus
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Keluhan Selesai
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-emerald-700">
              {doneComplaints.length} Kasus
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Total Show Unit
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
                <CalendarCheck className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-slate-900">
              {totalShowUnits} Calon
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                Deal Show Unit
              </span>
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <TrendingUp className="h-4 w-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-blue-700">
              {dealShowUnits} ({dealRate}%)
            </div>
          </div>
        </div>
      </div>

      {/* B. Complain / Request Masih Aktif / Pending */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">
            B. Complain / Request Masih Aktif / Pending ({activeComplaints.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-12 px-4 py-3">No</th>
                <th className="px-4 py-3">Properti</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Masalah</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {activeComplaints.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                    Tidak ada keluhan aktif / pending pada periode ini.
                  </td>
                </tr>
              ) : (
                activeComplaints.map((w, idx) => (
                  <tr key={w.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-medium text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {w.kodeProperty} {w.nomorProperty}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                        {w.kodePekerjaan}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      {w.keluhan || w.pekerjaan}
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700">
                        {w.statusPekerjaan}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* C. Complain Selesai */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">
            C. Complain Selesai — Internal ({internalDone.length}) &amp; Vendor ({vendorDone.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-12 px-4 py-3">No</th>
                <th className="px-4 py-3">Properti</th>
                <th className="px-4 py-3">Pelaksana</th>
                <th className="px-4 py-3">Pekerjaan</th>
                <th className="px-4 py-3 text-right">Harga Inv</th>
                <th className="px-4 py-3">Paid By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {doneComplaints.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Belum ada keluhan selesai pada periode ini.
                  </td>
                </tr>
              ) : (
                doneComplaints.map((w, idx) => {
                  const isInt =
                    w.kodeVendor.toLowerCase() === "int" ||
                    w.kodeVendor.toLowerCase() === "internal";
                  return (
                    <tr key={w.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {w.kodeProperty} {w.nomorProperty}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {isInt ? "Team Internal" : w.namaPetugas || w.kodeVendor}
                      </td>
                      <td className="px-4 py-3 text-slate-800">{w.pekerjaan}</td>
                      <td className="px-4 py-3 text-right font-semibold text-slate-900">
                        {formatRp(parseRp(w.hargaTotal))}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-[#FFF7ED] px-2 py-0.5 text-[11px] font-semibold text-[#C2410C]">
                          {w.kodePembayaran}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
        <div className="flex flex-wrap gap-4 border-t border-slate-200 bg-slate-50 px-5 py-3 text-xs">
          <span className="text-slate-600">
            Paid by Tenant:{" "}
            <strong className="text-slate-900">{formatRp(paidByTenant)}</strong>
          </span>
          <span className="text-slate-600">
            Paid by Owner:{" "}
            <strong className="text-slate-900">{formatRp(paidByOwner)}</strong>
          </span>
          <span className="text-slate-600">
            Paid by FHL:{" "}
            <strong className="text-slate-900">{formatRp(paidByFhl)}</strong>
          </span>
        </div>
      </div>

      {/* D. Show Unit */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-200 px-5 py-3.5">
          <h2 className="text-sm font-bold text-slate-900">
            D. Show Unit ({totalShowUnits} Calon Tenant • Deal {dealRate}%)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="w-12 px-4 py-3">No</th>
                <th className="px-4 py-3">Tanggal</th>
                <th className="px-4 py-3">Nama CT</th>
                <th className="px-4 py-3">Source</th>
                <th className="px-4 py-3">Properti</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredShowUnits.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Belum ada data show unit pada periode ini.
                  </td>
                </tr>
              ) : (
                filteredShowUnits.map((s, idx) => {
                  const statusLabel = mapShowUnitStatus(s.status);
                  const badgeCls =
                    statusLabel === "Done"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : statusLabel === "Cancelled"
                      ? "border-rose-200 bg-rose-50 text-rose-700"
                      : "border-amber-200 bg-amber-50 text-amber-700";

                  return (
                    <tr key={s.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3 font-medium text-slate-500">{idx + 1}</td>
                      <td className="px-4 py-3 font-mono text-slate-700">
                        {s.tanggalShowUnit}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {s.nama}
                      </td>
                      <td className="px-4 py-3 text-slate-700">{s.referral || "-"}</td>
                      <td className="px-4 py-3">
                        <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          {s.kodeProperty}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeCls}`}
                        >
                          {statusLabel}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
