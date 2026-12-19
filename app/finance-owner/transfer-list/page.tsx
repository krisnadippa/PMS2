"use client";

import { useDialog } from "@/components/confirm-dialog";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Eye, Search, Send, Trash2, X } from "lucide-react";
import { useOwnerFinance } from "@/lib/owner-finance-store";
import { formatIndonesianDate } from "@/lib/types";

function formatRp(n: number): string {
  return (
    "Rp " +
    String(Math.max(0, Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  );
}

function CreatedBanner() {
  const searchParams = useSearchParams();
  const createdId = searchParams.get("created");
  const [dismissed, setDismissed] = useState(false);

  if (!createdId || dismissed) return null;

  return (
    <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 text-sm text-[#065F46]">
        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
        <span>
          <span className="font-semibold">
            Proses final transfer ke owner berhasil dicatat
          </span>{" "}
          (<span className="font-mono font-semibold">{createdId}</span>).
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

export default function TransferOwnerListPage() {
  const dialog = useDialog();
  const { transfers, deleteOwnerTransfer } = useOwnerFinance();
  const [monthFilter, setMonthFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewProof, setPreviewProof] = useState<{
    title: string;
    src: string;
  } | null>(null);

  const monthOptions = Array.from(
    new Set(transfers.map((t) => (t.tanggalTransfer || "").slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)))
  ).sort().reverse();

  const monthScoped =
    monthFilter === "Semua"
      ? transfers
      : transfers.filter((t) => (t.tanggalTransfer || "").slice(0, 7) === monthFilter);

  const q = searchQuery.trim().toLowerCase();
  const filteredTransfers = monthScoped.filter(
    (t) =>
      !q ||
      t.id.toLowerCase().includes(q) ||
      t.noProperti.toLowerCase().includes(q) ||
      t.namaOwner.toLowerCase().includes(q) ||
      t.noRekeningTujuan.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <CreatedBanner />
      </Suspense>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            List Transfer Owner
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Riwayat transfer DSP ke pemilik unit beserta bukti transfernya.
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

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="px-2 text-xs font-semibold text-slate-500">
          Total Transfer:{" "}
          <span className="text-slate-900">{filteredTransfers.length}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            aria-label="Filter Bulan Transfer Owner"
            value={monthFilter}
            onChange={(e) => setMonthFilter(e.target.value)}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:border-[#EA580C]"
          >
            <option value="Semua">Semua Bulan</option>
            {monthOptions.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <div className="relative flex-1 sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari kode, properti, owner, rekening..."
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
                <th className="py-3.5 px-5">Kode Transfer</th>
                <th className="py-3.5 px-4">Tanggal</th>
                <th className="py-3.5 px-4">No. Properti & Owner</th>
                <th className="py-3.5 px-4">Rekening Tujuan</th>
                <th className="py-3.5 px-4">Nominal DSP</th>
                <th className="py-3.5 px-4">Bukti</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {filteredTransfers.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-14 text-center text-xs text-slate-400"
                  >
                    Belum ada riwayat transfer owner.
                  </td>
                </tr>
              ) : (
                filteredTransfers.map((trf) => (
                  <tr
                    key={trf.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-800 whitespace-nowrap">
                      {trf.id}
                    </td>

                    <td className="py-3.5 px-4 text-xs text-slate-700 whitespace-nowrap">
                      {formatIndonesianDate(trf.tanggalTransfer)}
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">
                        {trf.noProperti}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {trf.namaOwner}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="text-xs font-semibold text-slate-800">
                        {trf.bankTujuan}
                      </div>
                      <div className="font-mono text-[11px] text-slate-500">
                        {trf.noRekeningTujuan}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 font-bold text-emerald-600 tabular-nums whitespace-nowrap">
                      {formatRp(trf.nominalTransfer)}
                    </td>

                    <td className="py-3.5 px-4 whitespace-nowrap">
                      {trf.buktiTransfer ? (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewProof({
                              title: `Bukti Transfer — ${trf.id} (${trf.namaOwner})`,
                              src: trf.buktiTransfer!,
                            })
                          }
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#EA580C]" />
                          Lihat Bukti
                        </button>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>

                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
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
                  deleteOwnerTransfer(trf.id);
                }
              }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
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
