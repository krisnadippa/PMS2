"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  Pencil,
  Search,
  Upload,
  X,
} from "lucide-react";
import { useMaterials } from "@/lib/material-store";
import {
  MaterialTransaction,
  PaymentStatus,
  compressImageFile,
  formatIndonesianDate,
} from "@/lib/types";

const PAYMENT_BADGE: Record<PaymentStatus, string> = {
  Unpaid: "bg-rose-50 text-rose-700 border-rose-200",
  Partial: "bg-amber-50 text-amber-700 border-amber-200",
  Paid: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export default function VendorPaymentPage() {
  const { transactions, vendors, markTransactionPaid, updatePaymentProof } =
    useMaterials();
  const [filterTab, setFilterTab] = useState<"Semua" | "Unpaid" | "Paid">(
    "Semua"
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Payment Modal State
  const [payingTx, setPayingTx] = useState<MaterialTransaction | null>(null);
  const [isProofEditOnly, setIsProofEditOnly] = useState(false);
  const [buktiBayar, setBuktiBayar] = useState<string | null>(null);
  const [copiedRek, setCopiedRek] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  // Preview Proof Lightbox State
  const [previewProof, setPreviewProof] = useState<{
    title: string;
    src: string;
  } | null>(null);

  const purchaseTransactions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return transactions
      .filter((t) => t.tipeTransaksi === "Masuk")
      .filter((t) => {
        const matchesTab =
          filterTab === "Semua" ||
          (filterTab === "Unpaid" && t.statusPembayaran !== "Paid") ||
          (filterTab === "Paid" && t.statusPembayaran === "Paid");
        const matchesSearch =
          !q ||
          t.id.toLowerCase().includes(q) ||
          t.namaVendor.toLowerCase().includes(q) ||
          t.namaMaterial.toLowerCase().includes(q);
        return matchesTab && matchesSearch;
      });
  }, [transactions, filterTab, searchQuery]);

  const findVendor = (tx: MaterialTransaction) =>
    vendors.find(
      (v) =>
        v.id === tx.vendorId ||
        v.namaVendor.toLowerCase() === tx.namaVendor.toLowerCase()
    );

  const openPayModal = (tx: MaterialTransaction, editProofOnly = false) => {
    setPayingTx(tx);
    setIsProofEditOnly(editProofOnly);
    setBuktiBayar(tx.buktiBayar ?? null);
    setCopiedRek(false);
    setUploadError(null);
  };

  const handleCopyRekening = async (noRek: string) => {
    try {
      await navigator.clipboard.writeText(noRek);
      setCopiedRek(true);
      setTimeout(() => setCopiedRek(false), 2000);
    } catch {
      // Fallback ignored
    }
  };

  const handleProofUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Ukuran file melebihi batas maksimal 10 MB.");
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setBuktiBayar(compressed);
    } catch {
      setUploadError("Gagal memproses gambar bukti bayar.");
    }
  };

  const handleConfirmPayment = () => {
    if (!payingTx) return;
    if (isProofEditOnly) {
      updatePaymentProof(payingTx.id, buktiBayar);
    } else {
      markTransactionPaid(payingTx.id, "Transfer Bank", buktiBayar);
    }
    setPayingTx(null);
    setBuktiBayar(null);
    setIsProofEditOnly(false);
  };

  const payingVendor = payingTx ? findVendor(payingTx) : undefined;

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            Pembayaran Vendor
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Kelola pelunasan tagihan pembelian material, rekening tujuan, dan
            bukti transfer vendor.
          </p>
        </div>

        <Link
          href="/material/vendors"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-[13px] font-semibold text-slate-700 transition-colors"
        >
          <CreditCard className="w-4 h-4 text-[#D49700]" />
          Kelola Rekening Vendor
        </Link>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          {(["Semua", "Unpaid", "Paid"] as const).map((tab) => {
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
                {tab === "Unpaid" ? "Belum Lunas" : tab}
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
            placeholder="Cari transaksi atau nama vendor..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#F5B417] focus:outline-none focus:ring-2 focus:ring-amber-100"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-5">Transaksi</th>
                <th className="py-3.5 px-4">Vendor & Rekening</th>
                <th className="py-3.5 px-4">Material</th>
                <th className="py-3.5 px-4">Total Tagihan</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {purchaseTransactions.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-14 text-center text-xs text-slate-400"
                  >
                    Belum ada tagihan pembayaran vendor.
                  </td>
                </tr>
              ) : (
                purchaseTransactions.map((tx) => {
                  const vendor = findVendor(tx);
                  return (
                    <tr
                      key={tx.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <div className="font-mono text-xs font-semibold text-slate-800">
                          {tx.id}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {formatIndonesianDate(tx.tanggal)}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">
                          {tx.namaVendor}
                        </div>
                        {vendor?.noRekening ? (
                          <div className="text-xs text-slate-500 mt-0.5">
                            {vendor.namaBank} •{" "}
                            <span className="font-mono font-semibold text-slate-700">
                              {vendor.noRekening}
                            </span>{" "}
                            ({vendor.atasNamaRekening})
                          </div>
                        ) : (
                          <Link
                            href={
                              vendor
                                ? `/material/vendors/edit?id=${encodeURIComponent(
                                    vendor.id
                                  )}`
                                : "/material/vendors"
                            }
                            className="text-[11px] text-[#D49700] hover:underline font-medium"
                          >
                            + Lengkapi No. Rekening
                          </Link>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-800">
                          {tx.namaMaterial}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {tx.qty} {tx.satuan}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900 tabular-nums whitespace-nowrap">
                        Rp {tx.totalHarga}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            PAYMENT_BADGE[tx.statusPembayaran]
                          }`}
                        >
                          {tx.statusPembayaran}
                        </span>
                        {tx.tanggalBayar && (
                          <div className="text-[11px] text-slate-400 mt-0.5">
                            Lunas: {formatIndonesianDate(tx.tanggalBayar)}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        {tx.statusPembayaran !== "Paid" ? (
                          <button
                            type="button"
                            onClick={() => openPayModal(tx, false)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#F5B417] hover:bg-[#E0A312] text-[#18181B] text-xs font-semibold transition-colors cursor-pointer"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            Bayar
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1.5">
                            {tx.buktiBayar && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewProof({
                                    title: `Bukti Bayar — ${tx.id} (${tx.namaVendor})`,
                                    src: tx.buktiBayar!,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-colors cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5 text-[#D49700]" />
                                Lihat Bukti
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openPayModal(tx, true)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit Bukti
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Pembayaran Vendor */}
      {payingTx && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/45 flex items-center justify-center p-4"
          onClick={() => setPayingTx(null)}
        >
          <div
            className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3.5">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {isProofEditOnly
                    ? "Edit Bukti Bayar"
                    : "Pembayaran Vendor"}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {payingTx.id} • {payingTx.namaVendor}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPayingTx(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Total Tagihan */}
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4 flex items-center justify-between">
              <div>
                <div className="text-[11px] font-medium text-slate-500">
                  Total Pembayaran
                </div>
                <div className="text-xs text-slate-700 mt-0.5">
                  {payingTx.namaMaterial} ({payingTx.qty} {payingTx.satuan})
                </div>
              </div>
              <div className="text-xl font-bold text-[#D49700] tabular-nums">
                Rp {payingTx.totalHarga}
              </div>
            </div>

            {/* Info Rekening + Copy Button */}
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Rekening Tujuan Transfer
              </div>

              {payingVendor?.noRekening ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-800">
                      {payingVendor.namaBank}
                    </div>
                    <div className="font-mono text-base font-bold text-slate-900 tracking-wide">
                      {payingVendor.noRekening}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      a.n.{" "}
                      {payingVendor.atasNamaRekening ||
                        payingVendor.namaVendor}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopyRekening(payingVendor.noRekening)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 text-xs font-semibold text-slate-700 transition-colors shrink-0 cursor-pointer"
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
                <div className="text-xs text-amber-700">
                  Nomor rekening vendor belum diisi. Anda dapat melengkapinya
                  di menu{" "}
                  <Link
                    href="/material/vendors"
                    className="font-semibold underline"
                  >
                    List Vendor
                  </Link>
                  .
                </div>
              )}
            </div>

            {/* Upload Bukti Bayar */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Upload Bukti Bayar
              </label>
              {uploadError && (
                <p className="text-xs text-rose-600">{uploadError}</p>
              )}
              <div className="relative h-32 rounded-xl border border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center">
                {buktiBayar ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={buktiBayar}
                      alt="Bukti Bayar"
                      className="w-full h-full object-contain bg-slate-50"
                    />
                    <button
                      type="button"
                      onClick={() => setBuktiBayar(null)}
                      className="absolute top-2 right-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 cursor-pointer"
                      aria-label="Hapus bukti"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </>
                ) : (
                  <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors p-3 text-center">
                    <Upload className="w-5 h-5 text-slate-400 mb-1" />
                    <span className="text-xs font-semibold text-slate-600">
                      Upload Bukti Transfer
                    </span>
                    <span className="text-[10px] text-slate-400">
                      PNG / JPG (Max 10 MB)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        handleProofUpload(e.target.files?.[0]);
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setPayingTx(null)}
                className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {isProofEditOnly ? "Simpan Bukti Bayar" : "Konfirmasi Bayar"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Lihat Bukti Bayar */}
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
