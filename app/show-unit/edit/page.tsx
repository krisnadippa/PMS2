"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  MessageCircle,
  Plus,
  Trash2,
  Upload,
  X,
  Save,
} from "lucide-react";
import { useShowUnits } from "@/lib/show-unit-store";
import { useMasterData } from "@/lib/master-data-store";
import { Time24hInput } from "@/components/time-24h-input";
import {
  DoneShowUnitEntry,
  REFERRAL_OPTIONS,
  ShowUnitRequest,
  UNIT_TYPE_OPTIONS,
  compressImageFile,
  formatCurrencyInput,
  formatDashedDate,
} from "@/lib/types";

function createEmptyDoneEntry(): DoneShowUnitEntry {
  return {
    id: `done-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    unitNo: "",
    photos: [null, null, null, null],
  };
}

function formatWaHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "#";
  if (digits.startsWith("0")) return `https://wa.me/62${digits.slice(1)}`;
  return `https://wa.me/${digits}`;
}

function EditShowUnitForm({ record }: { record: ShowUnitRequest }) {
  const router = useRouter();
  const { updateRequest } = useShowUnits();
  const { properties, units, pics } = useMasterData();
  const activeProperties = properties.filter((p) => p.status === "Aktif");
  const activePics = pics.filter((p) => p.status === "Aktif");

  // Left form states (initialized from record)
  const [nama, setNama] = useState(record.nama);
  const [noWhatsapp, setNoWhatsapp] = useState(record.noWhatsapp);
  const [tanggalShowUnit, setTanggalShowUnit] = useState(
    record.tanggalShowUnit
  );
  const [jamShowUnit, setJamShowUnit] = useState(record.jamShowUnit);
  const [rencanaCheckIn, setRencanaCheckIn] = useState(record.rencanaCheckIn);
  const [referral, setReferral] = useState(record.referral);
  const [namaReferral, setNamaReferral] = useState(record.namaReferral);
  const [kodeProperty, setKodeProperty] = useState(record.kodeProperty);
  const [kodePic, setKodePic] = useState(record.kodePic);
  const [typeUnit, setTypeUnit] = useState(record.typeUnit);
  const [rangeBudget, setRangeBudget] = useState(record.rangeBudget);
  const [catatanAwal, setCatatanAwal] = useState(record.catatanAwal);

  // Right panel: Done Show Unit entries
  const [doneEntries, setDoneEntries] = useState<DoneShowUnitEntry[]>(() =>
    record.doneShowUnits && record.doneShowUnits.length > 0
      ? record.doneShowUnits
      : [createEmptyDoneEntry()]
  );

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [enlargedPhoto, setEnlargedPhoto] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const availableUnits = useMemo(
    () =>
      units.filter(
        (u) =>
          u.kodeProperty === kodeProperty &&
          (u.status === "Tersedia" ||
            doneEntries.some((entry) => entry.unitNo === u.unitNo))
      ),
    [units, kodeProperty, doneEntries]
  );

  const handlePropertyChange = (nextProp: string) => {
    setKodeProperty(nextProp);
    const validUnits = new Set(
      units.filter((u) => u.kodeProperty === nextProp).map((u) => u.unitNo)
    );
    // Reset any unit selection that does not belong to the newly chosen property
    setDoneEntries((prev) =>
      prev.map((entry) => ({
        ...entry,
        unitNo: validUnits.has(entry.unitNo) ? entry.unitNo : "",
      }))
    );
  };

  const handleUnitChange = (entryId: string, unitNo: string) => {
    setDoneEntries((prev) =>
      prev.map((e) => (e.id === entryId ? { ...e, unitNo } : e))
    );
  };

  const handlePhotoUpload = async (
    entryId: string,
    slotIndex: number,
    file: File | undefined
  ) => {
    if (!file) return;
    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Ukuran file melebihi batas maksimal 10 MB.");
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setDoneEntries((prev) =>
        prev.map((entry) => {
          if (entry.id !== entryId) return entry;
          const nextPhotos = [...entry.photos];
          nextPhotos[slotIndex] = compressed;
          return { ...entry, photos: nextPhotos };
        })
      );
    } catch {
      setUploadError("Gagal memproses gambar.");
    }
  };

  const handleRemovePhoto = (entryId: string, slotIndex: number) => {
    setDoneEntries((prev) =>
      prev.map((entry) => {
        if (entry.id !== entryId) return entry;
        const nextPhotos = [...entry.photos];
        nextPhotos[slotIndex] = null;
        return { ...entry, photos: nextPhotos };
      })
    );
  };

  const handleAddDoneEntry = () => {
    setDoneEntries((prev) => [...prev, createEmptyDoneEntry()]);
  };

  const handleRemoveDoneEntry = (entryId: string) => {
    setDoneEntries((prev) =>
      prev.length > 1 ? prev.filter((e) => e.id !== entryId) : prev
    );
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !nama.trim() ||
      !noWhatsapp.trim() ||
      !tanggalShowUnit ||
      !jamShowUnit ||
      !kodeProperty ||
      !kodePic
    ) {
      setFormError("Mohon lengkapi seluruh field bertanda * pada data Show Unit.");
      return;
    }

    setFormError(null);
    const hasCompletedUnit = doneEntries.some(
      (entry) => entry.unitNo !== "" || entry.photos.some((p) => p !== null)
    );

    updateRequest(record.id, {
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
      doneShowUnits: doneEntries,
      status:
        hasCompletedUnit && record.status === "Terjadwal"
          ? "Selesai"
          : record.status,
    });

    router.push(`/show-unit?updated=${encodeURIComponent(record.id)}`);
  };

  const inputBase =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#F5B417] focus:outline-none focus:ring-2 focus:ring-amber-100 transition-colors";

  return (
    <form onSubmit={handleSave} className="space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/show-unit"
            className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
            aria-label="Kembali ke List Show Unit"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-[20px] font-bold text-slate-900 tracking-tight">
              Edit Show Unit —{" "}
              <span className="font-mono text-[#D49700]">{record.id}</span>
            </h1>
            <p className="text-xs text-slate-500">
              Perbarui data calon tenant di kiri dan unggah bukti unit yang
              ditampilkan di kanan.
            </p>
          </div>
        </div>
      </div>

      {formError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
          {formError}
        </div>
      )}

      {/* 2-Column Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Show Unit Form (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 mx-auto pl-8">
              Show Unit
            </h2>
            <Link
              href="/show-unit/create"
              className="text-xs font-semibold text-slate-500 hover:text-[#D49700] transition-colors shrink-0"
            >
              + Baru
            </Link>
          </div>

          {/* Nama * */}
          <div>
            <label
              htmlFor="edit-nama"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nama <span className="text-rose-500">*</span>
            </label>
            <input
              id="edit-nama"
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              className={`${inputBase} bg-slate-50/70`}
            />
          </div>

          {/* No WhatsApp * + WA Button */}
          <div>
            <label
              htmlFor="edit-wa"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              No WhatsApp <span className="text-rose-500">*</span>
            </label>
            <div className="flex items-center gap-2">
              <input
                id="edit-wa"
                type="tel"
                value={noWhatsapp}
                onChange={(e) => setNoWhatsapp(e.target.value)}
                className={`${inputBase} bg-slate-50/70`}
              />
              <a
                href={formatWaHref(noWhatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 shrink-0 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white flex items-center justify-center transition-colors"
                title="Hubungi via WhatsApp"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          {/* Tanggal, Jam WIB, Rencana Check-in */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label
                htmlFor="edit-tgl"
                className="block text-[11px] font-semibold text-slate-700 mb-1.5"
              >
                Tanggal Show Unit <span className="text-rose-500">*</span>
              </label>
              <input
                id="edit-tgl"
                type="date"
                value={tanggalShowUnit}
                onChange={(e) => setTanggalShowUnit(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs text-slate-800 focus:border-[#F5B417] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="edit-jam"
                className="block text-[11px] font-semibold text-slate-700 mb-1.5"
              >
                Jam Show Unit <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-1.5">
                <Time24hInput
                  id="edit-jam"
                  value={jamShowUnit}
                  onChange={setJamShowUnit}
                  className="bg-slate-50/70"
                />
                <span className="text-[11px] font-bold text-slate-700">
                  WIB
                </span>
              </div>
            </div>

            <div>
              <label
                htmlFor="edit-checkin"
                className="block text-[11px] font-semibold text-slate-700 mb-1.5"
              >
                Rencana Check-in
              </label>
              <input
                id="edit-checkin"
                type="date"
                value={rencanaCheckIn}
                onChange={(e) => setRencanaCheckIn(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-xs text-slate-800 focus:border-[#F5B417] focus:outline-none"
              />
            </div>
          </div>

          {/* Referral */}
          <div>
            <label
              htmlFor="edit-referral"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Referral
            </label>
            <select
              id="edit-referral"
              value={referral}
              onChange={(e) => setReferral(e.target.value)}
              className={inputBase}
            >
              <option value="">Pilih Referral</option>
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
              htmlFor="edit-nama-referral"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Nama Referral
            </label>
            <input
              id="edit-nama-referral"
              type="text"
              value={namaReferral}
              onChange={(e) => setNamaReferral(e.target.value)}
              placeholder="Ketik Nama Referral"
              className={`${inputBase} bg-slate-50/70`}
            />
          </div>

          {/* Kode Property * */}
          <div>
            <label
              htmlFor="edit-property"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Kode Property <span className="text-rose-500">*</span>
            </label>
            <select
              id="edit-property"
              value={kodeProperty}
              onChange={(e) => handlePropertyChange(e.target.value)}
              className={inputBase}
            >
              <option value="">Pilih Property</option>
              {activeProperties.map((prop) => (
                <option key={prop.id} value={prop.code}>
                  {prop.code} — {prop.name}
                </option>
              ))}
            </select>
          </div>

          {/* Kode PIC Show Unit * */}
          <div>
            <label
              htmlFor="edit-pic"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Kode PIC Show Unit <span className="text-rose-500">*</span>
            </label>
            <select
              id="edit-pic"
              value={kodePic}
              onChange={(e) => setKodePic(e.target.value)}
              className={inputBase}
            >
              <option value="">Pilih Nama PIC FHL</option>
              {activePics.map((pic) => (
                <option key={pic.id} value={pic.code}>
                  {pic.code} — {pic.name}
                </option>
              ))}
            </select>
          </div>

          {/* Type Unit & Range Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="edit-type"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Type Unit Diminati
              </label>
              <select
                id="edit-type"
                value={typeUnit}
                onChange={(e) => setTypeUnit(e.target.value)}
                className={inputBase}
              >
                <option value="">Pilih Type</option>
                {UNIT_TYPE_OPTIONS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-budget"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Range Budget
              </label>
              <div className="flex items-center">
                <span className="px-3 py-2.5 rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                  Rp
                </span>
                <input
                  id="edit-budget"
                  type="text"
                  inputMode="numeric"
                  value={rangeBudget}
                  onChange={(e) =>
                    setRangeBudget(formatCurrencyInput(e.target.value))
                  }
                  placeholder="4.000.000"
                  className={`${inputBase} rounded-l-none`}
                />
              </div>
            </div>
          </div>

          {/* Catatan Awal */}
          <div>
            <label
              htmlFor="edit-catatan"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Catatan Awal
            </label>
            <textarea
              id="edit-catatan"
              rows={3}
              maxLength={300}
              value={catatanAwal}
              onChange={(e) => setCatatanAwal(e.target.value)}
              placeholder="Catatan Singkat Request Tertentu"
              className={`${inputBase} resize-none`}
            />
            <div className="flex justify-end mt-1">
              <span className="text-[11px] text-slate-400 tabular-nums">
                {catatanAwal.length}/300
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT PANEL: Done Show Unit Upload Cards (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900 mx-auto">
              Done Show Unit
            </h2>
          </div>

          {uploadError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700 flex items-center justify-between">
              <span>{uploadError}</span>
              <button
                type="button"
                onClick={() => setUploadError(null)}
                className="text-rose-500 hover:text-rose-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="space-y-4">
            {doneEntries.map((entry, idx) => (
              <div
                key={entry.id}
                className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-4"
              >
                {/* Header Summary Row inside Card */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                    <div>
                      <div className="text-[11px] text-slate-400">Nama</div>
                      <div className="font-bold text-slate-900">
                        {nama.trim() || "-"}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-400">Property</div>
                      <div className="font-bold text-slate-900">
                        {kodeProperty || "-"}
                      </div>
                    </div>

                    <div className="min-w-[180px]">
                      <div className="text-[11px] text-slate-400 mb-0.5">
                        No. Unit
                      </div>
                      <select
                        aria-label={`Pilih No. Unit ${idx + 1}`}
                        value={entry.unitNo}
                        onChange={(e) =>
                          handleUnitChange(entry.id, e.target.value)
                        }
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#F5B417] focus:outline-none"
                      >
                        <option value="">
                          {availableUnits.length > 0
                            ? "Pilih No. Unit"
                            : "Pilih Property dulu"}
                        </option>
                        {availableUnits.map((u) => (
                          <option
                            key={u.id}
                            value={u.unitNo}
                            disabled={u.status !== "Tersedia" && entry.unitNo !== u.unitNo}
                          >
                            {u.unitNo} ({u.type})
                            {u.status !== "Tersedia" ? ` — ${u.status}` : ""}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-400">Tgl. S.U</div>
                      <div className="font-bold text-slate-900">
                        {formatDashedDate(tanggalShowUnit)}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-400">Jam</div>
                      <div className="font-bold text-slate-900">
                        {jamShowUnit || "--:--"}
                      </div>
                    </div>

                    <div>
                      <div className="text-[11px] text-slate-400">PIC</div>
                      <div className="font-bold text-slate-900">
                        {kodePic || "-"}
                      </div>
                    </div>
                  </div>

                  {doneEntries.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveDoneEntry(entry.id)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Hapus kartu unit ini"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* 4 Upload Slots */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {entry.photos.map((photo, slotIdx) => (
                    <div
                      key={slotIdx}
                      className="relative h-24 rounded-xl border border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center"
                    >
                      {photo ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo}
                            alt={`Foto Show Unit ${slotIdx + 1}`}
                            onClick={() => setEnlargedPhoto(photo)}
                            className="w-full h-full object-cover cursor-zoom-in"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(entry.id, slotIdx)}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-rose-600 transition-colors cursor-pointer"
                            title="Hapus foto"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors p-2 text-center">
                          <Upload className="w-4 h-4 text-slate-400 mb-1" />
                          <span className="text-xs font-semibold text-slate-600">
                            Upload
                          </span>
                          <span className="text-[10px] text-slate-400">
                            Max 10 MB
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              handlePhotoUpload(
                                entry.id,
                                slotIdx,
                                e.target.files?.[0]
                              );
                              e.target.value = "";
                            }}
                          />
                        </label>
                      )}
                    </div>
                  ))}
                </div>

                <div className="text-center text-[11px] italic text-slate-400">
                  Click To Enlarge
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Actions on Right Panel */}
          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={handleAddDoneEntry}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100/70 text-[#D49700] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Show Unit
            </button>

            <div className="flex items-center gap-2.5">
              <Link
                href="/show-unit"
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
              >
                Batal
              </Link>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#E0A312] hover:bg-[#9A3412] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Click To Enlarge Lightbox */}
      {enlargedPhoto && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-4"
          onClick={() => setEnlargedPhoto(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-2xl p-2 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEnlargedPhoto(null)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-slate-900 cursor-pointer"
              aria-label="Tutup gambar"
            >
              <X className="w-4 h-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={enlargedPhoto}
              alt="Preview Show Unit"
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </form>
  );
}

function EditShowUnitContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { requests } = useShowUnits();

  const record = requests.find((item) => item.id === id);

  if (!record) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-800">
          Data Show Unit tidak ditemukan.
        </p>
        <Link
          href="/show-unit"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5B417] text-[#18181B] text-xs font-semibold hover:bg-[#E0A312] transition-colors"
        >
          Kembali ke List Show Unit
        </Link>
      </div>
    );
  }

  return <EditShowUnitForm key={record.id} record={record} />;
}

export default function EditShowUnitPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Memuat data Show Unit...
        </div>
      }
    >
      <EditShowUnitContent />
    </Suspense>
  );
}
