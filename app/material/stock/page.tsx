"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  PlusCircle,
  Search,
  Boxes,
  AlertTriangle,
  CheckCircle2,
  Plus,
  X,
  ArrowRight,
} from "lucide-react";
import { useMaterials } from "@/lib/material-store";
import { MaterialStockItem } from "@/lib/types";

export default function MaterialStockPage() {
  const router = useRouter();
  const { stocks } = useMaterials();
  const [filterTab, setFilterTab] = useState<"Semua" | "Aman" | "Menipis">(
    "Semua"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmItem, setConfirmItem] = useState<MaterialStockItem | null>(
    null
  );

  const lowStockCount = stocks.filter((s) => s.stok <= s.minStok).length;
  const totalQty = stocks.reduce((acc, s) => acc + s.stok, 0);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return stocks.filter((s) => {
      const isLow = s.stok <= s.minStok;
      const matchesTab =
        filterTab === "Semua" ||
        (filterTab === "Menipis" && isLow) ||
        (filterTab === "Aman" && !isLow);
      const matchesSearch =
        !q ||
        s.namaMaterial.toLowerCase().includes(q) ||
        s.kodeMaterial.toLowerCase().includes(q) ||
        s.kategori.toLowerCase().includes(q);
      return matchesTab && matchesSearch;
    });
  }, [stocks, filterTab, searchQuery]);

  const handleProceedToTransaction = () => {
    if (!confirmItem) return;
    const params = new URLSearchParams({
      material: confirmItem.namaMaterial,
      satuan: confirmItem.satuan,
      harga: confirmItem.hargaTerakhir,
      tipe: "Masuk",
    });
    setConfirmItem(null);
    router.push(`/material/create?${params.toString()}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            Stok Material
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Pantau ketersediaan stok gudang. Penambahan stok wajib melalui
            transaksi material.
          </p>
        </div>

        <Link
          href="/material/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-[13px] font-semibold transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Create Transaksi
        </Link>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Jenis Material
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {stocks.length}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
            <Boxes className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Unit Stok
            </div>
            <div className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
              {totalQty}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Stok Menipis
            </div>
            <div className="text-2xl font-bold text-rose-600 mt-1 tabular-nums">
              {lowStockCount}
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
          {(["Semua", "Aman", "Menipis"] as const).map((tab) => {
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
                {tab === "Semua" ? "Semua" : `Stok ${tab}`}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode atau nama material..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-5">Kode</th>
                <th className="py-3.5 px-4">Nama Material</th>
                <th className="py-3.5 px-4">Kategori</th>
                <th className="py-3.5 px-4">Sisa Stok</th>
                <th className="py-3.5 px-4">Harga Terakhir</th>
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
                    Tidak ada data material.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const isLow = item.stok <= item.minStok;
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-700">
                        {item.kodeMaterial}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-slate-900">
                        {item.namaMaterial}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-slate-600">
                        {item.kategori}
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-900 tabular-nums">
                        {item.stok} {item.satuan}
                        <span className="block text-[11px] font-normal text-slate-400">
                          Min: {item.minStok} {item.satuan}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-slate-800 tabular-nums">
                        Rp {item.hargaTerakhir}
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            isLow
                              ? "bg-rose-50 text-rose-700 border-rose-200"
                              : "bg-emerald-50 text-emerald-700 border-emerald-200"
                          }`}
                        >
                          {isLow ? "Menipis" : "Aman"}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setConfirmItem(item)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-orange-200 bg-[#FFF7ED] hover:bg-orange-100/80 text-[#EA580C] text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Tambah Stok
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Validation Modal */}
      {confirmItem && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/40 flex items-center justify-center p-4"
          onClick={() => setConfirmItem(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-[#EA580C] flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    Tambah Stok Melalui Transaksi
                  </h3>
                  <p className="text-xs text-slate-500">
                    Validasi Penambahan Stok
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Untuk menambah stok{" "}
              <span className="font-bold text-slate-900">
                {confirmItem.namaMaterial}
              </span>{" "}
              ({confirmItem.kodeMaterial}), Anda harus membuat transaksi
              pembelian terlebih dahulu agar tercatat di riwayat transaksi dan
              vendor. Lanjutkan ke halaman{" "}
              <span className="font-semibold text-[#EA580C]">
                Create Transaksi
              </span>
              ?
            </p>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmItem(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleProceedToTransaction}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Ya, Buat Transaksi
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
