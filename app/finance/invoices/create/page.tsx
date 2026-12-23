"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
import { useAdmissions } from "@/lib/admission-store";
import { useMasterData } from "@/lib/master-data-store";
import {
  InvoiceCashOutItem,
  formatCurrencyInput,
  formatIndonesianDate,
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

export default function CreateInvoicePage() {
  const router = useRouter();
  const { addInvoice, jtpsList } = useFinance();
  const { admissions } = useAdmissions();
  const { properties, units } = useMasterData();
  const activeProperties = properties.filter((p) => p.status === "Aktif");

  const [kodeProperty, setKodeProperty] = useState("FHL-01");
  const [nomorProperty, setNomorProperty] = useState("");
  const [namaPenyewa, setNamaPenyewa] = useState("");
  const [jatuhTempo, setJatuhTempo] = useState("2026-12-30");
  const [residentMeta, setResidentMeta] = useState<{
    source: string;
    whatsapp?: string;
    kontrak?: string;
  } | null>(null);

  // 1. Pembayaran Sewa (Paid)
  const [dpStr, setDpStr] = useState("");
  const [tglDp, setTglDp] = useState("");
  const [fullStr, setFullStr] = useState("");
  const [tglFull, setTglFull] = useState("");

  // 2. Uang Jaminan (Deposit)
  const [dep1Str, setDep1Str] = useState("");
  const [tglDep1, setTglDep1] = useState("");
  const [dep2Str, setDep2Str] = useState("");
  const [tglDep2, setTglDep2] = useState("");

  // 3. Biaya Sewa & Periode
  const [biayaSewaStr, setBiayaSewaStr] = useState("");
  const [jumlahPeriodeStr, setJumlahPeriodeStr] = useState("1");

  // 4. Cash Out
  const [cashOuts, setCashOuts] = useState<InvoiceCashOutItem[]>([
    { id: "co-1", keterangan: "", qty: 1, hargaSatuan: 0 },
  ]);

  const [error, setError] = useState<string | null>(null);

  const availableUnits = useMemo(
    () => units.filter((u) => u.kodeProperty === kodeProperty),
    [units, kodeProperty]
  );

  const handlePropertyChange = (nextProp: string) => {
    setKodeProperty(nextProp);
    setNomorProperty("");
    setNamaPenyewa("");
    setResidentMeta(null);
  };

  const handleUnitChange = (unitNo: string) => {
    setNomorProperty(unitNo);
    if (!unitNo) {
      setNamaPenyewa("");
      setResidentMeta(null);
      return;
    }

    // Auto-pull resident & contract data from Tenant Admission first, then JTPS Tracking
    const admission = admissions.find(
      (a) => a.kodeProperty === kodeProperty && a.nomorProperty === unitNo
    );
    if (admission) {
      setNamaPenyewa(admission.nama);
      setBiayaSewaStr(admission.hargaSewa || "");
      setJumlahPeriodeStr(admission.periodePembayaran || "1");
      setDep1Str(admission.depositSewa || "");
      setTglDep1(admission.tanggalDeposit || "");
      setDep2Str(admission.depositTermin2 || "");
      setTglDep2(admission.tanggalDepositTermin2 || "");
      setResidentMeta({
        source: `Tenant Admission (${admission.id})`,
        whatsapp: admission.noWhatsapp,
        kontrak: `${formatIndonesianDate(
          admission.tanggalMulaiKontrak
        )} - ${formatIndonesianDate(admission.tanggalSelesaiKontrak)}`,
      });
      return;
    }

    const jtps = jtpsList.find((j) =>
      j.aptUnit.toLowerCase().includes(unitNo.toLowerCase())
    );
    if (jtps) {
      setNamaPenyewa(jtps.namaPenyewa);
      setBiayaSewaStr(formatNum(jtps.hargaSewa));
      setJatuhTempo(jtps.jatuhTempo);
      setResidentMeta({
        source: `JTPS Tracking (${jtps.id})`,
        whatsapp: jtps.noWhatsapp,
        kontrak: jtps.periodeBayar,
      });
      return;
    }

    setNamaPenyewa("");
    setResidentMeta(null);
  };

  // Calculations
  const jumlahPeriode = Math.max(1, Number(jumlahPeriodeStr) || 1);
  const totalPaid = useMemo(
    () => parseNum(dpStr) + parseNum(fullStr),
    [dpStr, fullStr]
  );
  const totalDeposit = useMemo(
    () => parseNum(dep1Str) + parseNum(dep2Str),
    [dep1Str, dep2Str]
  );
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
    if (!tglFull) setTglFull(new Date().toISOString().slice(0, 10));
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
    if (!kodeProperty || !nomorProperty || !namaPenyewa.trim() || !jatuhTempo) {
      setError(
        "Property, Nomor Property (Unit), Nama Penyewa, dan Jatuh Tempo wajib diisi."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setError(null);
    const cleanedCashOuts = cashOuts.filter(
      (c) => c.keterangan.trim() !== "" || c.hargaSatuan > 0
    );
    const created = addInvoice({
      kodeProperty,
      nomorProperty,
      namaPenyewa: namaPenyewa.trim(),
      jatuhTempo,
      jumlahTagihan: totalTagihan,
      terbayar: totalPaid,
      downPayment: parseNum(dpStr),
      tglDownPayment: tglDp,
      fullPayment: parseNum(fullStr),
      tglFullPayment: tglFull,
      depositTerm1: parseNum(dep1Str),
      tglDepositTerm1: tglDep1,
      depositTerm2: parseNum(dep2Str),
      tglDepositTerm2: tglDep2,
      biayaSewa: parseNum(biayaSewaStr),
      jumlahPeriode,
      cashOuts: cleanedCashOuts,
    });
    router.push(`/finance/invoices?created=${encodeURIComponent(created.id)}`);
  };

  const inputBase =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 transition-colors";
  const groupWrap =
    "flex h-10 w-full rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:border-[#EA580C] focus-within:ring-2 focus-within:ring-orange-100 transition-colors";
  const groupInput =
    "flex-1 min-w-0 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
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
            Create Penagihan
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Pilih Property dan Unit untuk menarik data penghuni secara otomatis.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Card Pilihan Property, Unit, Penghuni & Jatuh Tempo */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Property <span className="text-rose-500">*</span>
            </label>
            <select
              value={kodeProperty}
              onChange={(e) => handlePropertyChange(e.target.value)}
              className={inputBase}
            >
              {activeProperties.map((p) => (
                <option key={p.id} value={p.code}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nomor Property (Unit) <span className="text-rose-500">*</span>
            </label>
            <select
              value={nomorProperty}
              onChange={(e) => handleUnitChange(e.target.value)}
              className={inputBase}
            >
              <option value="">Pilih Nomor Unit</option>
              {availableUnits.map((u) => (
                <option key={u.unitNo} value={u.unitNo}>
                  {u.unitNo} ({u.type})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Penyewa <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={namaPenyewa}
              onChange={(e) => setNamaPenyewa(e.target.value)}
              placeholder="Otomatis dari unit / ketik manual"
              className={inputBase}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Jatuh Tempo <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={jatuhTempo}
              onChange={(e) => setJatuhTempo(e.target.value)}
              className={inputBase}
            />
          </div>
        </div>

        {residentMeta && (
          <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#065F46]">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-[#059669]" />
              Data ditarik otomatis dari {residentMeta.source}
            </span>
            {residentMeta.whatsapp && (
              <span className="inline-flex items-center gap-1">
                <User className="w-3.5 h-3.5" />
                WA: <strong>{residentMeta.whatsapp}</strong>
              </span>
            )}
            {residentMeta.kontrak && (
              <span className="inline-flex items-center gap-1">
                <CalendarClock className="w-3.5 h-3.5" />
                Kontrak: <strong>{residentMeta.kontrak}</strong>
              </span>
            )}
          </div>
        )}
      </div>

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-5">
          {/* Biaya Sewa & Periode */}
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

        {/* RIGHT PANEL */}
        <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-[15px] font-bold text-slate-900 border-b border-slate-100 pb-3">
              Faktur Berulang Sesuai Kontrak
            </h2>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center gap-2 text-slate-600 pb-1">
                <Building2 className="w-3.5 h-3.5 text-[#EA580C]" />
                <span>{kodeProperty}</span>
                <span>•</span>
                <Home className="w-3.5 h-3.5 text-amber-600" />
                <span className="font-semibold text-slate-900">
                  {nomorProperty || "-"}
                </span>
              </div>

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
              Simpan Invoice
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
