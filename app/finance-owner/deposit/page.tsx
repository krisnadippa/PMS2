"use client";

import React, { useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  FileText,
  Pencil,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";
import { useOwnerFinance } from "@/lib/owner-finance-store";
import { usePdfPreview } from "@/components/pdf-preview-modal";
import { buildPdfHtml, escapePdfHtml } from "@/lib/pdf-template";
import {
  DepositDeductionItem,
  DepositItem,
  DepositRefundStatus,
  compressImageFile,
  formatCurrencyInput,
  formatIndonesianDate,
  formatMonthLabel,
} from "@/lib/types";

const RFD_BADGE: Record<DepositRefundStatus, string> = {
  Ditahan: "bg-slate-100 text-slate-700 border-slate-200",
  "Siap Refund": "bg-amber-50 text-amber-700 border-amber-200",
  "Sudah Refund": "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function parseNum(val: string): number {
  const digits = val.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function formatNum(n: number): string {
  if (!n) return "0";
  return String(Math.max(0, Math.round(n))).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    "."
  );
}

function formatRp(n: number): string {
  return "Rp " + formatNum(n);
}

export default function DepositListPage() {
  const { deposits, updateDeposit } = useOwnerFinance();
  const { openPdfPreview } = usePdfPreview();
  const [filterTab, setFilterTab] = useState<"Semua" | DepositRefundStatus>(
    "Semua"
  );
  const [monthFilter, setMonthFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  // Edit Deposit Modal
  const [editing, setEditing] = useState<DepositItem | null>(null);
  const [t1Str, setT1Str] = useState("");
  const [tglT1, setTglT1] = useState("");
  const [t2Str, setT2Str] = useState("");
  const [tglT2, setTglT2] = useState("");
  const [potonganItems, setPotonganItems] = useState<DepositDeductionItem[]>([
    { id: "pot-1", keterangan: "", nominal: 0 },
  ]);
  const [statusRfd, setStatusRfd] = useState<DepositRefundStatus>("Ditahan");
  const [copiedRek, setCopiedRek] = useState(false);

  // Refund Proof Modal
  const [refunding, setRefunding] = useState<DepositItem | null>(null);
  const [buktiRefund, setBuktiRefund] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState<string | null>(null);

  // Lightbox
  const [previewProof, setPreviewProof] = useState<{
    title: string;
    src: string;
  } | null>(null);

  const monthOptions = Array.from(
    new Set(deposits.map((d) => (d.tglDepositT1 || "").slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)))
  ).sort().reverse();

  const monthScoped =
    monthFilter === "Semua"
      ? deposits
      : deposits.filter((d) => (d.tglDepositT1 || "").slice(0, 7) === monthFilter);

  const totalDepositMasuk = monthScoped.reduce(
    (s, d) => s + d.depositT1 + d.depositT2,
    0
  );
  const totalPotongan = monthScoped.reduce((s, d) => s + d.potongan, 0);
  const totalSudahRefund = monthScoped
    .filter((d) => d.statusRfd === "Sudah Refund")
    .reduce((s, d) => s + d.sisaRefund, 0);
  const totalSisaRefund = monthScoped
    .filter((d) => d.statusRfd !== "Sudah Refund")
    .reduce((s, d) => s + d.sisaRefund, 0);

  const q = searchQuery.trim().toLowerCase();
  const filtered = monthScoped.filter((item) => {
    const matchesTab = filterTab === "Semua" || item.statusRfd === filterTab;
    const matchesSearch =
      !q ||
      item.namaTenant.toLowerCase().includes(q) ||
      item.propertyUnit.toLowerCase().includes(q) ||
      item.noRekeningRefund.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const handleCopyRek = async (noRek: string) => {
    try {
      await navigator.clipboard.writeText(noRek);
      setCopiedRek(true);
      setTimeout(() => setCopiedRek(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const openEditModal = (item: DepositItem) => {
    setEditing(item);
    setT1Str(item.depositT1 ? formatNum(item.depositT1) : "");
    setTglT1(item.tglDepositT1);
    setT2Str(item.depositT2 ? formatNum(item.depositT2) : "");
    setTglT2(item.tglDepositT2);
    if (item.potonganItems && item.potonganItems.length > 0) {
      setPotonganItems(item.potonganItems);
    } else if (item.potongan > 0 || item.catatanPotongan) {
      setPotonganItems([
        {
          id: "pot-1",
          keterangan: item.catatanPotongan,
          nominal: item.potongan,
        },
      ]);
    } else {
      setPotonganItems([{ id: "pot-1", keterangan: "", nominal: 0 }]);
    }
    setStatusRfd(item.statusRfd);
    setCopiedRek(false);
  };

  const handleAddPotongan = () => {
    setPotonganItems((prev) => [
      ...prev,
      {
        id: `pot-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        keterangan: "",
        nominal: 0,
      },
    ]);
  };

  const handleUpdatePotongan = (
    id: string,
    patch: Partial<DepositDeductionItem>
  ) => {
    setPotonganItems((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const handleRemovePotongan = (id: string) => {
    setPotonganItems((prev) =>
      prev.length > 1 ? prev.filter((p) => p.id !== id) : prev
    );
  };

  const totalPotonganModal = potonganItems.reduce(
    (sum, p) => sum + (p.nominal || 0),
    0
  );

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const depositT1 = parseNum(t1Str);
    const depositT2 = parseNum(t2Str);
    const cleanedItems = potonganItems.filter(
      (p) => p.keterangan.trim() !== "" || p.nominal > 0
    );
    const potongan = cleanedItems.reduce((s, p) => s + (p.nominal || 0), 0);
    const catatanPotongan = cleanedItems
      .map((p) => p.keterangan.trim())
      .filter(Boolean)
      .join(", ");
    const sisaRefund = Math.max(0, depositT1 + depositT2 - potongan);
    const nextStatus: DepositRefundStatus =
      editing.statusRfd === "Sudah Refund" || statusRfd === "Sudah Refund"
        ? "Siap Refund"
        : statusRfd;

    updateDeposit(editing.id, {
      depositT1,
      tglDepositT1: tglT1,
      depositT2,
      tglDepositT2: tglT2,
      potongan,
      catatanPotongan,
      potonganItems: cleanedItems,
      sisaRefund,
      statusRfd: nextStatus,
      buktiRefund:
        editing.statusRfd === "Sudah Refund" ? null : editing.buktiRefund,
    });
    setEditing(null);
  };

  const handleUploadRefundProof = async (file: File | undefined) => {
    if (!file) return;
    setUploadErr(null);
    if (file.size > 2 * 1024 * 1024) {
      setUploadErr("Ukuran file melebihi batas maksimal 2 MB.");
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setBuktiRefund(compressed);
    } catch {
      setUploadErr("Gagal memproses gambar bukti refund.");
    }
  };

  const handleConfirmRefund = () => {
    if (!refunding) return;
    updateDeposit(refunding.id, {
      statusRfd: "Sudah Refund",
      buktiRefund,
    });
    setRefunding(null);
    setBuktiRefund(null);
  };

  const handlePrintRefundPdf = (item: DepositItem) => {
    const deductionRows =
      item.potonganItems && item.potonganItems.length > 0
        ? item.potonganItems
            .map(
              (p) =>
                `<tr><td style="padding-left:20px;color:#B91C1C;">• ${escapePdfHtml(
                  p.keterangan || "Potongan"
                )}</td><td class="num" style="color:#B91C1C;">- ${formatRp(
                  p.nominal
                )}</td></tr>`
            )
            .join("")
        : `<tr><td style="color:#B91C1C;">Potongan ${
            item.catatanPotongan ? `(${escapePdfHtml(item.catatanPotongan)})` : ""
          }</td><td class="num" style="color:#B91C1C;">- ${formatRp(
            item.potongan
          )}</td></tr>`;

    const bodyHtml = `
      <table class="kv-table">
        <tr>
          <th>Nama Tenant</th><td>${escapePdfHtml(item.namaTenant)}</td>
          <th>No. WhatsApp</th><td>${escapePdfHtml(item.noWhatsapp)}</td>
        </tr>
        <tr>
          <th>Property / Unit</th><td>${escapePdfHtml(item.propertyUnit)}</td>
          <th>Rekening Tujuan</th><td>${
            item.noRekeningRefund
              ? `${escapePdfHtml(item.bankRefund)} — ${escapePdfHtml(item.noRekeningRefund)} (a.n. ${escapePdfHtml(item.atasNamaRefund || item.namaTenant)})`
              : "-"
          }</td>
        </tr>
      </table>

      <div class="section-title">Rincian Perhitungan Security Deposit</div>
      <table>
        <thead>
          <tr><th>Komponen</th><th class="num">Nominal</th></tr>
        </thead>
        <tbody>
          <tr><td>Deposit Term 1 ${item.tglDepositT1 ? `(${formatIndonesianDate(item.tglDepositT1)})` : ""}</td><td class="num">${formatRp(item.depositT1)}</td></tr>
          <tr><td>Deposit Term 2 ${item.tglDepositT2 ? `(${formatIndonesianDate(item.tglDepositT2)})` : ""}</td><td class="num">${formatRp(item.depositT2)}</td></tr>
          <tr><td><strong>Total Security Deposit Masuk</strong></td><td class="num"><strong>${formatRp(item.depositT1 + item.depositT2)}</strong></td></tr>
          ${deductionRows}
        </tbody>
      </table>

      <div class="summary-box">
        <span class="label">Total Sisa Refund Diterima Tenant</span>
        <span class="value">${formatRp(item.sisaRefund)}</span>
      </div>
    `;

    openPdfPreview({
      title: `Rincian Refund Deposit — ${item.namaTenant}`,
      subtitle: item.propertyUnit,
      html: buildPdfHtml({
        docTitle: "Rincian Refund Security Deposit",
        docSubtitle: "Dokumen Resmi Pengembalian Uang Jaminan Tenant",
        docCode: item.id,
        statusLabel: item.statusRfd || "Sudah Refund",
        statusTone: "emerald",
        bodyHtml,
        footerNote: "Simpan dokumen ini sebagai bukti resmi pengembalian uang jaminan.",
      }),
    });
  };

  const editSisaPreview = Math.max(
    0,
    parseNum(t1Str) + parseNum(t2Str) - totalPotonganModal
  );

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
          Security Deposit (Uang Jaminan)
        </h1>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Daftar uang jaminan keamanan unit dari tenant (bukan pembayaran sewa),
          potongan kerusakan/tunggakan saat check-out, dan status refund.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total Security Deposit
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {formatRp(totalDepositMasuk)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total Potongan
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-2 tabular-nums">
            {formatRp(totalPotongan)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Sisa Belum Refund
          </div>
          <div className="text-2xl font-bold text-[#EA580C] mt-2 tabular-nums">
            {formatRp(totalSisaRefund)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Sudah Refund
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-2 tabular-nums">
            {formatRp(totalSudahRefund)}
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          {(["Semua", "Ditahan", "Siap Refund", "Sudah Refund"] as const).map(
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
              aria-label="Filter Bulan Deposit"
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
              placeholder="Cari nama tenant, unit, no rekening..."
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
                <th className="py-3.5 px-5">Tenant</th>
                <th className="py-3.5 px-4">Property / Unit</th>
                <th className="py-3.5 px-4">Deposit T1 & T2</th>
                <th className="py-3.5 px-4">Potongan</th>
                <th className="py-3.5 px-4">Sisa Refund</th>
                <th className="py-3.5 px-4">Status RFD</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-14 text-center text-xs text-slate-400"
                  >
                    Belum ada data deposit tenant.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        {item.namaTenant}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.noWhatsapp}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-800 whitespace-nowrap">
                      {item.propertyUnit}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="text-xs font-semibold text-slate-900 tabular-nums">
                        T1: {formatRp(item.depositT1)}
                        {item.tglDepositT1 && (
                          <span className="text-[11px] font-normal text-slate-400 ml-1">
                            ({formatIndonesianDate(item.tglDepositT1)})
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-slate-600 tabular-nums mt-0.5">
                        T2: {formatRp(item.depositT2)}
                        {item.tglDepositT2 && (
                          <span className="text-[11px] text-slate-400 ml-1">
                            ({formatIndonesianDate(item.tglDepositT2)})
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-rose-600 tabular-nums whitespace-nowrap">
                        {formatRp(item.potongan)}
                      </div>
                      {item.catatanPotongan && (
                        <div className="text-[11px] text-slate-400 max-w-[180px] truncate">
                          {item.catatanPotongan}
                        </div>
                      )}
                    </td>

                    <td className="py-3.5 px-4 font-bold text-emerald-600 tabular-nums whitespace-nowrap">
                      {formatRp(item.sisaRefund)}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          RFD_BADGE[item.statusRfd]
                        }`}
                      >
                        {item.statusRfd}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>

                        {item.statusRfd !== "Sudah Refund" ? (
                          <button
                            type="button"
                            onClick={() => {
                              setRefunding(item);
                              setBuktiRefund(item.buktiRefund);
                              setUploadErr(null);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Proses RFD
                          </button>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handlePrintRefundPdf(item)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors cursor-pointer"
                              title="Download / Cetak PDF Rincian Refund"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              PDF
                            </button>
                            {item.buktiRefund && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewProof({
                                    title: `Bukti Refund — ${item.namaTenant}`,
                                    src: item.buktiRefund!,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#EA580C]" />
                                Bukti
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Edit Deposit */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-xl w-full p-6 space-y-5 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3.5">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Edit Security Deposit
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {editing.namaTenant} • {editing.propertyUnit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Section 1: Deposit T1 & T2 */}
            <div className="rounded-xl border border-slate-200 p-4 space-y-3">
              <div className="text-xs font-bold text-slate-800">
                Uang Jaminan Masuk (T1 & T2)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Deposit Term 1 (Rp)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={t1Str}
                    onChange={(e) =>
                      setT1Str(formatCurrencyInput(e.target.value))
                    }
                    placeholder="0"
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Tgl. Deposit T1
                  </label>
                  <input
                    type="date"
                    value={tglT1}
                    onChange={(e) => setTglT1(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Deposit Term 2 (Rp)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={t2Str}
                    onChange={(e) =>
                      setT2Str(formatCurrencyInput(e.target.value))
                    }
                    placeholder="0"
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Tgl. Deposit T2
                  </label>
                  <input
                    type="date"
                    value={tglT2}
                    onChange={(e) => setTglT2(e.target.value)}
                    className="h-9 w-full rounded-lg border border-slate-200 px-3 text-sm"
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Potongan Dinamis */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    Potongan Check-out
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Total Potongan:{" "}
                    <span className="font-bold text-rose-600">
                      {formatRp(totalPotonganModal)}
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleAddPotongan}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-orange-200 bg-[#FFF7ED] hover:bg-orange-100/70 text-[#EA580C] text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Tambah Potongan
                </button>
              </div>

              <div className="space-y-2.5">
                {potonganItems.map((pot) => (
                  <div
                    key={pot.id}
                    className="grid grid-cols-12 gap-2 items-center"
                  >
                    <div className="col-span-7">
                      <input
                        type="text"
                        value={pot.keterangan}
                        onChange={(e) =>
                          handleUpdatePotongan(pot.id, {
                            keterangan: e.target.value,
                          })
                        }
                        placeholder="Keterangan (mis: Deep cleaning)"
                        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800"
                      />
                    </div>
                    <div className="col-span-4">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={pot.nominal ? formatNum(pot.nominal) : ""}
                        onChange={(e) =>
                          handleUpdatePotongan(pot.id, {
                            nominal: parseNum(e.target.value),
                          })
                        }
                        placeholder="Rp 0"
                        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs text-slate-800"
                      />
                    </div>
                    <div className="col-span-1 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemovePotongan(pot.id)}
                        className="w-9 h-9 rounded-lg border border-slate-200 bg-white text-rose-500 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                        aria-label="Hapus potongan"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 3: Status RFD & Rekening Refund (Read-Only) */}
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-stretch">
              <div className="sm:col-span-4 rounded-xl border border-slate-200 p-3.5 flex flex-col justify-center">
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Status RFD
                </label>
                <select
                  value={statusRfd === "Sudah Refund" ? "Siap Refund" : statusRfd}
                  onChange={(e) =>
                    setStatusRfd(e.target.value as DepositRefundStatus)
                  }
                  className="h-9 w-full rounded-lg border border-slate-200 px-2.5 text-xs font-semibold text-slate-800"
                >
                  <option value="Ditahan">Ditahan</option>
                  <option value="Siap Refund">Siap Refund</option>
                </select>
              </div>

              <div className="sm:col-span-8 rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex flex-col justify-center space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Rekening Penghuni (Read-Only)
                </div>
                {editing.noRekeningRefund ? (
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {editing.bankRefund} —{" "}
                        <span className="font-mono">
                          {editing.noRekeningRefund}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        a.n. {editing.atasNamaRefund || editing.namaTenant}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyRek(editing.noRekeningRefund)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer"
                    >
                      {copiedRek ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Tersalin</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                ) : (
                  <div className="text-xs text-slate-500">
                    Nomor rekening penghuni belum tersedia.
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-[#065F46]">
                Sisa Refund ke Tenant
              </span>
              <span className="text-base font-bold text-[#059669] tabular-nums">
                {formatRp(editSisaPreview)}
              </span>
            </div>

            <div className="flex justify-end gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal Proses RFD */}
      {refunding && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={() => setRefunding(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Proses Refund Deposit (RFD)
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {refunding.namaTenant} • {refunding.propertyUnit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setRefunding(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Rincian Perhitungan Refund */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5 text-xs">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Rincian Deposit & Potongan
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-slate-600">
                  Deposit Term 1
                  {refunding.tglDepositT1
                    ? ` (${formatIndonesianDate(refunding.tglDepositT1)})`
                    : ""}
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatRp(refunding.depositT1)}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-slate-600">
                  Deposit Term 2
                  {refunding.tglDepositT2
                    ? ` (${formatIndonesianDate(refunding.tglDepositT2)})`
                    : ""}
                </span>
                <span className="font-semibold text-slate-900 tabular-nums">
                  {formatRp(refunding.depositT2)}
                </span>
              </div>

              <div className="pt-2 border-t border-slate-200/80 flex justify-between gap-2">
                <span className="font-semibold text-slate-700">
                  Total Deposit Masuk
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {formatRp(refunding.depositT1 + refunding.depositT2)}
                </span>
              </div>

              {/* Rincian Potongan */}
              {refunding.potonganItems && refunding.potonganItems.length > 0 ? (
                <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                  <div className="text-[11px] font-semibold text-rose-600">
                    Potongan:
                  </div>
                  {refunding.potonganItems.map((p) => (
                    <div
                      key={p.id}
                      className="flex justify-between gap-2 text-rose-600"
                    >
                      <span>• {p.keterangan || "Potongan"}</span>
                      <span className="font-semibold tabular-nums">
                        - {formatRp(p.nominal)}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="pt-2 border-t border-slate-200/80 flex justify-between gap-2 text-rose-600">
                  <span>
                    Potongan
                    {refunding.catatanPotongan
                      ? ` (${refunding.catatanPotongan})`
                      : ""}
                  </span>
                  <span className="font-semibold tabular-nums">
                    - {formatRp(refunding.potongan)}
                  </span>
                </div>
              )}

              <div className="pt-2.5 border-t border-slate-200 flex justify-between gap-2 items-center">
                <span className="font-bold text-slate-900">
                  Total Sisa Refund
                </span>
                <span className="text-lg font-bold text-[#EA580C] tabular-nums">
                  {formatRp(refunding.sisaRefund)}
                </span>
              </div>
            </div>

            {refunding.noRekeningRefund && (
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 flex items-center justify-between gap-3 text-xs">
                <div>
                  <div className="text-slate-400">Rekening Tujuan Tenant</div>
                  <div className="font-bold text-slate-900 mt-0.5">
                    {refunding.bankRefund} —{" "}
                    <span className="font-mono">
                      {refunding.noRekeningRefund}
                    </span>{" "}
                    (a.n. {refunding.atasNamaRefund})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopyRek(refunding.noRekeningRefund)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 shrink-0 cursor-pointer"
                >
                  {copiedRek ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      <span className="text-emerald-600">Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Upload Bukti Refund
              </label>
              {uploadErr && (
                <p className="text-xs text-rose-600">{uploadErr}</p>
              )}
              <div className="relative h-28 rounded-xl border border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center">
                {buktiRefund ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={buktiRefund}
                      alt="Bukti Refund"
                      className="w-full h-full object-contain bg-slate-50"
                    />
                    <button
                      type="button"
                      onClick={() => setBuktiRefund(null)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 p-2 text-center">
                    <Upload className="w-4 h-4 text-slate-400 mb-1" />
                    <span className="text-xs font-semibold text-slate-600">
                      Upload Bukti Refund
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Max 2 MB
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleUploadRefundProof(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setRefunding(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmRefund}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Konfirmasi Sudah Refund
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {previewProof && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-4"
          onClick={() => setPreviewProof(null)}
        >
          <div
            className="relative max-w-2xl w-full bg-white rounded-2xl p-4 shadow-2xl space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h3 className="text-sm font-bold text-slate-900">
                {previewProof.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewProof(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewProof.src}
              alt={previewProof.title}
              className="w-full max-h-[75vh] object-contain rounded-xl bg-slate-50"
            />
          </div>
        </div>
      )}
    </div>
  );
}
