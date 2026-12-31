"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Info, Save } from "lucide-react";
import { useMaterials } from "@/lib/material-store";
import { useMasterData } from "@/lib/master-data-store";
import {
  MaterialTransaction,
  PaymentStatus,
  formatCurrencyInput,
  getPropertyLabel,
} from "@/lib/types";

function parseCurrency(val: string): number {
  const digits = val.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function formatNumber(n: number): string {
  return String(Math.max(0, Math.round(n))).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    "."
  );
}

interface MaterialTransactionFormProps {
  initialRecord?: MaterialTransaction;
  prefillMaterial?: string;
  prefillSatuan?: string;
  prefillHarga?: string;
  prefillTipe?: "Masuk" | "Keluar";
}

export function MaterialTransactionForm({
  initialRecord,
  prefillMaterial = "",
  prefillSatuan = "Pcs",
  prefillHarga = "",
  prefillTipe = "Masuk",
}: MaterialTransactionFormProps) {
  const router = useRouter();
  const { vendors, stocks, addTransaction, updateTransaction } =
    useMaterials();
  const { properties } = useMasterData();
  const activeProperties = properties.filter((p) => p.status === "Aktif");
  const isEdit = Boolean(initialRecord);

  const [tanggal, setTanggal] = useState(
    initialRecord?.tanggal ?? "2026-12-18"
  );
  const [tipeTransaksi, setTipeTransaksi] = useState<"Masuk" | "Keluar">(
    initialRecord?.tipeTransaksi ?? prefillTipe
  );
  const [kodeProperty, setKodeProperty] = useState(
    initialRecord?.kodeProperty ?? ""
  );
  const effectiveKodeProperty = activeProperties.some((p) => p.code === kodeProperty)
    ? kodeProperty
    : activeProperties[0]?.code || kodeProperty;
  const [namaVendor, setNamaVendor] = useState(
    initialRecord?.namaVendor ?? ""
  );
  const [namaMaterial, setNamaMaterial] = useState(
    initialRecord?.namaMaterial ?? prefillMaterial
  );
  const [satuan, setSatuan] = useState(
    initialRecord?.satuan ?? prefillSatuan
  );
  const [qtyStr, setQtyStr] = useState<string>(
    String(initialRecord?.qty ?? 1)
  );
  const qty = Math.max(1, Number(qtyStr) || 1);
  const [hargaSatuan, setHargaSatuan] = useState(
    initialRecord?.hargaSatuan ?? prefillHarga
  );
  const [statusPembayaran, setStatusPembayaran] = useState<PaymentStatus>(
    initialRecord?.statusPembayaran ?? "Unpaid"
  );
  const [metodePembayaran, setMetodePembayaran] = useState(
    initialRecord?.metodePembayaran ?? "Transfer Bank"
  );
  const [catatan, setCatatan] = useState(initialRecord?.catatan ?? "");
  const [error, setError] = useState<string | null>(null);

  const isNewVendor = useMemo(() => {
    const clean = namaVendor.trim().toLowerCase();
    if (!clean) return false;
    return !vendors.some((v) => v.namaVendor.toLowerCase() === clean);
  }, [namaVendor, vendors]);

  const totalHargaFormatted = useMemo(() => {
    const unitPrice = parseCurrency(hargaSatuan);
    return formatNumber(Math.max(1, qty || 1) * unitPrice);
  }, [hargaSatuan, qty]);

  const handleMaterialChange = (val: string) => {
    setNamaMaterial(val);
    const matched = stocks.find(
      (s) => s.namaMaterial.toLowerCase() === val.trim().toLowerCase()
    );
    if (matched) {
      setSatuan(matched.satuan);
      if (!hargaSatuan) setHargaSatuan(matched.hargaTerakhir);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tanggal || !namaMaterial.trim() || !namaVendor.trim()) {
      setError("Tanggal, Vendor, dan Nama Material wajib diisi.");
      return;
    }
    setError(null);

    const payload = {
      tanggal,
      tipeTransaksi,
      kodeProperty: effectiveKodeProperty,
      namaVendor: namaVendor.trim(),
      namaMaterial: namaMaterial.trim(),
      satuan,
      qty: Math.max(1, qty || 1),
      hargaSatuan: hargaSatuan || "0",
      totalHarga: totalHargaFormatted,
      statusPembayaran,
      metodePembayaran,
      catatan: catatan.trim(),
    };

    if (isEdit && initialRecord) {
      const { createdNewVendor } = updateTransaction(initialRecord.id, payload);
      const params = new URLSearchParams({ updated: initialRecord.id });
      if (createdNewVendor) params.set("newVendor", payload.namaVendor);
      router.push(`/material?${params.toString()}`);
    } else {
      const { transaction, createdNewVendor } = addTransaction(payload);
      const params = new URLSearchParams({ created: transaction.id });
      if (createdNewVendor) params.set("newVendor", transaction.namaVendor);
      router.push(`/material?${params.toString()}`);
    }
  };

  const inputBase =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 transition-colors";
  const groupWrap =
    "flex h-10 w-full rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:border-[#EA580C] focus-within:ring-2 focus-within:ring-orange-100 transition-colors";
  const groupInput =
    "flex-1 min-w-0 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/material"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke List Transaksi"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            {isEdit ? (
              <>
                Edit Transaksi —{" "}
                <span className="font-mono text-[#EA580C]">
                  {initialRecord?.id}
                </span>
              </>
            ) : (
              "Create Transaksi"
            )}
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            {isEdit
              ? "Perubahan data transaksi otomatis tersinkron ke Stok Material dan Pembayaran Vendor."
              : "Catat pembelian atau pemakaian material. Vendor baru otomatis tersimpan ke List Vendor."}
          </p>
        </div>
      </div>

      {!isEdit && prefillMaterial && (
        <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 flex items-center gap-2.5 text-xs text-[#065F46]">
          <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
          <span>
            Material <span className="font-semibold">{prefillMaterial}</span>{" "}
            sudah dipilih otomatis dari Stok Material. Silakan pilih{" "}
            <span className="font-semibold">Vendor</span> dan isi{" "}
            <span className="font-semibold">Quantity</span>.
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
      >
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-[15px] font-bold text-slate-900 border-b border-slate-100 pb-3">
            Detail Transaksi
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tipe Transaksi <span className="text-rose-500">*</span>
              </label>
              <select
                value={tipeTransaksi}
                onChange={(e) =>
                  setTipeTransaksi(e.target.value as "Masuk" | "Keluar")
                }
                className={inputBase}
              >
                <option value="Masuk">Masuk (Pembelian)</option>
                <option value="Keluar">Keluar (Pemakaian)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kode Property
              </label>
              <select
                value={effectiveKodeProperty}
                onChange={(e) => setKodeProperty(e.target.value)}
                className={inputBase}
              >
                {activeProperties.map((p) => (
                  <option key={p.id} value={p.code}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Vendor / Toko <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                list="vendor-list-options"
                value={namaVendor}
                onChange={(e) => setNamaVendor(e.target.value)}
                placeholder="Pilih atau ketik nama vendor baru..."
                className={inputBase}
              />
              <datalist id="vendor-list-options">
                {vendors.map((v) => (
                  <option key={v.id} value={v.namaVendor} />
                ))}
              </datalist>
              {isNewVendor && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium text-[#EA580C]">
                  <Info className="w-3.5 h-3.5 shrink-0" />
                  Vendor baru — otomatis ditambahkan ke List Vendor.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Material <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                list="material-stock-options"
                value={namaMaterial}
                onChange={(e) => handleMaterialChange(e.target.value)}
                placeholder="Pilih atau ketik nama material..."
                className={inputBase}
              />
              <datalist id="material-stock-options">
                {stocks.map((s) => (
                  <option key={s.id} value={s.namaMaterial} />
                ))}
              </datalist>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Quantity & Satuan <span className="text-rose-500">*</span>
              </label>
              <div className={groupWrap}>
                <input
                  type="text"
                  inputMode="numeric"
                  value={qtyStr}
                  onChange={(e) =>
                    setQtyStr(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="1"
                  className={groupInput}
                />
                <select
                  aria-label="Satuan"
                  value={satuan}
                  onChange={(e) => setSatuan(e.target.value)}
                  className="px-2.5 bg-slate-50 text-xs font-semibold text-slate-700 border-l border-slate-200 focus:outline-none"
                >
                  <option value="Pcs">Pcs</option>
                  <option value="Tabung">Tabung</option>
                  <option value="Batang">Batang</option>
                  <option value="Roll">Roll</option>
                  <option value="Box">Box</option>
                  <option value="Unit">Unit</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Harga Satuan (Rp)
              </label>
              <div className={groupWrap}>
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={hargaSatuan}
                  onChange={(e) =>
                    setHargaSatuan(formatCurrencyInput(e.target.value))
                  }
                  placeholder="150.000"
                  className={groupInput}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Status Pembayaran
              </label>
              <select
                value={statusPembayaran}
                onChange={(e) =>
                  setStatusPembayaran(e.target.value as PaymentStatus)
                }
                className={inputBase}
              >
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
                <option value="Partial">Partial</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Metode Pembayaran
              </label>
              <select
                value={metodePembayaran}
                onChange={(e) => setMetodePembayaran(e.target.value)}
                className={inputBase}
              >
                <option value="Transfer Bank">Transfer Bank</option>
                <option value="Cash">Cash</option>
                <option value="Tempo / Kredit">Tempo / Kredit</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Catatan
              </label>
              <input
                type="text"
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Catatan transaksi atau nomor nota..."
                className={inputBase}
              />
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5">
            <h2 className="text-[15px] font-bold text-slate-900">
              Ringkasan Transaksi
            </h2>
            <div className="space-y-2.5 text-xs pt-1">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Tipe</span>
                <span className="font-semibold text-slate-900">
                  {tipeTransaksi}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Property</span>
                <span className="font-medium text-slate-800 text-right">
                  {getPropertyLabel(effectiveKodeProperty)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Vendor</span>
                <span className="font-semibold text-slate-900 text-right">
                  {namaVendor.trim() || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Material</span>
                <span className="font-semibold text-slate-900 text-right">
                  {namaMaterial.trim() || "-"} ({qty} {satuan})
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-2.5 border-t border-slate-100 items-center">
                <span className="font-semibold text-slate-800">
                  Total Harga
                </span>
                <span className="text-base font-bold text-[#EA580C]">
                  Rp {totalHargaFormatted}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              {isEdit ? "Simpan Perubahan" : "Simpan Transaksi"}
            </button>
            <Link
              href="/material"
              className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
            >
              Batal
            </Link>
          </div>
        </div>
      </form>
    </div>
  );
}
