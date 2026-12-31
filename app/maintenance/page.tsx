"use client";

import { useDialog } from "@/components/confirm-dialog";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PlusCircle,
  Search,
  Pencil,
  Trash2,
  ArrowRight,
  CheckCircle2,
  X,
} from "lucide-react";
import { useWorkOrders } from "@/lib/maintenance-store";
import { CalendarFilter } from "@/components/calendar-filter";
import {
  PaymentStatus,
  WorkOrderStatus,
  formatIndonesianDate,
} from "@/lib/types";

const STATUS_TABS: ("Semua" | WorkOrderStatus)[] = [
  "Semua",
  "Baru",
  "Pengecekan",
  "Pengerjaan",
  "Selesai",
  "Batal",
];

const WORK_STATUS_BADGE: Record<WorkOrderStatus, string> = {
  Baru: "bg-slate-100 text-slate-700 border-slate-200",
  Pengecekan: "bg-sky-50 text-sky-700 border-sky-200",
  Pengerjaan: "bg-amber-50 text-amber-700 border-amber-200",
  Selesai: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Batal: "bg-rose-50 text-rose-700 border-rose-200",
};

const PAYMENT_BADGE: Record<PaymentStatus, string> = {
  Unpaid: "bg-rose-50 text-rose-700 border-rose-200",
  Partial: "bg-amber-50 text-amber-700 border-amber-200",
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function WorkOrderBanner() {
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
              ? "Perubahan Work Order berhasil disimpan"
              : "Work Order berhasil dibuat"}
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

export default function MaintenanceListPage() {
  const dialog = useDialog();
  const { workOrders, deleteWorkOrder } = useWorkOrders();

  const [statusFilter, setStatusFilter] = useState<string>("Semua");
  const [dateFilter, setDateFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const dateOptions = workOrders
    .map((item) => item.tanggalPengerjaan || "")
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workOrders.filter((item) => {
      const matchesDate =
        dateFilter === "Semua" || item.tanggalPengerjaan === dateFilter;
      const matchesStatus =
        statusFilter === "Semua" || item.statusPekerjaan === statusFilter;
      const matchesSearch =
        !q ||
        item.id.toLowerCase().includes(q) ||
        item.pekerjaan.toLowerCase().includes(q) ||
        item.keluhan.toLowerCase().includes(q) ||
        item.namaPetugas.toLowerCase().includes(q) ||
        item.nomorProperty.toLowerCase().includes(q) ||
        item.kodeProperty.toLowerCase().includes(q);
      return matchesDate && matchesStatus && matchesSearch;
    });
  }, [workOrders, statusFilter, dateFilter, searchQuery]);

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <WorkOrderBanner />
      </Suspense>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            List Request & Maintenance
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Daftar Work Order pengerjaan teknisi, vendor, dan progres
            penyelesaian.
          </p>
        </div>

        <Link
          href="/maintenance/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5B417] hover:bg-[#E0A312] text-[#18181B] text-[13px] font-semibold transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Create Work Order
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-[#E0A312] text-white font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <CalendarFilter
            mode="date"
            value={dateFilter}
            onChange={setDateFilter}
            highlightedValues={dateOptions}
          />
          <div className="relative flex-1 md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode, pekerjaan, petugas, unit..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#F5B417] focus:outline-none focus:ring-2 focus:ring-amber-100"
            />
          </div>
        </div>
      </div>

      {/* Clean Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-5">Kode</th>
                <th className="py-3.5 px-4">Property & Unit</th>
                <th className="py-3.5 px-4">Jadwal</th>
                <th className="py-3.5 px-4">Pekerjaan</th>
                <th className="py-3.5 px-4">Petugas</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="py-14 text-center text-xs text-slate-400"
                  >
                    Belum ada data Work Order.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-5 align-middle whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-slate-800">
                        {item.id}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <div className="font-semibold text-slate-900">
                        {item.kodeProperty}
                      </div>
                      <div className="text-xs text-[#D49700] font-medium">
                        {item.nomorProperty}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <div className="text-xs font-medium text-slate-800">
                        {formatIndonesianDate(item.tanggalPengerjaan)}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.jamMulai} - {item.jamSelesai} WIB
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle max-w-[240px]">
                      <div className="font-semibold text-slate-900 truncate">
                        {item.pekerjaan}
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {item.keluhan}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <div className="text-xs font-medium text-slate-800">
                        {item.namaPetugas}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.kodeVendor} • {item.kodePekerjaan}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <div className="font-bold text-slate-900 tabular-nums">
                        Rp {item.hargaTotal}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.kodePembayaran}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            WORK_STATUS_BADGE[item.statusPekerjaan]
                          }`}
                        >
                          {item.statusPekerjaan}
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            PAYMENT_BADGE[item.statusPembayaran]
                          }`}
                        >
                          {item.statusPembayaran}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-5 align-middle text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/maintenance/work-order?id=${encodeURIComponent(
                            item.id
                          )}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F5B417] hover:bg-[#E0A312] text-[#18181B] text-xs font-semibold transition-colors"
                          title="Lanjut ke Halaman Work Order"
                        >
                          Lanjut
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          href={`/maintenance/edit?id=${encodeURIComponent(
                            item.id
                          )}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#D49700] transition-colors"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={async () => {
                if (
                  await dialog.confirm({
                    title: "Hapus data ini?",
                    message: "Data akan dihapus permanen dan tidak bisa dikembalikan.",
                    confirmText: "Ya, Hapus",
                    variant: "danger",
                  })
                ) {
                  deleteWorkOrder(item.id);
                }
              }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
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
