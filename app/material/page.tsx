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
  CheckCircle2,
  X,
} from "lucide-react";
import { useMaterials } from "@/lib/material-store";
import { CalendarFilter } from "@/components/calendar-filter";
import { PaymentStatus, formatIndonesianDate } from "@/lib/types";

const PAYMENT_BADGE: Record<PaymentStatus, string> = {
  Unpaid: "bg-rose-50 text-rose-700 border-rose-200",
  Partial: "bg-amber-50 text-amber-700 border-amber-200",
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function TransactionBanner() {
  const searchParams = useSearchParams();
  const createdId = searchParams.get("created");
  const updatedId = searchParams.get("updated");
  const newVendor = searchParams.get("newVendor");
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
              ? "Perubahan transaksi berhasil disimpan"
              : "Transaksi material berhasil disimpan"}
          </span>{" "}
          (<span className="font-mono font-semibold">{activeId}</span>).
          {newVendor && (
            <>
              {" "}
              Vendor baru{" "}
              <span className="font-semibold">{newVendor}</span> otomatis
              ditambahkan ke List Vendor.
            </>
          )}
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

export default function MaterialTransactionsPage() {
  const dialog = useDialog();
  const { transactions, deleteTransaction } = useMaterials();
  const [filterTab, setFilterTab] = useState<string>("Semua");
  const [dateFilter, setDateFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const dateOptions = transactions
    .map((t) => t.tanggal || "")
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d));

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions.filter((t) => {
      const matchesDate = dateFilter === "Semua" || t.tanggal === dateFilter;
      const matchesTab =
        filterTab === "Semua" ||
        t.tipeTransaksi === filterTab ||
        t.statusPembayaran === filterTab;
      const matchesSearch =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.namaMaterial.toLowerCase().includes(q) ||
        t.namaVendor.toLowerCase().includes(q) ||
        t.kodeProperty.toLowerCase().includes(q);
      return matchesDate && matchesTab && matchesSearch;
    });
  }, [transactions, filterTab, dateFilter, searchQuery]);

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <TransactionBanner />
      </Suspense>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            List Transaksi Material
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Riwayat pembelian dan pemakaian material gudang FamilHaus Living.
          </p>
        </div>

        <Link
          href="/material/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5B417] hover:bg-[#E0A312] text-[#18181B] text-[13px] font-semibold transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Create Transaksi
        </Link>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          {(["Semua", "Masuk", "Keluar", "Unpaid", "Paid"] as const).map(
            (tab) => {
              const active = filterTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilterTab(tab)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                    active
                      ? "bg-[#E0A312] text-white font-semibold"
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
              placeholder="Cari kode, material, vendor..."
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#F5B417] focus:outline-none focus:ring-2 focus:ring-amber-100"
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
                <th className="py-3.5 px-5">Kode & Tanggal</th>
                <th className="py-3.5 px-4">Tipe</th>
                <th className="py-3.5 px-4">Material</th>
                <th className="py-3.5 px-4">Vendor</th>
                <th className="py-3.5 px-4">Qty</th>
                <th className="py-3.5 px-4">Total Harga</th>
                <th className="py-3.5 px-4">Pembayaran</th>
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
                    Belum ada transaksi material.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-5 align-middle whitespace-nowrap">
                      <div className="font-mono text-xs font-semibold text-slate-800">
                        {item.id}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {formatIndonesianDate(item.tanggal)}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-semibold border ${
                          item.tipeTransaksi === "Masuk"
                            ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                            : "bg-amber-50 text-[#D49700] border-amber-200"
                        }`}
                      >
                        {item.tipeTransaksi}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <div className="font-semibold text-slate-900">
                        {item.namaMaterial}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {item.kodeProperty}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle">
                      <div className="font-medium text-slate-800">
                        {item.namaVendor}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <span className="font-semibold text-slate-900">
                        {item.qty} {item.satuan}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <div className="font-bold text-slate-900 tabular-nums">
                        Rp {item.totalHarga}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        @{item.hargaSatuan}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          PAYMENT_BADGE[item.statusPembayaran]
                        }`}
                      >
                        {item.statusPembayaran}
                      </span>
                    </td>

                    <td className="py-3.5 px-5 align-middle text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/material/edit?id=${encodeURIComponent(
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
                  deleteTransaction(item.id);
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
