"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  MessageCircle,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import { useMasterData } from "@/lib/master-data-store";
import { useDialog } from "@/components/confirm-dialog";
import { Time24hInput } from "@/components/time-24h-input";
import {
  DoneShowUnitEntry,
  OwnerShowUnit,
  compressImageFile,
  formatDashedDate,
} from "@/lib/types";

function createEmptyEntry(unitNo: string): DoneShowUnitEntry {
  return {
    id: `done-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    unitNo,
    photos: [null, null, null, null],
  };
}

function formatWaHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (!digits) return "#";
  if (digits.startsWith("0")) return `https://wa.me/62${digits.slice(1)}`;
  return `https://wa.me/${digits}`;
}

function EditForm({ record }: { record: OwnerShowUnit }) {
  const router = useRouter();
  const dialog = useDialog();
  const { updateSurvey } = useOwnerShowUnits();
  const { pics, properties } = useMasterData();
  const activePics = pics.filter((p) => p.status === "Aktif");
  const activeProperties = properties.filter((p) => p.status === "Aktif");

  const [namaPemilik, setNamaPemilik] = useState(record.namaPemilik);
  const [noWhatsapp, setNoWhatsapp] = useState(record.noWhatsapp);
  const [kodeProperty, setKodeProperty] = useState(record.kodeProperty);
  const [noUnit, setNoUnit] = useState(record.noUnit);
  const [tanggalSurvey, setTanggalSurvey] = useState(record.tanggalSurvey);
  const [jamSurvey, setJamSurvey] = useState(record.jamSurvey);
  const [picSurvey, setPicSurvey] = useState(record.picSurvey);
  const [catatan, setCatatan] = useState(record.catatanStandardisasi);

  const [entries, setEntries] = useState<DoneShowUnitEntry[]>(() =>
    record.doneShowUnits && record.doneShowUnits.length > 0
      ? record.doneShowUnits
      : [createEmptyEntry(record.noUnit)]
  );

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [enlarged, setEnlarged] = useState<string | null>(null);

  const handleUpload = async (
    entryId: string,
    slot: number,
    file: File | undefined
  ) => {
    if (!file) return;
    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      await dialog.notify({
        title: "File terlalu besar",
        message: "Ukuran file foto melebihi batas maksimal 10 MB.",
      });
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setEntries((prev) =>
        prev.map((en) => {
          if (en.id !== entryId) return en;
          const photos = [...en.photos];
          photos[slot] = compressed;
          return { ...en, photos };
        })
      );
    } catch {
      setUploadError("Gagal memproses gambar.");
    }
  };

  const removePhoto = (entryId: string, slot: number) => {
    setEntries((prev) =>
      prev.map((en) => {
        if (en.id !== entryId) return en;
        const photos = [...en.photos];
        photos[slot] = null;
        return { ...en, photos };
      })
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaPemilik.trim() || !kodeProperty || !noUnit.trim()) {
      await dialog.notify({
        title: "Data belum lengkap",
        message: "Nama Pemilik Unit, Kode Property, dan No. Unit wajib diisi.",
      });
      return;
    }
    setFormError(null);
    const okSave = await dialog.confirm({
      title: "Simpan perubahan show unit?",
      message: `Data survey & dokumentasi unit ${noUnit.trim()} akan disimpan.`,
      confirmText: "Ya, Simpan",
    });
    if (!okSave) return;
    const hasResult = entries.some((en) => en.photos.some((p) => p !== null));
    updateSurvey(record.id, {
      namaPemilik: namaPemilik.trim(),
      noWhatsapp: noWhatsapp.trim(),
      kodeProperty,
      noUnit: noUnit.trim(),
      tanggalSurvey,
      jamSurvey,
      picSurvey,
      catatanStandardisasi: catatan.trim(),
      doneShowUnits: entries,
      status:
        hasResult && record.status === "Terjadwal" ? "Selesai" : record.status,
    });
    router.push("/owner-show-unit");
  };

  const inputBase =
    "w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 transition-colors";
  const labelCls = "block text-xs font-semibold text-slate-700 mb-1.5";

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <div className="flex items-center gap-3">
        <Link
          href="/owner-show-unit"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 shrink-0"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[20px] font-bold text-slate-900 tracking-tight">
            Edit Owner Show Unit —{" "}
            <span className="font-mono text-[#EA580C]">{record.id}</span>
          </h1>
          <p className="text-xs text-slate-500">
            Perbarui data survey di kiri dan unggah foto hasil show unit di kanan.
          </p>
        </div>
      </div>

      {formError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-900 text-center">
            Survey Owner
          </h2>

          <div>
            <label className={labelCls}>
              Nama Pemilik Unit <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={namaPemilik}
              onChange={(e) => setNamaPemilik(e.target.value)}
              className={inputBase}
            />
          </div>

          <div>
            <label className={labelCls}>No WhatsApp</label>
            <div className="flex items-center gap-2">
              <input
                type="tel"
                value={noWhatsapp}
                onChange={(e) => setNoWhatsapp(e.target.value)}
                className={inputBase}
              />
              <a
                href={formatWaHref(noWhatsapp)}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 shrink-0 rounded-xl bg-[#22C55E] hover:bg-[#16A34A] text-white flex items-center justify-center"
                title="Hubungi via WhatsApp"
              >
                <MessageCircle className="w-5 h-5" />
              </a>
            </div>
          </div>

          <div>
            <label className={labelCls}>
              Kode Property <span className="text-rose-500">*</span>
            </label>
            <select
              value={kodeProperty}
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
            <label className={labelCls}>
              No. Unit <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={noUnit}
              onChange={(e) => setNoUnit(e.target.value)}
              placeholder="Ketik No. Unit"
              className={inputBase}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tanggal Survey</label>
              <input
                type="date"
                value={tanggalSurvey}
                onChange={(e) => setTanggalSurvey(e.target.value)}
                className={inputBase}
              />
            </div>
            <div>
              <label className={labelCls}>Jam Survey (WIB)</label>
              <Time24hInput
                value={jamSurvey}
                onChange={setJamSurvey}
                className="bg-slate-50/70"
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>PIC Survey</label>
            <select
              value={picSurvey}
              onChange={(e) => setPicSurvey(e.target.value)}
              className={inputBase}
            >
              {activePics.map((pic) => (
                <option key={pic.id} value={pic.code}>
                  {pic.code} — {pic.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>Catatan Standardisasi Unit</label>
            <textarea
              rows={3}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className={`${inputBase} resize-none`}
            />
          </div>
        </div>

        {/* RIGHT */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <h2 className="text-base font-bold text-slate-900 text-center">
            Done Show Unit
          </h2>

          {uploadError && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-700 flex items-center justify-between">
              <span>{uploadError}</span>
              <button type="button" onClick={() => setUploadError(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="space-y-4">
            {entries.map((entry) => (
              <div
                key={entry.id}
                className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                    <div>
                      <div className="text-[11px] text-slate-400">Owner</div>
                      <div className="font-bold text-slate-900">
                        {namaPemilik.trim() || "-"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Property</div>
                      <div className="font-bold text-slate-900">
                        {kodeProperty || "-"}
                      </div>
                    </div>
                    <div className="min-w-[150px]">
                      <div className="text-[11px] text-slate-400 mb-0.5">
                        No. Unit
                      </div>
                      <input
                        type="text"
                        value={entry.unitNo}
                        onChange={(e) =>
                          setEntries((prev) =>
                            prev.map((en) =>
                              en.id === entry.id
                                ? { ...en, unitNo: e.target.value }
                                : en
                            )
                          )
                        }
                        placeholder="Ketik No. Unit"
                        className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#EA580C] focus:outline-none"
                      />
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Tgl. Survey</div>
                      <div className="font-bold text-slate-900">
                        {formatDashedDate(tanggalSurvey)}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">Jam</div>
                      <div className="font-bold text-slate-900">
                        {jamSurvey || "--:--"}
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-slate-400">PIC</div>
                      <div className="font-bold text-slate-900">
                        {picSurvey || "-"}
                      </div>
                    </div>
                  </div>

                  {entries.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setEntries((prev) => prev.filter((en) => en.id !== entry.id))
                      }
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50"
                      title="Hapus kartu ini"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {entry.photos.map((photo, slot) => (
                    <div
                      key={slot}
                      className="relative h-24 rounded-xl border border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center"
                    >
                      {photo ? (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={photo}
                            alt={`Foto Show Unit ${slot + 1}`}
                            onClick={() => setEnlarged(photo)}
                            className="w-full h-full object-cover cursor-zoom-in"
                          />
                          <button
                            type="button"
                            onClick={() => removePhoto(entry.id, slot)}
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-rose-600"
                            title="Hapus foto"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </>
                      ) : (
                        <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 p-2 text-center">
                          <Upload className="w-4 h-4 text-slate-400 mb-1" />
                          <span className="text-xs font-semibold text-slate-600">
                            Upload
                          </span>
                          <span className="text-[10px] text-slate-400">Max 10 MB</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              handleUpload(entry.id, slot, e.target.files?.[0]);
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

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={() =>
                setEntries((prev) => [...prev, createEmptyEntry(noUnit)])
              }
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-orange-200 bg-[#FFF7ED] hover:bg-orange-100/70 text-[#EA580C] text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              Add Show Unit
            </button>

            <div className="flex items-center gap-2.5">
              <Link
                href="/owner-show-unit"
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700"
              >
                Batal
              </Link>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold"
              >
                <Save className="w-4 h-4" />
                Simpan Perubahan
              </button>
            </div>
          </div>
        </div>
      </div>

      {enlarged && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/75 flex items-center justify-center p-4"
          onClick={() => setEnlarged(null)}
        >
          <div
            className="relative max-w-3xl w-full bg-white rounded-2xl p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEnlarged(null)}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-slate-900"
              aria-label="Tutup gambar"
            >
              <X className="w-4 h-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={enlarged}
              alt="Preview Show Unit"
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </form>
  );
}

function EditOwnerShowUnitContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { surveys } = useOwnerShowUnits();

  const record = surveys.find((s) => s.id === id);

  if (!record) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-800">
          Data Survey Owner tidak ditemukan.
        </p>
        <Link
          href="/owner-show-unit"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-semibold hover:bg-[#C2410C]"
        >
          Kembali ke List Owner Show Unit
        </Link>
      </div>
    );
  }

  return <EditForm key={record.id} record={record} />;
}

export default function EditOwnerShowUnitPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Memuat data Survey Owner...
        </div>
      }
    >
      <EditOwnerShowUnitContent />
    </Suspense>
  );
}
