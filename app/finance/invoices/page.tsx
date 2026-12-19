"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  FileText,
  Pencil,
  PlusCircle,
  Search,
  X,
  Calendar,
} from "lucide-react";
import { useFinance } from "@/lib/finance-store";
import { usePdfPreview } from "@/components/pdf-preview-modal";
import { buildPdfHtml, escapePdfHtml } from "@/lib/pdf-template";
import {
  FinanceInvoice,
  InvoiceStatus,
  formatIndonesianDate,
  formatMonthLabel,
} from "@/lib/types";

const INVOICE_BADGE: Record<InvoiceStatus, string> = {
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Partial: "bg-amber-50 text-amber-700 border-amber-200",
  Unpaid: "bg-slate-100 text-slate-700 border-slate-200",
  Overdue: "bg-rose-50 text-rose-700 border-rose-200",
};

function formatRp(n: number): string {
  return "Rp " + String(Math.max(0, Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function UpdatedBanner() {
  const searchParams = useSearchParams();
  const createdId = searchParams.get("created");
  const updatedId = searchParams.get("updated");
  const [dismissed, setDismissed] = useState(false);

  const activeId = createdId || updatedId;
  if (!activeId || dismissed) return null;

  return (
    <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 text-sm text-[#065F46]">
        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
        <span>
          <span className="font-semibold">
            {updatedId
              ? "Perubahan invoice berhasil disimpan"
              : "Invoice baru berhasil dibuat"}
          </span>{" "}
          (<span className="font-mono font-semibold">{activeId}</span>).
        </span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="p-1 rounded-lg text-[#059669] hover:bg-emerald-100 transition-colors"
        aria-label="Tutup notifikasi"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export default function FinanceInvoicesPage() {
  const { invoices } = useFinance();
  const { openPdfPreview } = usePdfPreview();

  const [filterTab, setFilterTab] = useState<"Semua" | InvoiceStatus>("Semua");
  const [monthFilter, setMonthFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const monthOptions = Array.from(
    new Set(invoices.map((i) => (i.jatuhTempo || "").slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)))
  ).sort().reverse();

  const monthScoped =
    monthFilter === "Semua"
      ? invoices
      : invoices.filter((i) => (i.jatuhTempo || "").slice(0, 7) === monthFilter);

  const totalTagihan = monthScoped.reduce((acc, i) => acc + i.jumlahTagihan, 0);
  const totalTerbayar = monthScoped.reduce((acc, i) => acc + i.terbayar, 0);
  const totalSisa = totalTagihan - totalTerbayar;
  const overdueCount = monthScoped.filter((i) => i.status === "Overdue").length;

  const q = searchQuery.trim().toLowerCase();
  const filtered = monthScoped.filter((inv) => {
    const matchesTab = filterTab === "Semua" || inv.status === filterTab;
    const matchesSearch =
      !q ||
      inv.nomorInvoice.toLowerCase().includes(q) ||
      inv.kodeProperty.toLowerCase().includes(q) ||
      inv.nomorProperty.toLowerCase().includes(q) ||
      inv.namaPenyewa.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const handlePrintInvoice = (inv: FinanceInvoice) => {
    const sisa = Math.max(0, inv.jumlahTagihan - inv.terbayar);
    const tone =
      inv.status === "Paid"
        ? "emerald"
        : inv.status === "Overdue"
        ? "rose"
        : inv.status === "Partial"
        ? "amber"
        : "slate";

    const cashOutRows =
      inv.cashOuts && inv.cashOuts.length > 0
        ? inv.cashOuts
            .map(
              (c) =>
                `<tr><td>${escapePdfHtml(c.keterangan)} (${c.qty} x ${formatRp(c.hargaSatuan)})</td><td class="num">${formatRp(c.qty * c.hargaSatuan)}</td></tr>`
            )
            .join("")
        : "";

    const bodyHtml = `
      <table class="kv-table">
        <tr>
          <th>Nama Penyewa</th><td>${escapePdfHtml(inv.namaPenyewa)}</td>
          <th>Jatuh Tempo</th><td>${formatIndonesianDate(inv.jatuhTempo)}</td>
        </tr>
        <tr>
          <th>Kode Properti</th><td>${escapePdfHtml(inv.kodeProperty)}</td>
          <th>Nomor Unit</th><td>${escapePdfHtml(inv.nomorProperty)}</td>
        </tr>
      </table>

      <div class="section-title">Rincian Tagihan &amp; Pembayaran</div>
      <table>
        <thead>
          <tr><th>Keterangan</th><th class="num">Nominal</th></tr>
        </thead>
        <tbody>
          ${
            inv.biayaSewa
              ? `<tr><td>Biaya Sewa (${inv.jumlahPeriode || 1} Periode)</td><td class="num">${formatRp((inv.biayaSewa || 0) * (inv.jumlahPeriode || 1))}</td></tr>`
              : ""
          }
          ${
            inv.depositTerm1 || inv.depositTerm2
              ? `<tr><td>Deposit Jaminan (T1 + T2)</td><td class="num">${formatRp((inv.depositTerm1 || 0) + (inv.depositTerm2 || 0))}</td></tr>`
              : ""
          }
          ${cashOutRows}
          <tr><td><strong>Total Tagihan</strong></td><td class="num"><strong>${formatRp(inv.jumlahTagihan)}</strong></td></tr>
          <tr><td style="color:#047857;">Sudah Terbayar</td><td class="num" style="color:#047857;">${formatRp(inv.terbayar)}</td></tr>
        </tbody>
      </table>

      <div class="summary-box">
        <span class="label">Sisa Tagihan Harus Dibayar</span>
        <span class="value">${formatRp(sisa)}</span>
      </div>
    `;

    openPdfPreview({
      title: `Invoice ${inv.nomorInvoice}`,
      subtitle: `${inv.namaPenyewa} • ${inv.kodeProperty} (${inv.nomorProperty})`,
      html: buildPdfHtml({
        docTitle: "Invoice Tagihan Sewa",
        docSubtitle: "Penagihan Resmi Tenant — FamilHaus Living",
        docCode: inv.nomorInvoice,
        statusLabel: `Status: ${inv.status}`,
        statusTone: tone,
        bodyHtml,
        footerNote: "Harap lakukan pembayaran sebelum tanggal jatuh tempo.",
      }),
    });
  };

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <UpdatedBanner />
      </Suspense>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            List Invoice
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Pantau seluruh tagihan sewa, pembayaran masuk, dan sisa piutang
            tenant.
          </p>
        </div>

        <Link
          href="/finance/invoices/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-[13px] font-semibold transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Create Invoice
        </Link>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total Tagihan
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {formatRp(totalTagihan)}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {invoices.length} invoice tercatat
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total Terbayar
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-2 tabular-nums">
            {formatRp(totalTerbayar)}
          </div>
          <p className="text-xs text-slate-500 mt-1">Dana masuk terverifikasi</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Sisa Tagihan
          </div>
          <div className="text-2xl font-bold text-[#EA580C] mt-2 tabular-nums">
            {formatRp(totalSisa)}
          </div>
          <p className="text-xs text-slate-500 mt-1">Menunggu pelunasan</p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Invoice Overdue
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-2 tabular-nums">
            {overdueCount}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Melewati tanggal jatuh tempo
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          {(["Semua", "Unpaid", "Partial", "Paid", "Overdue"] as const).map(
            (tab) => {
              const active = filterTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterTab(tab)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    active
                      ? "bg-[#C2410C] text-white font-semibold"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium"
                  }`}
                >
                  {tab}
                </button>
              );
            }
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5">
            <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <select
              aria-label="Filter Bulan Invoice"
              value={monthFilter}
              onChange={(e) => setMonthFilter(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-700 outline-none"
            >
              <option value="Semua">Semua Bulan</option>
              {monthOptions.map((m) => (
                <option key={m} value={m}>
                  {formatMonthLabel(m)}
                </option>
              ))}
            </select>
          </div>

          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari no invoice, property, unit..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100"
            />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-5">Nomor Invoice</th>
                <th className="py-3.5 px-4">Property</th>
                <th className="py-3.5 px-4">Nomor Property</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Jatuh Tempo</th>
                <th className="py-3.5 px-4">Jumlah Tagihan</th>
                <th className="py-3.5 px-4">Terbayar</th>
                <th className="py-3.5 px-4">Sisa Tagihan</th>
                <th className="py-3.5 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-14 text-center text-xs text-slate-400"
                  >
                    Belum ada invoice yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((inv) => {
                  const sisa = Math.max(0, inv.jumlahTagihan - inv.terbayar);
                  return (
                    <tr
                      key={inv.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="font-mono text-xs font-semibold text-slate-900">
                          {inv.nomorInvoice}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {inv.namaPenyewa}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-800 whitespace-nowrap">
                        {inv.kodeProperty}
                      </td>

                      <td className="py-3.5 px-4 font-medium text-[#EA580C] whitespace-nowrap">
                        {inv.nomorProperty}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            INVOICE_BADGE[inv.status]
                          }`}
                        >
                          {inv.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                        {formatIndonesianDate(inv.jatuhTempo)}
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                        {formatRp(inv.jumlahTagihan)}
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-emerald-600 tabular-nums whitespace-nowrap">
                        {formatRp(inv.terbayar)}
                      </td>

                      <td className="py-3.5 px-4 font-bold text-[#EA580C] tabular-nums whitespace-nowrap">
                        {formatRp(sisa)}
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/finance/invoices/edit?id=${encodeURIComponent(
                              inv.id
                            )}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={() => handlePrintInvoice(inv)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            PDF
                          </button>
                        </div>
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
