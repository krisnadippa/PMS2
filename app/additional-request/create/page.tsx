"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { useAdditionalRequests } from "@/lib/additional-store";
import { useMasterData } from "@/lib/master-data-store";
import {
  ADDITIONAL_REQUEST_TYPES,
  AdditionalRequestType,
  formatCurrencyInput,
  getPropertyLabel,
} from "@/lib/types";

export default function CreateAdditionalRequestPage() {
  const router = useRouter();
  const { addItem } = useAdditionalRequests();
  const { properties, units } = useMasterData();
  const activeProperties = properties.filter((p) => p.status === "Aktif");

  const [kodeProperty, setKodeProperty] = useState("");
  const effectiveKodeProperty = activeProperties.some((p) => p.code === kodeProperty)
    ? kodeProperty
    : activeProperties[0]?.code || "";
  const [noUnit, setNoUnit] = useState("");
  const [nama, setNama] = useState("");
  const [jenisRequest, setJenisRequest] =
    useState<AdditionalRequestType>("Extra Access Card");
  const [tagihKe, setTagihKe] = useState<"Tenant" | "Owner" | "Management">(
    "Tenant"
  );
  const [biaya, setBiaya] = useState("");
  const [keterangan, setKeterangan] = useState("");
  const [error, setError] = useState<string | null>(null);

  const availableUnits = units.filter(
    (u) => u.kodeProperty === effectiveKodeProperty
  );

  const handlePropertyChange = (nextProp: string) => {
    setKodeProperty(nextProp);
    const valid = new Set(
      units.filter((u) => u.kodeProperty === nextProp).map((u) => u.unitNo)
    );
    if (!valid.has(noUnit)) setNoUnit("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      setError("Nama Pemohon wajib diisi.");
      return;
    }
    setError(null);
    const created = addItem({
      category: "request",
      kodeProperty: effectiveKodeProperty,
      noUnit: noUnit || "-",
      nama: nama.trim(),
      jenisRequest,
      tagihKe,
      biaya: biaya || "0",
      keterangan: keterangan.trim(),
    });
    router.push(`/additional-request?created=${encodeURIComponent(created.id)}`);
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
            Additional & Request
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Tambahkan permintaan layanan tambahan tenant/owner untuk diteruskan ke
            finance.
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
            Detail Permintaan Layanan
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kode Property
              </label>
              <select
                value={effectiveKodeProperty}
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
                No. Unit
              </label>
              <select
                value={noUnit}
                onChange={(e) => setNoUnit(e.target.value)}
                className={inputBase}
              >
                <option value="">Pilih Unit</option>
                {availableUnits.map((u) => (
                  <option key={u.id} value={u.unitNo}>
                    {u.unitId ? `${u.unitId} — ` : ""}
                    {u.unitNo} ({u.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Pemohon <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Nama Tenant / Owner"
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Jenis Request
              </label>
              <select
                value={jenisRequest}
                onChange={(e) =>
                  setJenisRequest(e.target.value as AdditionalRequestType)
                }
                className={inputBase}
              >
                {ADDITIONAL_REQUEST_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tagih Ke (Finance)
              </label>
              <select
                value={tagihKe}
                onChange={(e) =>
                  setTagihKe(
                    e.target.value as "Tenant" | "Owner" | "Management"
                  )
                }
                className={inputBase}
              >
                <option value="Tenant">Tenant</option>
                <option value="Owner">Owner</option>
                <option value="Management">Management</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Biaya (Rp)
              </label>
              <div className={groupWrap}>
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={biaya}
                  onChange={(e) => setBiaya(formatCurrencyInput(e.target.value))}
                  placeholder="150.000"
                  className={groupInput}
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Keterangan
              </label>
              <textarea
                rows={3}
                value={keterangan}
                onChange={(e) => setKeterangan(e.target.value)}
                placeholder="Detail tambahan..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 resize-none"
              />
            </div>
          </div>
        </div>

        {/* Right Summary & Submit */}
        <div className="space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5">
            <h2 className="text-[15px] font-bold text-slate-900">
              Ringkasan Request
            </h2>
            <div className="space-y-2.5 text-xs pt-1">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Property</span>
                <span className="font-medium text-slate-800 text-right">
                  {getPropertyLabel(kodeProperty)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">No. Unit</span>
                <span className="font-semibold text-slate-900">
                  {noUnit || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Pemohon</span>
                <span className="font-semibold text-slate-900">
                  {nama.trim() || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Jenis Request</span>
                <span className="font-semibold text-slate-900">
                  {jenisRequest}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Tagih Ke</span>
                <span className="font-semibold text-slate-800">{tagihKe}</span>
              </div>
              <div className="flex justify-between gap-2 pt-2.5 border-t border-slate-100 items-center">
                <span className="font-semibold text-slate-800">Biaya</span>
                <span className="text-base font-bold text-[#EA580C]">
                  Rp {biaya || "0"}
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
              Simpan Request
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
