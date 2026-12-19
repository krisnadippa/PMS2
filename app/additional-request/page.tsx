"use client";

import { useDialog } from "@/components/confirm-dialog";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PlusCircle,
  Car,
  Search,
  Trash2,
  CheckCircle2,
  X,
} from "lucide-react";
import { useAdditionalRequests } from "@/lib/additional-store";
import { CalendarFilter } from "@/components/calendar-filter";
import {
  AdditionalItemStatus,
  AdditionalRequestType,
  getPropertyLabel,
} from "@/lib/types";

const STATUS_BADGE: Record<AdditionalItemStatus, string> = {
  Menunggu: "bg-amber-50 text-amber-700 border-amber-200",
  Diproses: "bg-sky-50 text-sky-700 border-sky-200",
  Selesai: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Aktif: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const REQUEST_TYPE_BADGE: Record<AdditionalRequestType, string> = {
  "Extra Access Card": "bg-violet-50 text-violet-700 border-violet-200",
  "Deep Cleaning": "bg-teal-50 text-teal-700 border-teal-200",
  Laundry: "bg-sky-50 text-sky-700 border-sky-200",
  "Parkir Bulanan": "bg-amber-50 text-amber-700 border-amber-200",
  "Tambah Furniture": "bg-orange-50 text-[#EA580C] border-orange-200",
};

function CreatedNotice() {
  const searchParams = useSearchParams();
  const createdId = searchParams.get("created");
  const [dismissed, setDismissed] = useState(false);

  if (!createdId || dismissed) return null;

  return (
    <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 text-sm text-[#065F46]">
        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
        <span>
          <span className="font-semibold">Data berhasil disimpan</span> (
          <span className="font-mono font-semibold">{createdId}</span>).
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

function ListContent() {
  const dialog = useDialog();
  const searchParams = useSearchParams();
  const initialTab =
    searchParams.get("tab") === "parkir" ? "parkir" : "semua";

  const { items, updateItemStatus, deleteItem } = useAdditionalRequests();
  const [categoryTab, setCategoryTab] = useState<"semua" | "request" | "parkir">(
    initialTab
  );
  const [dateFilter, setDateFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const dateOptions = items
    .map((item) => (item.createdAt || "").slice(0, 10))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesDate =
        dateFilter === "Semua" || (item.createdAt || "").slice(0, 10) === dateFilter;
      const matchesTab =
        categoryTab === "semua" || item.category === categoryTab;
      const matchesSearch =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.noUnit.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        (item.jenisRequest ?? "").toLowerCase().includes(q) ||
        (item.platNomor ?? "").toLowerCase().includes(q);
      return matchesDate && matchesTab && matchesSearch;
    });
  }, [items, categoryTab, dateFilter, searchQuery]);

  return (
    <div className="space-y-5">
      <CreatedNotice />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            List Additional & Request
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Daftar permintaan layanan tambahan dan member parkir tenant/owner.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <Link
            href="/additional-request/parking/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-orange-200 bg-[#FFF7ED] hover:bg-orange-100/70 text-[#EA580C] text-[13px] font-semibold transition-colors"
          >
            <Car className="w-4 h-4" />
            Member Parkir
          </Link>
          <Link
            href="/additional-request/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-[13px] font-semibold transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Create Request
          </Link>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          {(
            [
              { id: "semua", label: "Semua" },
              { id: "request", label: "Additional Request" },
              { id: "parkir", label: "Member Parkir" },
            ] as const
          ).map((tab) => {
            const active = categoryTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategoryTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-[#C2410C] text-white font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium"
                }`}
              >
                {tab.label}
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
              placeholder="Cari kode, nama, unit, plat nomor..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100"
            />
          </div>
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-5">Kode & Kategori</th>
                <th className="py-3.5 px-4">Pemohon / Nama</th>
                <th className="py-3.5 px-4">Property & Unit</th>
                <th className="py-3.5 px-4">Detail Request / Kendaraan</th>
                <th className="py-3.5 px-4">Biaya / Jumlah</th>
                <th className="py-3.5 px-4">Status</th>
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
                    Belum ada data Additional Request atau Member Parkir.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-4 px-5 align-top whitespace-nowrap">
                      <div className="font-mono text-xs font-semibold text-slate-800">
                        {item.id}
                      </div>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                          item.category === "parkir"
                            ? "bg-amber-50 text-amber-700 border-amber-200"
                            : "bg-sky-50 text-sky-700 border-sky-200"
                        }`}
                      >
                        {item.category === "parkir"
                          ? "Member Parkir"
                          : "Additional Req"}
                      </span>
                    </td>

                    <td className="py-4 px-4 align-top">
                      <div className="font-semibold text-slate-900">
                        {item.nama}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.category === "parkir"
                          ? item.email || "-"
                          : `Tagih Ke: ${item.tagihKe || "Tenant"}`}
                      </div>
                    </td>

                    <td className="py-4 px-4 align-top">
                      <div className="font-medium text-slate-800">
                        {item.kodeProperty
                          ? getPropertyLabel(item.kodeProperty)
                          : "Parkir Apartemen"}
                      </div>
                      <div className="text-xs font-semibold text-[#EA580C] mt-0.5">
                        Unit: {item.noUnit}
                      </div>
                    </td>

                    <td className="py-4 px-4 align-top">
                      {item.category === "parkir" ? (
                        <div className="space-y-1">
                          <div className="font-mono font-bold text-slate-900">
                            {item.platNomor}
                          </div>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-semibold border ${
                              item.jenisKendaraan === "MOBIL"
                                ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                                : "bg-emerald-50 text-emerald-700 border-emerald-200"
                            }`}
                          >
                            {item.jenisKendaraan}
                          </span>
                        </div>
                      ) : (
                        <div className="space-y-1">
                          {item.jenisRequest && (
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                                REQUEST_TYPE_BADGE[item.jenisRequest]
                              }`}
                            >
                              {item.jenisRequest}
                            </span>
                          )}
                          {item.keterangan && (
                            <div className="text-xs text-slate-500 max-w-xs">
                              {item.keterangan}
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <span className="font-semibold text-slate-900">
                        Rp {item.biaya}
                      </span>
                    </td>

                    <td className="py-4 px-4 align-top">
                      <div className="flex flex-col gap-1.5 items-start">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            STATUS_BADGE[item.status]
                          }`}
                        >
                          {item.status}
                        </span>
                        <select
                          aria-label={`Ubah status ${item.nama}`}
                          value={item.status}
                          onChange={(e) =>
                            updateItemStatus(
                              item.id,
                              e.target.value as AdditionalItemStatus
                            )
                          }
                          className="text-[11px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-600 focus:border-[#EA580C] focus:outline-none"
                        >
                          {(
                            [
                              "Menunggu",
                              "Diproses",
                              "Selesai",
                              "Aktif",
                            ] as const
                          ).map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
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
                  deleteItem(item.id);
                }
              }}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Hapus
                      </button>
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

export default function AdditionalRequestListPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Memuat daftar Additional & Request...
        </div>
      }
    >
      <ListContent />
    </Suspense>
  );
}
