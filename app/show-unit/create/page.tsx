"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CalendarCheck, CheckCircle2 } from "lucide-react";
import { useShowUnits } from "@/lib/show-unit-store";
import { useMasterData } from "@/lib/master-data-store";
import { Time24hInput } from "@/components/time-24h-input";
import {
  REFERRAL_OPTIONS,
  UNIT_TYPE_OPTIONS,
  formatCurrencyInput,
  formatIndonesianDate,
  getPicLabel,
  getPropertyLabel,
} from "@/lib/types";

interface FormErrors {
  nama?: string;
  noWhatsapp?: string;
  tanggalShowUnit?: string;
  jamShowUnit?: string;
  kodeProperty?: string;
  kodePic?: string;
}

export default function CreateShowUnitPage() {
  const router = useRouter();
  const { addRequest } = useShowUnits();
  const { properties, pics } = useMasterData();
  const activeProperties = properties.filter((p) => p.status === "Aktif");
  const activePics = pics.filter((p) => p.status === "Aktif");

  const [nama, setNama] = useState("");
  const [noWhatsapp, setNoWhatsapp] = useState("");
  const [tanggalShowUnit, setTanggalShowUnit] = useState("");
  const [jamShowUnit, setJamShowUnit] = useState("");
  const [rencanaCheckIn, setRencanaCheckIn] = useState("");
  const [referral, setReferral] = useState("");
  const [namaReferral, setNamaReferral] = useState("");
  const [kodeProperty, setKodeProperty] = useState("");
  const [kodePic, setKodePic] = useState("");
  const [typeUnit, setTypeUnit] = useState("");
  const [rangeBudget, setRangeBudget] = useState("");
  const [catatanAwal, setCatatanAwal] = useState("");

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const nextErrors: FormErrors = {};
    if (!nama.trim()) nextErrors.nama = "Nama calon tenant wajib diisi.";
    if (!noWhatsapp.trim()) {
      nextErrors.noWhatsapp = "No WhatsApp wajib diisi.";
    } else if (noWhatsapp.replace(/\D/g, "").length < 8) {
      nextErrors.noWhatsapp = "Masukkan nomor WhatsApp yang valid.";
    }
    if (!tanggalShowUnit) {
      nextErrors.tanggalShowUnit = "Tanggal Show Unit wajib dipilih.";
    }
    if (!jamShowUnit) {
      nextErrors.jamShowUnit = "Jam Show Unit wajib diisi.";
    }
    if (!kodeProperty) {
      nextErrors.kodeProperty = "Kode Property wajib dipilih.";
    }
    if (!kodePic) {
      nextErrors.kodePic = "Kode PIC Show Unit wajib dipilih.";
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    const created = addRequest({
      nama: nama.trim(),
      noWhatsapp: noWhatsapp.trim(),
      tanggalShowUnit,
      jamShowUnit,
      rencanaCheckIn,
      referral,
      namaReferral: namaReferral.trim(),
      kodeProperty,
      kodePic,
      typeUnit,
      rangeBudget,
      catatanAwal: catatanAwal.trim(),
    });

    router.push(`/show-unit?created=${encodeURIComponent(created.id)}`);
  };

  const inputBase =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 transition-colors";
  const inputError =
    "border-rose-400 focus:border-rose-500 focus:ring-rose-100";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3.5">
        <Link
          href="/show-unit"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke List Show Unit"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            Request Show Unit
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Tambahkan jadwal kunjungan calon tenant baru secara manual dari
            admin.
          </p>
        </div>
      </div>

      {/* 2-Column Layout */}
      <form
        onSubmit={handleSubmit}
        noValidate
        className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
      >
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-[15px] font-bold text-slate-900">
              Data Calon Tenant & Jadwal
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Nama * */}
              <div>
                <label
                  htmlFor="nama"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Nama <span className="text-slate-700">*</span>
                </label>
                <input
                  id="nama"
                  type="text"
                  value={nama}
                  onChange={(e) => {
                    setNama(e.target.value);
                    if (errors.nama) setErrors({ ...errors, nama: undefined });
                  }}
                  placeholder="Ketik Nama Calon Tenant"
                  className={`${inputBase} ${errors.nama ? inputError : ""}`}
                />
                {errors.nama && (
                  <p className="text-xs text-rose-600 mt-1">{errors.nama}</p>
                )}
              </div>

              {/* No WhatsApp * */}
              <div>
                <label
                  htmlFor="noWhatsapp"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  No WhatsApp <span className="text-slate-700">*</span>
                </label>
                <input
                  id="noWhatsapp"
                  type="tel"
                  value={noWhatsapp}
                  onChange={(e) => {
                    setNoWhatsapp(e.target.value);
                    if (errors.noWhatsapp)
                      setErrors({ ...errors, noWhatsapp: undefined });
                  }}
                  placeholder="Contoh : 0000 - 1234 - 5678"
                  className={`${inputBase} ${
                    errors.noWhatsapp ? inputError : ""
                  }`}
                />
                {errors.noWhatsapp && (
                  <p className="text-xs text-rose-600 mt-1">
                    {errors.noWhatsapp}
                  </p>
                )}
              </div>

              {/* Tanggal Show Unit * */}
              <div>
                <label
                  htmlFor="tanggalShowUnit"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Tanggal Show Unit <span className="text-slate-700">*</span>
                </label>
                <input
                  id="tanggalShowUnit"
                  type="date"
                  value={tanggalShowUnit}
                  onChange={(e) => {
                    setTanggalShowUnit(e.target.value);
                    if (errors.tanggalShowUnit)
                      setErrors({ ...errors, tanggalShowUnit: undefined });
                  }}
                  className={`${inputBase} ${
                    errors.tanggalShowUnit ? inputError : ""
                  }`}
                />
                {errors.tanggalShowUnit ? (
                  <p className="text-xs text-rose-600 mt-1">
                    {errors.tanggalShowUnit}
                  </p>
                ) : (
                  <span className="block text-[11px] text-slate-400 mt-1">
                    dd/mm/tttt
                  </span>
                )}
              </div>

              {/* Jam Show Unit * */}
              <div>
                <label
                  htmlFor="jamShowUnit"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Jam Show Unit <span className="text-slate-700">*</span>
                </label>
                <div className="flex items-center">
                  <Time24hInput
                    id="jamShowUnit"
                    value={jamShowUnit}
                    onChange={(val) => {
                      setJamShowUnit(val);
                      if (errors.jamShowUnit)
                        setErrors({ ...errors, jamShowUnit: undefined });
                    }}
                    hasError={Boolean(errors.jamShowUnit)}
                    className="rounded-r-none border-r-0"
                  />
                  <span className="px-3.5 py-2.5 rounded-r-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    WIB
                  </span>
                </div>
                {errors.jamShowUnit ? (
                  <p className="text-xs text-rose-600 mt-1">
                    {errors.jamShowUnit}
                  </p>
                ) : (
                  <span className="block text-[11px] text-slate-400 mt-1">
                    --.-- WIB
                  </span>
                )}
              </div>

              {/* Rencana Check-in */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="rencanaCheckIn"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Rencana Check-in
                </label>
                <input
                  id="rencanaCheckIn"
                  type="date"
                  value={rencanaCheckIn}
                  onChange={(e) => setRencanaCheckIn(e.target.value)}
                  className={inputBase}
                />
                <span className="block text-[11px] text-slate-400 mt-1">
                  dd/mm/tttt
                </span>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-[15px] font-bold text-slate-900">
              Referral, Properti & Preferensi Unit
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Referral */}
              <div>
                <label
                  htmlFor="referral"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Referral
                </label>
                <select
                  id="referral"
                  value={referral}
                  onChange={(e) => setReferral(e.target.value)}
                  className={inputBase}
                >
                  <option value="">
                    Contoh : Agen / Security / Juru Parkir / Lainnya
                  </option>
                  {REFERRAL_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Nama Referral */}
              <div>
                <label
                  htmlFor="namaReferral"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Nama Referral
                </label>
                <input
                  id="namaReferral"
                  type="text"
                  value={namaReferral}
                  onChange={(e) => setNamaReferral(e.target.value)}
                  placeholder="Ketik Nama Referral"
                  className={inputBase}
                />
              </div>

              {/* Kode Property * */}
              <div>
                <label
                  htmlFor="kodeProperty"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Kode Property <span className="text-slate-700">*</span>
                </label>
                <select
                  id="kodeProperty"
                  value={kodeProperty}
                  onChange={(e) => {
                    setKodeProperty(e.target.value);
                    if (errors.kodeProperty)
                      setErrors({ ...errors, kodeProperty: undefined });
                  }}
                  className={`${inputBase} ${
                    errors.kodeProperty ? inputError : ""
                  }`}
                >
                  <option value="">Pilih Property</option>
                  {activeProperties.map((prop) => (
                    <option key={prop.id} value={prop.code}>
                      {prop.code} — {prop.name}
                    </option>
                  ))}
                </select>
                {errors.kodeProperty && (
                  <p className="text-xs text-rose-600 mt-1">
                    {errors.kodeProperty}
                  </p>
                )}
              </div>

              {/* Kode PIC Show Unit * */}
              <div>
                <label
                  htmlFor="kodePic"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Kode PIC Show Unit <span className="text-slate-700">*</span>
                </label>
                <select
                  id="kodePic"
                  value={kodePic}
                  onChange={(e) => {
                    setKodePic(e.target.value);
                    if (errors.kodePic)
                      setErrors({ ...errors, kodePic: undefined });
                  }}
                  className={`${inputBase} ${errors.kodePic ? inputError : ""}`}
                >
                  <option value="">Pilih Nama PIC FHL</option>
                  {activePics.map((pic) => (
                    <option key={pic.id} value={pic.code}>
                      {pic.code} — {pic.name}
                    </option>
                  ))}
                </select>
                {errors.kodePic && (
                  <p className="text-xs text-rose-600 mt-1">{errors.kodePic}</p>
                )}
              </div>

              {/* Type Unit Diminati */}
              <div>
                <label
                  htmlFor="typeUnit"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Type Unit Diminati
                </label>
                <select
                  id="typeUnit"
                  value={typeUnit}
                  onChange={(e) => setTypeUnit(e.target.value)}
                  className={inputBase}
                >
                  <option value="">Contoh : Studio / 1 BR / 2 BR / All</option>
                  {UNIT_TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Range Budget */}
              <div>
                <label
                  htmlFor="rangeBudget"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Range Budget
                </label>
                <div className="flex items-center">
                  <span className="px-3.5 py-2.5 rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                    Rp
                  </span>
                  <input
                    id="rangeBudget"
                    type="text"
                    inputMode="numeric"
                    value={rangeBudget}
                    onChange={(e) =>
                      setRangeBudget(formatCurrencyInput(e.target.value))
                    }
                    placeholder="Contoh : 4.000.000"
                    className={`${inputBase} rounded-l-none`}
                  />
                </div>
              </div>

              {/* Catatan Awal */}
              <div className="sm:col-span-2">
                <label
                  htmlFor="catatanAwal"
                  className="block text-xs font-semibold text-slate-700 mb-1.5"
                >
                  Catatan Awal
                </label>
                <textarea
                  id="catatanAwal"
                  rows={4}
                  maxLength={300}
                  value={catatanAwal}
                  onChange={(e) => setCatatanAwal(e.target.value)}
                  placeholder="Catatan Singkat Request Tertentu"
                  className={`${inputBase} resize-none`}
                />
                <div className="flex justify-end mt-1">
                  <span className="text-xs text-slate-400 tabular-nums">
                    {catatanAwal.length}/300
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-[15px] font-bold text-slate-900">
              Ringkasan Show Unit
            </h2>

            <div className="space-y-3 text-xs pt-1">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Calon Tenant</span>
                <span className="font-semibold text-slate-900 text-right">
                  {nama.trim() || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">No WhatsApp</span>
                <span className="font-medium text-slate-800 text-right">
                  {noWhatsapp.trim() || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Jadwal Show Unit</span>
                <span className="font-semibold text-slate-900 text-right">
                  {tanggalShowUnit
                    ? formatIndonesianDate(tanggalShowUnit)
                    : "-"}{" "}
                  {jamShowUnit ? `• ${jamShowUnit} WIB` : ""}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">Property</span>
                <span className="font-medium text-slate-800 text-right">
                  {kodeProperty ? getPropertyLabel(kodeProperty) : "-"}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500">PIC FHL</span>
                <span className="font-medium text-slate-800 text-right">
                  {kodePic ? getPicLabel(kodePic) : "-"}
                </span>
              </div>
              <div className="flex justify-between gap-3 pt-3 border-t border-slate-100 items-center">
                <span className="font-semibold text-slate-800">
                  Range Budget
                </span>
                <span className="text-base font-bold text-[#EA580C]">
                  {rangeBudget ? `Rp ${rangeBudget}` : "Rp -"}
                </span>
              </div>
            </div>

            <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3.5 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0 mt-0.5" />
              <div className="text-xs text-[#065F46] leading-relaxed">
                <span className="font-semibold block">
                  Otomatis Masuk List Show Unit
                </span>
                Data akan langsung tersimpan dan diarahkan ke halaman daftar
                show unit.
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <CalendarCheck className="w-4 h-4" />
              {isSubmitting ? "Menyimpan..." : "Simpan Show Unit"}
            </button>

            <Link
              href="/show-unit"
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
