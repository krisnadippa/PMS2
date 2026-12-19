"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  Calendar,
  CalendarClock,
  CheckCircle2,
  MessageCircle,
  Search,
} from "lucide-react";
import { useFinance } from "@/lib/finance-store";
import { JtpsItem, JtpsStatus, formatIndonesianDate, formatMonthLabel } from "@/lib/types";

const JTPS_BADGE: Record<JtpsStatus, string> = {
  Lunas: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Mendekati JT": "bg-amber-50 text-amber-700 border-amber-200",
  "Jatuh Tempo": "bg-rose-50 text-rose-700 border-rose-200",
};

function formatRp(n: number): string {
  return (
    "Rp " +
    String(Math.max(0, Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  );
}

function buildWaReminderHref(item: JtpsItem): string {
  const digits = item.noWhatsapp.replace(/\D/g, "");
  const phone = digits.startsWith("0") ? `62${digits.slice(1)}` : digits;
  const text = `Halo ${item.namaPenyewa}, kami dari Manajemen Apartemen FamilHaus Living ingin mengingatkan tagihan sewa unit ${item.aptUnit} (${item.periodeBayar}) sebesar ${formatRp(item.sisaTagihan)} dengan jatuh tempo pada ${formatIndonesianDate(item.jatuhTempo)}. Terima kasih.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export default function JtpsTrackingPage() {
  const { jtpsList } = useFinance();
  const [filterTab, setFilterTab] = useState<"Semua" | JtpsStatus>("Semua");
  const [monthFilter, setMonthFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const monthOptions = Array.from(
    new Set(jtpsList.map((j) => (j.jatuhTempo || "").slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)))
  ).sort().reverse();

  const monthScoped =
    monthFilter === "Semua"
      ? jtpsList
      : jtpsList.filter((j) => (j.jatuhTempo || "").slice(0, 7) === monthFilter);

  const nearDueCount = monthScoped.filter(
    (j) => j.status === "Mendekati JT"
  ).length;
  const overdueCount = monthScoped.filter(
    (j) => j.status === "Jatuh Tempo"
  ).length;
  const paidCount = monthScoped.filter((j) => j.status === "Lunas").length;

  const q = searchQuery.trim().toLowerCase();
  const filtered = monthScoped.filter((item) => {
    const matchesTab = filterTab === "Semua" || item.status === filterTab;
    const matchesSearch =
      !q ||
      item.aptUnit.toLowerCase().includes(q) ||
      item.namaPenyewa.toLowerCase().includes(q) ||
      item.periodeBayar.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
          JTPS Tracking
        </h1>
        <p className="text-[13px] text-slate-500 mt-0.5">
          Monitoring Jatuh Tempo Pembayaran Sewa unit apartemen dan kirim
          pengingat WhatsApp.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Lunas Bulan Ini
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1 tabular-nums">
              {paidCount}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Mendekati Jatuh Tempo
            </div>
            <div className="text-2xl font-bold text-[#D97706] mt-1 tabular-nums">
              {nearDueCount}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] text-[#D97706] flex items-center justify-center">
            <CalendarClock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Lewat Jatuh Tempo
            </div>
            <div className="text-2xl font-bold text-rose-600 mt-1 tabular-nums">
              {overdueCount}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          {(["Semua", "Lunas", "Mendekati JT", "Jatuh Tempo"] as const).map(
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
              aria-label="Filter Bulan JTPS"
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
              placeholder="Cari unit atau nama penyewa..."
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
                <th className="py-3.5 px-5">Apt / Unit</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4">Nama Penyewa</th>
                <th className="py-3.5 px-4">Harga Sewa / Sisa</th>
                <th className="py-3.5 px-4">Periode Bayar</th>
                <th className="py-3.5 px-4">Jatuh Tempo</th>
                <th className="py-3.5 px-5 text-right">Kirim WA Reminder</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-14 text-center text-xs text-slate-400"
                  >
                    Belum ada data JTPS Tracking.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-semibold text-slate-900 whitespace-nowrap">
                      {item.aptUnit}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          JTPS_BADGE[item.status]
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">
                        {item.namaPenyewa}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.noWhatsapp}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="font-semibold text-slate-900 tabular-nums">
                        {formatRp(item.hargaSewa)}
                      </div>
                      <div
                        className={`text-[11px] font-semibold tabular-nums ${
                          item.sisaTagihan > 0
                            ? "text-[#EA580C]"
                            : "text-emerald-600"
                        }`}
                      >
                        Sisa: {formatRp(item.sisaTagihan)}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {item.periodeBayar}
                    </td>

                    <td className="py-3.5 px-4 text-xs font-medium text-slate-800 whitespace-nowrap">
                      {formatIndonesianDate(item.jatuhTempo)}
                    </td>

                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      {item.sisaTagihan > 0 ? (
                        <a
                          href={buildWaReminderHref(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#22C55E] hover:bg-[#16A34A] text-white text-xs font-semibold transition-colors"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Kirim Reminder
                        </a>
                      ) : (
                        <span className="text-xs font-semibold text-emerald-600">
                          Sudah Lunas
                        </span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
