"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  CheckCircle2,
  Home,
  Plus,
  Save,
  User,
  X,
} from "lucide-react";
import { useFinance } from "@/lib/finance-store";
import {
  FinanceInvoice,
  InvoiceCashOutItem,
  formatCurrencyInput,
  formatIndonesianDate,
  getPropertyLabel,
} from "@/lib/types";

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

function EditInvoiceForm({ invoice }: { invoice: FinanceInvoice }) {
  const router = useRouter();
  const { updateInvoice } = useFinance();

  // 1. Pembayaran Sewa (Paid)
  const [dpStr, setDpStr] = useState(
    invoice.downPayment ? formatNum(invoice.downPayment) : ""
  );
  const [tglDp, setTglDp] = useState(invoice.tglDownPayment ?? "");
  const [fullStr, setFullStr] = useState(
    invoice.fullPayment !== undefined && invoice.fullPayment > 0
      ? formatNum(invoice.fullPayment)
      : invoice.terbayar > 0
      ? formatNum(invoice.terbayar)
      : ""
  );
  const [tglFull, setTglFull] = useState(invoice.tglFullPayment ?? "");

  // 2. Uang Jaminan (Deposit)
  const [dep1Str, setDep1Str] = useState(
    invoice.depositTerm1 ? formatNum(invoice.depositTerm1) : ""
  );
  const [tglDep1, setTglDep1] = useState(invoice.tglDepositTerm1 ?? "");
  const [dep2Str, setDep2Str] = useState(
    invoice.depositTerm2 ? formatNum(invoice.depositTerm2) : ""
  );
  const [tglDep2, setTglDep2] = useState(invoice.tglDepositTerm2 ?? "");

  // 3. Biaya Sewa & Periode
  const [biayaSewaStr, setBiayaSewaStr] = useState(
    invoice.biayaSewa
      ? formatNum(invoice.biayaSewa)
      : invoice.jumlahTagihan
      ? formatNum(invoice.jumlahTagihan)
      : ""
  );
  const [jumlahPeriodeStr, setJumlahPeriodeStr] = useState<string>(
    String(invoice.jumlahPeriode ?? 1)
  );

  // 4. Cash Out
  const [cashOuts, setCashOuts] = useState<InvoiceCashOutItem[]>(
    invoice.cashOuts && invoice.cashOuts.length > 0
      ? invoice.cashOuts
      : [{ id: "co-1", keterangan: "", qty: 1, hargaSatuan: 0 }]
  );

  // Computed Totals
  const totalPaid = useMemo(
    () => parseNum(dpStr) + parseNum(fullStr),
    [dpStr, fullStr]
  );
  const totalDeposit = useMemo(
    () => parseNum(dep1Str) + parseNum(dep2Str),
    [dep1Str, dep2Str]
  );
  const jumlahPeriode = Math.max(1, Number(jumlahPeriodeStr) || 1);

  const totalSewa = useMemo(
    () => parseNum(biayaSewaStr) * jumlahPeriode,
    [biayaSewaStr, jumlahPeriode]
  );
  const totalCashOut = useMemo(
    () =>
      cashOuts.reduce(
        (acc, item) =>
          acc + Math.max(1, item.qty || 1) * (item.hargaSatuan || 0),
        0
      ),
    [cashOuts]
  );

  const totalTagihan = totalSewa + totalDeposit + totalCashOut;
  const sisaHarusDibayar = Math.max(0, totalTagihan - totalPaid);

  const handlePayRemaining = () => {
    if (sisaHarusDibayar <= 0) return;
    const nextFull = parseNum(fullStr) + sisaHarusDibayar;
    setFullStr(formatNum(nextFull));
    if (!tglFull) {
      setTglFull(new Date().toISOString().slice(0, 10));
    }
  };

  const handleAddCashOut = () => {
    setCashOuts((prev) => [
      ...prev,
      {
        id: `co-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        keterangan: "",
        qty: 1,
        hargaSatuan: 0,
      },
    ]);
  };

  const handleUpdateCashOut = (
    id: string,
    patch: Partial<InvoiceCashOutItem>
  ) => {
    setCashOuts((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c))
    );
  };

  const handleRemoveCashOut = (id: string) => {
    setCashOuts((prev) =>
      prev.length > 1 ? prev.filter((c) => c.id !== id) : prev
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedCashOuts = cashOuts.filter(
      (c) => c.keterangan.trim() !== "" || c.hargaSatuan > 0
    );
    updateInvoice(invoice.id, {
      downPayment: parseNum(dpStr),
      tglDownPayment: tglDp,
      fullPayment: parseNum(fullStr),
      tglFullPayment: tglFull,
      depositTerm1: parseNum(dep1Str),
      tglDepositTerm1: tglDep1,
      depositTerm2: parseNum(dep2Str),
      tglDepositTerm2: tglDep2,
      biayaSewa: parseNum(biayaSewaStr),
      jumlahPeriode: Math.max(1, jumlahPeriode || 1),
      jumlahTagihan: totalTagihan,
      terbayar: totalPaid,
      cashOuts: cleanedCashOuts,
    });
    router.push(`/finance/invoices?updated=${encodeURIComponent(invoice.id)}`);
  };

  const inputBase =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 transition-colors";
  const groupWrap =
    "flex h-10 w-full rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:border-[#EA580C] focus-within:ring-2 focus-within:ring-orange-100 transition-colors";
  const groupInput =
    "flex-1 min-w-0 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/finance/invoices"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke List Invoice"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[20px] font-bold text-slate-900 tracking-tight">
            Edit Invoice —{" "}
            <span className="font-mono text-[#EA580C]">
              {invoice.nomorInvoice}
            </span>
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola pembayaran sewa, uang jaminan, biaya sewa, dan cash out
            unit.
          </p>
        </div>
      </div>

      {/* Info Card: Property, Nomor Property, Penyewa & Jatuh Tempo */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400">
                Property
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">
                {getPropertyLabel(invoice.kodeProperty)}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFFBEB] text-[#D97706] flex items-center justify-center shrink-0">
              <Home className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400">
                Nomor Property
              </div>
              <div className="text-sm font-bold text-[#EA580C] truncate">
                {invoice.nomorProperty}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400">
                Nama Penyewa
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">
                {invoice.namaPenyewa}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <CalendarClock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400">
                Jatuh Tempo
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">
                {formatIndonesianDate(invoice.jatuhTempo)}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {/* 1. Pembayaran Sewa (Paid) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center justify-center">
                  1
                </span>
                <h2 className="text-[15px] font-bold text-slate-900">
                  Pembayaran Sewa (Paid)
                </h2>
              </div>
              <span className="text-xs font-bold text-emerald-600 tabular-nums">
                Total Paid: {formatRp(totalPaid)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Down Payment
                </label>
                <div className={groupWrap}>
                  <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dpStr}
                    onChange={(e) =>
                      setDpStr(formatCurrencyInput(e.target.value))
                    }
                    placeholder="0"
                    className={groupInput}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tgl. Down Payment
                </label>
                <input
                  type="date"
                  value={tglDp}
                  onChange={(e) => setTglDp(e.target.value)}
                  className={inputBase}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Full Payment
                </label>
                <div className={groupWrap}>
                  <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={fullStr}
                    onChange={(e) =>
                      setFullStr(formatCurrencyInput(e.target.value))
                    }
                    placeholder="0"
                    className={groupInput}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tgl. Full Payment
                </label>
                <input
                  type="date"
                  value={tglFull}
                  onChange={(e) => setTglFull(e.target.value)}
                  className={inputBase}
                />
              </div>
            </div>
          </div>

          {/* 2. Uang Jaminan (Deposit) */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold flex items-center justify-center">
                  2
                </span>
                <h2 className="text-[15px] font-bold text-slate-900">
                  Uang Jaminan (Deposit)
                </h2>
              </div>
              <span className="text-xs font-bold text-amber-700 tabular-nums">
                Total Deposit: {formatRp(totalDeposit)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Deposit Term 1
                </label>
                <div className={groupWrap}>
                  <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dep1Str}
                    onChange={(e) =>
                      setDep1Str(formatCurrencyInput(e.target.value))
                    }
                    placeholder="0"
                    className={groupInput}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tgl. Deposit Term 1
                </label>
                <input
                  type="date"
                  value={tglDep1}
                  onChange={(e) => setTglDep1(e.target.value)}
                  className={inputBase}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Deposit Term 2
                </label>
                <div className={groupWrap}>
                  <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={dep2Str}
                    onChange={(e) =>
                      setDep2Str(formatCurrencyInput(e.target.value))
                    }
                    placeholder="0"
                    className={groupInput}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tgl. Deposit Term 2
                </label>
                <input
                  type="date"
                  value={tglDep2}
                  onChange={(e) => setTglDep2(e.target.value)}
                  className={inputBase}
                />
              </div>
            </div>
          </div>

          {/* 3. Biaya Sewa & Jumlah Periode */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-[15px] font-bold text-slate-900">
                Biaya Sewa & Periode
              </h2>
              <span className="text-xs font-bold text-[#EA580C] tabular-nums">
                Total Sewa: {formatRp(totalSewa)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Biaya Sewa
                </label>
                <div className={groupWrap}>
                  <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                    Rp
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={biayaSewaStr}
                    onChange={(e) =>
                      setBiayaSewaStr(formatCurrencyInput(e.target.value))
                    }
                    placeholder="0"
                    className={groupInput}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Jumlah Periode
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={jumlahPeriodeStr}
                  onChange={(e) =>
                    setJumlahPeriodeStr(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="1"
                  className={inputBase}
                />
              </div>
            </div>
          </div>

          {/* 4. Cash Out */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-[15px] font-bold text-slate-900">
                  Cash Out
                </h2>
                <p className="text-xs text-slate-500">
                  Catat biaya keluar terkait unit (DSP / IPL / Perbaikan)
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddCashOut}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-orange-200 bg-[#FFF7ED] hover:bg-orange-100/70 text-[#EA580C] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah Cash Out
              </button>
            </div>

            <div className="space-y-3">
              {cashOuts.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-12 gap-3 items-end"
                >
                  <div className="col-span-12 sm:col-span-6">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Req. Biaya
                    </label>
                    <input
                      type="text"
                      value={item.keterangan}
                      onChange={(e) =>
                        handleUpdateCashOut(item.id, {
                          keterangan: e.target.value,
                        })
                      }
                      placeholder="Ketik keterangan biaya keluar (DSP / IPL / Perbaikan)"
                      className={inputBase}
                    />
                  </div>

                  <div className="col-span-4 sm:col-span-2">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Jumlah
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={item.qty ? String(item.qty) : ""}
                      onChange={(e) => {
                        const raw = e.target.value.replace(/\D/g, "");
                        handleUpdateCashOut(item.id, {
                          qty: raw ? Number(raw) : 0,
                        });
                      }}
                      placeholder="1"
                      className={inputBase}
                    />
                  </div>

                  <div className="col-span-6 sm:col-span-3">
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Harga / Satuan (Rp)
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={
                        item.hargaSatuan ? formatNum(item.hargaSatuan) : ""
                      }
                      onChange={(e) =>
                        handleUpdateCashOut(item.id, {
                          hargaSatuan: parseNum(e.target.value),
                        })
                      }
                      placeholder="Ketik"
                      className={inputBase}
                    />
                  </div>

                  <div className="col-span-2 sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveCashOut(item.id)}
                      className="w-10 h-10 rounded-xl border border-slate-200 text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Hapus item cash out"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-sm">
              <span className="font-semibold text-slate-700">
                Total Cash Out:
              </span>
              <span className="font-bold text-rose-600 tabular-nums">
                {formatRp(totalCashOut)}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4 cols): Faktur Berulang Sesuai Kontrak & Actions */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-[15px] font-bold text-slate-900 border-b border-slate-100 pb-3">
              Faktur Berulang Sesuai Kontrak
            </h2>

            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Total Sewa</span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  {formatRp(totalSewa)}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Total Deposit</span>
                <span className="font-semibold text-slate-800 tabular-nums">
                  {formatRp(totalDeposit)}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Total Cash Out</span>
                <span className="font-semibold text-rose-600 tabular-nums">
                  + {formatRp(totalCashOut)}
                </span>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex justify-between gap-2">
                <span className="font-semibold text-slate-700">
                  Total Tagihan
                </span>
                <span className="font-bold text-slate-900 tabular-nums">
                  {formatRp(totalTagihan)}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-slate-500">
                  Sudah Terbayar (DP + Full)
                </span>
                <span className="font-bold text-emerald-600 tabular-nums">
                  {formatRp(totalPaid)}
                </span>
              </div>

              <div className="pt-3 border-t border-slate-100 flex justify-between gap-2 items-center">
                <span className="font-bold text-slate-800">
                  Sisa Harus Dibayar
                </span>
                <span className="text-lg font-bold text-[#EA580C] tabular-nums">
                  {formatRp(sisaHarusDibayar)}
                </span>
              </div>
            </div>

            {sisaHarusDibayar > 0 && (
              <button
                type="button"
                onClick={handlePayRemaining}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#059669] hover:bg-[#047857] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                Bayar Lunas Sisa ({formatRp(sisaHarusDibayar)})
              </button>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Simpan Perubahan
            </button>
            <Link
              href="/finance/invoices"
              className="w-full inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-medium text-slate-700 transition-colors"
            >
              Batal
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}

function EditInvoiceContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { invoices } = useFinance();

  const invoice = invoices.find((inv) => inv.id === id);

  if (!invoice) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-800">
          Data Invoice tidak ditemukan.
        </p>
        <Link
          href="/finance/invoices"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-semibold hover:bg-[#C2410C] transition-colors"
        >
          Kembali ke List Invoice
        </Link>
      </div>
    );
  }

  return <EditInvoiceForm key={invoice.id} invoice={invoice} />;
}

export default function EditInvoicePage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Memuat data Invoice...
        </div>
      }
    >
      <EditInvoiceContent />
    </Suspense>
  );
}
