"use client";

import {
  Banknote,
  Building2,
  Clock,
  FileText,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useOwnerFinance } from "@/lib/owner-finance-store";
import { useFinance } from "@/lib/finance-store";
import { useMasterData } from "@/lib/master-data-store";
import { usePdfPreview } from "@/components/pdf-preview-modal";
import { buildPdfHtml, escapePdfHtml } from "@/lib/pdf-template";

function formatRp(n: number): string {
  return "Rp " + Math.round(n || 0).toLocaleString("id-ID");
}

function extractPropCode(noProperti: string): string {
  const trimmed = (noProperti || "").trim();
  const match = trimmed.match(/^(FHL-\d+|[A-Z]{2,5})/i);
  if (!match) return trimmed || "LAINNYA";
  const raw = match[1].toUpperCase();
  if (/^FHL\d+$/.test(raw)) return `FHL-${raw.slice(3)}`;
  return raw;
}

export default function ReportRevenuePage() {
  const { dspList, transfers } = useOwnerFinance();
  const { invoices } = useFinance();
  const { properties, units } = useMasterData();
  const { openPdfPreview } = usePdfPreview();

  const activeUnitsCount = units.filter((u) => u.status === "Terisi").length;
  const totalJtps = dspList.reduce((acc, d) => acc + (d.jtpsBruto || 0), 0);
  const totalRevFhl = dspList.reduce((acc, d) => acc + (d.revFhl || 0), 0);
  const realizedSettlementRev = dspList
    .filter((d) => d.status === "Siap Transfer" || d.status === "Sudah Transfer")
    .reduce((acc, d) => acc + (d.revFhl || 0), 0);

  const totalCashIn = invoices.reduce((acc, inv) => acc + (inv.terbayar || 0), 0);
  const totalPiutang = invoices.reduce(
    (acc, inv) => acc + Math.max(0, (inv.jumlahTagihan || 0) - (inv.terbayar || 0)),
    0
  );
  const totalTransferred = transfers.reduce(
    (acc, t) => acc + (t.nominalTransfer || 0),
    0
  );
  const totalEstNetOwner = dspList.reduce(
    (acc, d) => acc + (d.dspNetOwner || 0),
    0
  );

  // Aggregate per property
  const propCodes = Array.from(
    new Set([
      ...properties.map((p) => p.code),
      ...dspList.map((d) => extractPropCode(d.noProperti)),
      ...transfers.map((t) => extractPropCode(t.noProperti)),
    ])
  );

  const propertyRows = propCodes
    .map((code) => {
      const propInfo = properties.find((p) => p.code === code);
      const unitAktif = units.filter(
        (u) => u.kodeProperty === code && u.status === "Terisi"
      ).length;
      const dspRows = dspList.filter(
        (d) => extractPropCode(d.noProperti) === code
      );
      const trfRows = transfers.filter(
        (t) => extractPropCode(t.noProperti) === code
      );

      const jtps = dspRows.reduce((a, d) => a + (d.jtpsBruto || 0), 0);
      const revFhl = dspRows.reduce((a, d) => a + (d.revFhl || 0), 0);
      const netOwner = dspRows.reduce((a, d) => a + (d.dspNetOwner || 0), 0);
      const transferred = trfRows.reduce((a, t) => a + (t.nominalTransfer || 0), 0);

      return {
        code,
        name: propInfo?.name || code,
        unitAktif,
        jtps,
        revFhl,
        netOwner,
        transferred,
      };
    })
    .filter(
      (r) => r.unitAktif > 0 || r.jtps > 0 || r.revFhl > 0 || r.netOwner > 0 || r.transferred > 0
    );

  const handlePreviewPdf = () => {
    const rowsHtml =
      propertyRows.length === 0
        ? `<tr><td colspan="6" style="text-align:center;color:#64748B;">Belum ada data revenue properti.</td></tr>`
        : propertyRows
            .map(
              (r) => `
          <tr>
            <td><strong>${escapePdfHtml(r.code)}</strong> — ${escapePdfHtml(r.name)}</td>
            <td class="num">${r.unitAktif} Unit</td>
            <td class="num">${formatRp(r.jtps)}</td>
            <td class="num">${formatRp(r.revFhl)}</td>
            <td class="num">${formatRp(r.netOwner)}</td>
            <td class="num">${formatRp(r.transferred)}</td>
          </tr>`
            )
            .join("");

    const bodyHtml = `
      <table class="kv-table">
        <tr>
          <th>Total Potensi Sewa (JTPS)</th><td><strong>${formatRp(totalJtps)}</strong> (${activeUnitsCount} unit aktif)</td>
          <th>Total Revenue FHL (Fee)</th><td><strong>${formatRp(totalRevFhl)}</strong></td>
        </tr>
        <tr>
          <th>Total Cash In Terbayar</th><td>${formatRp(totalCashIn)}</td>
          <th>Transfer ke Owner</th><td>${formatRp(totalTransferred)}</td>
        </tr>
        <tr>
          <th>Piutang Belum Tertagih</th><td>${formatRp(totalPiutang)}</td>
          <th>Estimasi Net Owner</th><td>${formatRp(totalEstNetOwner)}</td>
        </tr>
      </table>

      <div class="section-title">Rincian Revenue &amp; Distribusi per Properti</div>
      <table>
        <thead>
          <tr>
            <th>Properti</th>
            <th class="num">Unit Aktif</th>
            <th class="num">JTPS (Bruto)</th>
            <th class="num">Revenue FHL</th>
            <th class="num">Net Owner (DSP)</th>
            <th class="num">Sudah Ditransfer</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr style="background:#FFF7ED;font-weight:700;">
            <td>TOTAL KESELURUHAN</td>
            <td class="num">${activeUnitsCount} Unit</td>
            <td class="num">${formatRp(totalJtps)}</td>
            <td class="num">${formatRp(totalRevFhl)}</td>
            <td class="num">${formatRp(totalEstNetOwner)}</td>
            <td class="num">${formatRp(totalTransferred)}</td>
          </tr>
        </tbody>
      </table>
    `;

    openPdfPreview({
      title: "Laporan Revenue & Distribusi",
      subtitle: "Ringkasan JTPS, Revenue FHL, dan Distribusi Net Owner",
      html: buildPdfHtml({
        docTitle: "Laporan Revenue & Distribusi Properti",
        docSubtitle: "Sinkron otomatis dengan DSP Monitor, Invoice, & Final Transfer",
        docCode: `REV-${new Date().toISOString().slice(0, 7)}`,
        statusLabel: "Live Report",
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
          <h1 className="text-xl font-bold text-slate-900">Report Revenue</h1>
          <p className="text-xs text-slate-500">
            Ringkasan potensi sewa (JTPS), fee manajemen FamilHaus Living, arus kas masuk, dan distribusi ke Owner.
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
              Total Potensi Sewa (JTPS)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
              <Building2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">
            {formatRp(totalJtps)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            {activeUnitsCount} unit aktif/booking
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Revenue FHL (Fee)
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <TrendingUp className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-bold tracking-tight text-emerald-700">
            {formatRp(totalRevFhl)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Terealisasi di Settlement:{" "}
            <span className="font-semibold text-slate-700">
              {formatRp(realizedSettlementRev)}
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">
              Total Cash In Terbayar
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 text-2xl font-bold tracking-tight text-slate-900">
            {formatRp(totalCashIn)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Transfer ke Owner:{" "}
            <span className="font-semibold text-slate-700">
              {formatRp(totalTransferred)}
            </span>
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
          <div className="mt-2.5 text-2xl font-bold tracking-tight text-amber-700">
            {formatRp(totalPiutang)}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            Estimasi Net Owner:{" "}
            <span className="font-semibold text-slate-700">
              {formatRp(totalEstNetOwner)}
            </span>
          </div>
        </div>
      </div>

      {/* Property Breakdown Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Rincian Revenue &amp; Distribusi per Properti
            </h2>
            <p className="text-xs text-slate-500">
              Sinkron otomatis dengan DSP Monitor, Invoice, &amp; Final Transfer
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF7ED] px-3 py-1 text-[11px] font-semibold text-[#C2410C]">
            <Banknote className="h-3.5 w-3.5" />
            {propertyRows.length} Properti Aktif
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Properti</th>
                <th className="px-4 py-3.5 text-right">Unit Aktif</th>
                <th className="px-4 py-3.5 text-right">JTPS (Bruto)</th>
                <th className="px-4 py-3.5 text-right">Revenue FHL</th>
                <th className="px-4 py-3.5 text-right">Net Owner (DSP)</th>
                <th className="px-5 py-3.5 text-right">Sudah Ditransfer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {propertyRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">
                    Belum ada data transaksi revenue per properti.
                  </td>
                </tr>
              ) : (
                propertyRows.map((row) => (
                  <tr key={row.code} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-800">
                        {row.code}
                      </span>
                      <span className="ml-2 font-medium text-slate-700">
                        {row.name}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-800">
                      {row.unitAktif} Unit
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-slate-900">
                      {formatRp(row.jtps)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-emerald-700">
                      {formatRp(row.revFhl)}
                    </td>
                    <td className="px-4 py-3.5 text-right font-semibold text-[#C2410C]">
                      {formatRp(row.netOwner)}
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold text-slate-800">
                      {formatRp(row.transferred)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {propertyRows.length > 0 && (
              <tfoot className="border-t-2 border-slate-200 bg-slate-50 text-xs font-bold text-slate-900">
                <tr>
                  <td className="px-5 py-3.5">Total Keseluruhan</td>
                  <td className="px-4 py-3.5 text-right">{activeUnitsCount} Unit</td>
                  <td className="px-4 py-3.5 text-right">{formatRp(totalJtps)}</td>
                  <td className="px-4 py-3.5 text-right text-emerald-700">
                    {formatRp(totalRevFhl)}
                  </td>
                  <td className="px-4 py-3.5 text-right text-[#C2410C]">
                    {formatRp(totalEstNetOwner)}
                  </td>
                  <td className="px-5 py-3.5 text-right">{formatRp(totalTransferred)}</td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </div>
    </div>
  );
}
