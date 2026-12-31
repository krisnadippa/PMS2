"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Car, Save } from "lucide-react";
import { useAdditionalRequests } from "@/lib/additional-store";
import { useMasterData } from "@/lib/master-data-store";
import { formatCurrencyInput } from "@/lib/types";

export default function CreateParkingMemberPage() {
  const router = useRouter();
  const { addItem } = useAdditionalRequests();
  const { units } = useMasterData();

  const [noUnit, setNoUnit] = useState("");
  const [platNomor, setPlatNomor] = useState("");
  const [jenisKendaraan, setJenisKendaraan] = useState<"MOTOR" | "MOBIL">(
    "MOTOR"
  );
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [jumlah, setJumlah] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noUnit.trim() || !platNomor.trim() || !nama.trim()) {
      setError("No. Unit, Plat Nomor, dan Nama wajib diisi.");
      return;
    }
    setError(null);
    const created = addItem({
      category: "parkir",
      noUnit: noUnit.trim(),
      platNomor: platNomor.trim().toUpperCase(),
      jenisKendaraan,
      nama: nama.trim(),
      email: email.trim(),
      biaya: jumlah || "0",
    });
    router.push(
      `/additional-request?tab=parkir&created=${encodeURIComponent(created.id)}`
    );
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
          href="/additional-request"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke List Request"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            Daftar Member Parkir
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Daftarkan kendaraan tenant/owner untuk keanggotaan parkir bulanan.
          </p>
        </div>
      </div>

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
        {/* Left Form */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-[15px] font-bold text-slate-900 border-b border-slate-100 pb-3">
            Data Kendaraan & Pemilik
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                No. Unit <span className="text-rose-500">*</span>
              </label>
              <select
                value={noUnit}
                onChange={(e) => setNoUnit(e.target.value)}
                className={inputBase}
              >
                <option value="">Pilih Unit (Master Data)</option>
                {units.map((u) => (
                  <option key={u.id} value={u.unitId || u.unitNo}>
                    {u.kodeProperty} • {u.unitId ? `${u.unitId} — ` : ""}
                    {u.unitNo} ({u.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Plat Nomor <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={platNomor}
                onChange={(e) => setPlatNomor(e.target.value.toUpperCase())}
                placeholder="AD 5809 WU"
                className={`${inputBase} font-mono uppercase`}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Jenis
              </label>
              <select
                value={jenisKendaraan}
                onChange={(e) =>
                  setJenisKendaraan(e.target.value as "MOTOR" | "MOBIL")
                }
                className={inputBase}
              >
                <option value="MOTOR">MOTOR</option>
                <option value="MOBIL">MOBIL</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama Pemilik Kendaraan"
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tenant@email.com"
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Jumlah (Rp)
              </label>
              <div className={groupWrap}>
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={jumlah}
                  onChange={(e) =>
                    setJumlah(formatCurrencyInput(e.target.value))
                  }
                  placeholder="100.000"
                  className={groupInput}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Summary & Submit */}
        <div className="space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
                <Car className="w-4 h-4" />
              </div>
              <h2 className="text-[15px] font-bold text-slate-900">
                Ringkasan Parkir
              </h2>
            </div>

            <div className="space-y-2.5 text-xs pt-1">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">No. Unit</span>
                <span className="font-semibold text-slate-900">
                  {noUnit.trim() || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Plat Nomor</span>
                <span className="font-mono font-bold text-slate-900">
                  {platNomor.trim() || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Jenis</span>
                <span className="font-semibold text-slate-800">
                  {jenisKendaraan}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Nama</span>
                <span className="font-semibold text-slate-900">
                  {nama.trim() || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-2.5 border-t border-slate-100 items-center">
                <span className="font-semibold text-slate-800">Jumlah</span>
                <span className="text-base font-bold text-[#EA580C]">
                  Rp {jumlah || "0"}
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
              Simpan Member Parkir
            </button>
            <Link
              href="/additional-request"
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
