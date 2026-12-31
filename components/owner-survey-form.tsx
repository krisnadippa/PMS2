"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MessageCircle, Save } from "lucide-react";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import { useMasterData } from "@/lib/master-data-store";
import { useDialog } from "@/components/confirm-dialog";
import { Time24hInput } from "@/components/time-24h-input";
import {
  OwnerShowUnit,
  formatIndonesianDate,
  getPropertyLabel,
} from "@/lib/types";

function formatWaHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "https://wa.me/";
  if (digits.startsWith("0")) return `https://wa.me/62${digits.slice(1)}`;
  return `https://wa.me/${digits}`;
}

export function OwnerSurveyForm({
  initialRecord,
}: {
  initialRecord?: OwnerShowUnit;
}) {
  const router = useRouter();
  const dialog = useDialog();
  const { addSurvey, updateSurvey } = useOwnerShowUnits();
  const { pics, properties } = useMasterData();
  const activePics = pics.filter((p) => p.status === "Aktif");
  const activeProperties = properties.filter((p) => p.status === "Aktif");
  const isEdit = Boolean(initialRecord);

  const [namaPemilik, setNamaPemilik] = useState(
    initialRecord?.namaPemilik ?? ""
  );
  const [noWhatsapp, setNoWhatsapp] = useState(
    initialRecord?.noWhatsapp ?? ""
  );
  const [kodeProperty, setKodeProperty] = useState(
    initialRecord?.kodeProperty ?? ""
  );
  const effectiveKodeProperty = activeProperties.some((p) => p.code === kodeProperty)
    ? kodeProperty
    : activeProperties[0]?.code || kodeProperty;
  const [noUnit, setNoUnit] = useState(initialRecord?.noUnit ?? "");
  const [tanggalSurvey, setTanggalSurvey] = useState(
    initialRecord?.tanggalSurvey ?? ""
  );
  const [jamSurvey, setJamSurvey] = useState(initialRecord?.jamSurvey ?? "");
  const [picSurvey, setPicSurvey] = useState(initialRecord?.picSurvey ?? "MAP");
  const [catatanStandardisasi, setCatatanStandardisasi] = useState(
    initialRecord?.catatanStandardisasi ?? ""
  );
  const [error, setError] = useState<string | null>(null);


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaPemilik.trim() || !effectiveKodeProperty || !noUnit) {
      await dialog.notify({
        title: "Data belum lengkap",
        message: "Nama Pemilik Unit, Kode Property, dan No. Unit wajib diisi.",
      });
      return;
    }
    setError(null);
    const okSave = await dialog.confirm({
      title: isEdit ? "Simpan perubahan survey?" : "Simpan Request Survey Owner?",
      message: isEdit
        ? `Perubahan data survey ${namaPemilik.trim()} akan disimpan.`
        : `Request survey untuk ${namaPemilik.trim()} (unit ${noUnit}) akan disimpan.`,
      confirmText: "Ya, Simpan",
    });
    if (!okSave) return;
    const payload = {
      namaPemilik: namaPemilik.trim(),
      noWhatsapp: noWhatsapp.trim(),
      kodeProperty: effectiveKodeProperty,
      noUnit,
      tanggalSurvey,
      jamSurvey,
      picSurvey,
      catatanStandardisasi: catatanStandardisasi.trim(),
    };

    if (isEdit && initialRecord) {
      updateSurvey(initialRecord.id, payload);
      router.push(
        `/owner-show-unit?updated=${encodeURIComponent(initialRecord.id)}`
      );
    } else {
      const created = addSurvey(payload);
      router.push(`/owner-show-unit?created=${encodeURIComponent(created.id)}`);
    }
  };

  const selectedPic = pics.find((p) => p.code === picSurvey);

  const inputBase =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 transition-colors";
  const groupWrap =
    "flex h-10 w-full rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:border-[#EA580C] focus-within:ring-2 focus-within:ring-orange-100 transition-colors";
  const groupInput =
    "flex-1 min-w-0 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/owner-show-unit"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke List Owner Show Unit"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            {isEdit
              ? `Edit Survey Owner — ${initialRecord?.id}`
              : "Request Survey Owner"}
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Jadwalkan survey & standardisasi unit milik owner sebelum kerjasama
            (PKS).
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-[15px] font-bold text-slate-900 border-b border-slate-100 pb-3">
            Data Pemilik Unit & Jadwal Survey
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Pemilik Unit <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={namaPemilik}
                onChange={(e) => setNamaPemilik(e.target.value)}
                placeholder="Ketik Nama Pemilik Unit"
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                No WhatsApp
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="tel"
                  value={noWhatsapp}
                  onChange={(e) => setNoWhatsapp(e.target.value)}
                  placeholder="0812 - 3456 - 7890"
                  className={inputBase}
                />
                <a
                  href={formatWaHref(noWhatsapp)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="h-10 px-3 shrink-0 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white inline-flex items-center gap-1.5 text-xs font-semibold transition-colors"
                  title="Buka WhatsApp"
                >
                  <MessageCircle className="w-4 h-4" />
                  WA
                </a>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kode Property <span className="text-rose-500">*</span>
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

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                No. Unit <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={noUnit}
                onChange={(e) => setNoUnit(e.target.value)}
                placeholder="Ketik No. Unit yang akan disurvey"
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Survey
              </label>
              <input
                type="date"
                value={tanggalSurvey}
                onChange={(e) => setTanggalSurvey(e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Jam Survey
              </label>
              <div className={groupWrap}>
                <Time24hInput
                  value={jamSurvey}
                  onChange={setJamSurvey}
                  className="border-0 rounded-none h-full"
                />
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-l border-slate-200">
                  WIB
                </span>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                PIC Survey
              </label>
              <select
                value={picSurvey}
                onChange={(e) => setPicSurvey(e.target.value)}
                className={inputBase}
              >
                {activePics.map((pic) => (
                  <option key={pic.code} value={pic.code}>
                    {pic.code} — {pic.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Catatan Standardisasi Unit
              </label>
              <textarea
                rows={4}
                value={catatanStandardisasi}
                onChange={(e) => setCatatanStandardisasi(e.target.value)}
                placeholder="Catatan kondisi unit, kelengkapan furniture, atau perbaikan yang dibutuhkan..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 resize-none"
              />
            </div>
          </div>
        </div>

        <div className="space-y-5 lg:sticky lg:top-24">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3.5">
            <h2 className="text-[15px] font-bold text-slate-900">
              Ringkasan Survey Owner
            </h2>
            <div className="space-y-2.5 text-xs pt-1">
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Pemilik Unit</span>
                <span className="font-semibold text-slate-900 text-right">
                  {namaPemilik.trim() || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Property</span>
                <span className="font-medium text-slate-800 text-right">
                  {getPropertyLabel(effectiveKodeProperty)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">No. Unit</span>
                <span className="font-semibold text-[#EA580C]">
                  {noUnit || "-"}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-slate-500">Jadwal Survey</span>
                <span className="font-semibold text-slate-900 text-right">
                  {tanggalSurvey ? formatIndonesianDate(tanggalSurvey) : "-"}{" "}
                  {jamSurvey ? `• ${jamSurvey} WIB` : ""}
                </span>
              </div>
              <div className="flex justify-between gap-2 pt-2 border-t border-slate-100">
                <span className="text-slate-500">PIC Survey</span>
                <span className="font-semibold text-slate-800 text-right">
                  {selectedPic ? `${selectedPic.code} — ${selectedPic.name}` : "-"}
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
              {isEdit ? "Simpan Perubahan" : "Simpan Survey Owner"}
            </button>
            <Link
              href="/owner-show-unit"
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
