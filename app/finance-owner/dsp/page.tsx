"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Pencil, Search, Send, X } from "lucide-react";
import { useOwnerFinance } from "@/lib/owner-finance-store";
import { DspItem, DspStatus, formatCurrencyInput, formatMonthLabel } from "@/lib/types";

const DSP_BADGE: Record<DspStatus, string> = {
  Pending: "bg-slate-100 text-slate-700 border-slate-200",
  "Siap Transfer": "bg-amber-50 text-amber-700 border-amber-200",
  "Sudah Transfer": "bg-emerald-50 text-emerald-700 border-emerald-200",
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

export default function DspPage() {
  const { dspList, updateDsp } = useOwnerFinance();
  const [filterTab, setFilterTab] = useState<"Semua" | DspStatus>("Semua");
  const [monthFilter, setMonthFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  // Edit Modal
  const [editing, setEditing] = useState<DspItem | null>(null);
  const [jtpsStr, setJtpsStr] = useState("");
  const [dealStr, setDealStr] = useState("");
  const [iplStr, setIplStr] = useState("");
  const [perbaikanStr, setPerbaikanStr] = useState("");
  const [editStatus, setEditStatus] = useState<DspStatus>("Pending");

  const monthOptions = Array.from(
    new Set(dspList.map((d) => d.periodeBulan || "2026-12").filter((m) => /^\d{4}-\d{2}$/.test(m)))
  ).sort().reverse();

  const monthScoped =
    monthFilter === "Semua"
      ? dspList
      : dspList.filter((d) => (d.periodeBulan || "2026-12") === monthFilter);

  const totalBruto = monthScoped.reduce((s, d) => s + d.jtpsBruto, 0);
  const totalRevFhl = monthScoped.reduce((s, d) => s + d.revFhl, 0);
  const totalPotongan = monthScoped.reduce(
    (s, d) => s + d.ipl + d.perbaikanLainnya,
    0
  );
  const totalNetOwner = monthScoped.reduce((s, d) => s + d.dspNetOwner, 0);

  const q = searchQuery.trim().toLowerCase();
  const filtered = monthScoped.filter((item) => {
    const matchesTab = filterTab === "Semua" || item.status === filterTab;
    const matchesSearch =
      !q ||
      item.noProperti.toLowerCase().includes(q) ||
      item.namaOwner.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  const openEditModal = (item: DspItem) => {
    setEditing(item);
    setJtpsStr(item.jtpsBruto ? formatNum(item.jtpsBruto) : "");
    setDealStr(item.dealOwner ? formatNum(item.dealOwner) : "");
    setIplStr(item.ipl ? formatNum(item.ipl) : "");
    setPerbaikanStr(
      item.perbaikanLainnya ? formatNum(item.perbaikanLainnya) : ""
    );
    setEditStatus(item.status);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const jtpsBruto = parseNum(jtpsStr);
    const dealOwner = parseNum(dealStr);
    const ipl = parseNum(iplStr);
    const perbaikanLainnya = parseNum(perbaikanStr);
    const revFhl = Math.max(0, jtpsBruto - dealOwner);
    const dspNetOwner = Math.max(0, dealOwner - ipl - perbaikanLainnya);

    updateDsp(editing.id, {
      jtpsBruto,
      dealOwner,
      ipl,
      revFhl,
      perbaikanLainnya,
      dspNetOwner,
      status: editStatus,
    });
    setEditing(null);
  };

  const modalRevPreview = Math.max(0, parseNum(jtpsStr) - parseNum(dealStr));
  const modalNetPreview = Math.max(
    0,
    parseNum(dealStr) - parseNum(iplStr) - parseNum(perbaikanStr)
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            DSP (Daftar Setoran Pemilik)
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Perhitungan JTPS bruto, deal owner, potongan IPL, revenue FHL, dan
            net transfer ke pemilik unit.
          </p>
        </div>

        <Link
          href="/finance-owner/transfer"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-[13px] font-semibold transition-colors"
        >
          <Send className="w-4 h-4" />
          Transfer Owner
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total JTPS (Bruto)
          </div>
          <div className="text-2xl font-bold text-slate-900 mt-2 tabular-nums">
            {formatRp(totalBruto)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total REV (FHL)
          </div>
          <div className="text-2xl font-bold text-[#EA580C] mt-2 tabular-nums">
            {formatRp(totalRevFhl)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            IPL & Perbaikan
          </div>
          <div className="text-2xl font-bold text-rose-600 mt-2 tabular-nums">
            {formatRp(totalPotongan)}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total DSP (Net Owner)
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-2 tabular-nums">
            {formatRp(totalNetOwner)}
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          {(["Semua", "Pending", "Siap Transfer", "Sudah Transfer"] as const).map(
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
              aria-label="Filter Bulan DSP"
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
              placeholder="Cari no. properti atau nama owner..."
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
                <th className="py-3.5 px-4">NO</th>
                <th className="py-3.5 px-4">NO. PROPERTI</th>
                <th className="py-3.5 px-4">JTPS (Bruto)</th>
                <th className="py-3.5 px-4">DEAL OWNER</th>
                <th className="py-3.5 px-4">IPL</th>
                <th className="py-3.5 px-4">REV (FHL)</th>
                <th className="py-3.5 px-4">PERBAIKAN & LAINNYA</th>
                <th className="py-3.5 px-4">DSP (Net Owner)</th>
                <th className="py-3.5 px-4">STATUS</th>
                <th className="py-3.5 px-5 text-right">AKSI</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="py-14 text-center text-xs text-slate-400"
                  >
                    Belum ada data DSP.
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-4 font-semibold text-slate-700">
                      {idx + 1}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        {item.noProperti}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.namaOwner}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                      {formatRp(item.jtpsBruto)}
                    </td>

                    <td className="py-3.5 px-4 font-medium text-slate-800 tabular-nums whitespace-nowrap">
                      {formatRp(item.dealOwner)}
                    </td>

                    <td className="py-3.5 px-4 text-slate-600 tabular-nums whitespace-nowrap">
                      {formatRp(item.ipl)}
                    </td>

                    <td className="py-3.5 px-4 font-semibold text-[#EA580C] tabular-nums whitespace-nowrap">
                      {formatRp(item.revFhl)}
                    </td>

                    <td className="py-3.5 px-4 text-rose-600 tabular-nums whitespace-nowrap">
                      {formatRp(item.perbaikanLainnya)}
                    </td>

                    <td className="py-3.5 px-4 font-bold text-emerald-600 tabular-nums whitespace-nowrap">
                      {formatRp(item.dspNetOwner)}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          DSP_BADGE[item.status]
                        }`}
                      >
                        {item.status}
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
                        {item.status !== "Sudah Transfer" && (
                          <Link
                            href={`/finance-owner/transfer?dspId=${encodeURIComponent(
                              item.id
                            )}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-semibold transition-colors"
                          >
                            <Send className="w-3.5 h-3.5" />
                            Transfer
                          </Link>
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

      {/* Modal Edit DSP */}
      {editing && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={handleSaveEdit}
            className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Edit Perhitungan DSP
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {editing.noProperti} • {editing.namaOwner}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  JTPS (Bruto)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={jtpsStr}
                  onChange={(e) =>
                    setJtpsStr(formatCurrencyInput(e.target.value))
                  }
                  placeholder="0"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Deal Owner
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={dealStr}
                  onChange={(e) =>
                    setDealStr(formatCurrencyInput(e.target.value))
                  }
                  placeholder="0"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  IPL
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={iplStr}
                  onChange={(e) =>
                    setIplStr(formatCurrencyInput(e.target.value))
                  }
                  placeholder="0"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Perbaikan & Lainnya
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={perbaikanStr}
                  onChange={(e) =>
                    setPerbaikanStr(formatCurrencyInput(e.target.value))
                  }
                  placeholder="0"
                  className="h-10 w-full rounded-xl border border-slate-200 px-3.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Status
              </label>
              <select
                value={editStatus}
                onChange={(e) => setEditStatus(e.target.value as DspStatus)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
              >
                <option value="Pending">Pending</option>
                <option value="Siap Transfer">Siap Transfer</option>
                <option value="Sudah Transfer">Sudah Transfer</option>
              </select>
            </div>

            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-slate-500">REV (FHL):</span>
                <div className="font-bold text-[#EA580C] text-sm mt-0.5">
                  {formatRp(modalRevPreview)}
                </div>
              </div>
              <div>
                <span className="text-slate-500">DSP (Net Owner):</span>
                <div className="font-bold text-emerald-600 text-sm mt-0.5">
                  {formatRp(modalNetPreview)}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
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
    </div>
  );
}
