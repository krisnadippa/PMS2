"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  FileText,
  Printer,
  Save,
  Trash2,
  Upload,
  X,
  ZoomIn,
} from "lucide-react";
import {
  OwnerAdmission,
  OwnerShowUnit,
  compressImageFile,
  formatCurrencyInput,
  formatIndonesianDate,
  getPropertyLabel,
  normalizeBankName,
  normalizeExcelDateToIso,
} from "@/lib/types";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import { useMasterData } from "@/lib/master-data-store";
import { useDialog } from "@/components/confirm-dialog";
import { usePdfPreview } from "@/components/pdf-preview-modal";
import { buildPdfHtml, escapePdfHtml } from "@/lib/pdf-template";

interface OwnerAdmissionFormProps {
  initialRecord?: OwnerAdmission;
  sourceSurvey?: OwnerShowUnit;
}

const BANK_OPTIONS = ["BCA", "Mandiri", "BNI", "BRI", "CIMB Niaga", "Permata", "BSI", "Lainnya"];

export function OwnerAdmissionForm({ initialRecord, sourceSurvey }: OwnerAdmissionFormProps) {
  const router = useRouter();
  const dialog = useDialog();
  const { openPdfPreview } = usePdfPreview();
  const { addOwnerAdmission, updateOwnerAdmission, updateSurveyStatus } = useOwnerShowUnits();
  const { pics, properties, linkOwnerUnit } = useMasterData();
  const activeProperties = properties.filter((p) => p.status === "Aktif");
  const isEdit = Boolean(initialRecord);
  const defaultProperty = initialRecord?.kodeProperty || sourceSurvey?.kodeProperty || "";
  const defaultNoUnit = initialRecord?.noUnit || sourceSurvey?.noUnit || "";

  const [namaPemilik, setNamaPemilik] = useState(
    initialRecord?.namaPemilik || sourceSurvey?.namaPemilik || ""
  );
  const [email, setEmail] = useState(initialRecord?.email || "");
  const [noWhatsapp, setNoWhatsapp] = useState(
    initialRecord?.noWhatsapp || sourceSurvey?.noWhatsapp || ""
  );
  const [noKtp, setNoKtp] = useState(initialRecord?.noKtp || "");
  const [alamat, setAlamat] = useState(initialRecord?.alamat || "");

  const [kodeProperty, setKodeProperty] = useState(defaultProperty);
  const effectiveKodeProperty = activeProperties.some((p) => p.code === kodeProperty)
    ? kodeProperty
    : activeProperties[0]?.code || kodeProperty;
  const [noUnit, setNoUnit] = useState(defaultNoUnit);
  const [tanggalSurvey, setTanggalSurvey] = useState(
    normalizeExcelDateToIso(initialRecord?.tanggalSurvey) ||
      normalizeExcelDateToIso(sourceSurvey?.tanggalSurvey) ||
      ""
  );
  const [picSurvey, setPicSurvey] = useState(
    initialRecord?.picSurvey || sourceSurvey?.picSurvey || "MAP"
  );

  const [tanggalMulaiPks, setTanggalMulaiPks] = useState(
    normalizeExcelDateToIso(initialRecord?.tanggalMulaiPks) || ""
  );
  const [tanggalSelesaiPks, setTanggalSelesaiPks] = useState(
    normalizeExcelDateToIso(initialRecord?.tanggalSelesaiPks) || ""
  );
  const [masaKerjaSama, setMasaKerjaSama] = useState<string>(
    String(initialRecord?.masaKerjaSama ?? 12)
  );
  const [dealOwner, setDealOwner] = useState(
    initialRecord?.dealOwner ? formatCurrencyInput(String(initialRecord.dealOwner)) : ""
  );

  const [namaBank, setNamaBank] = useState(
    normalizeBankName(initialRecord?.namaBank) || "BCA"
  );
  const [noRekening, setNoRekening] = useState(initialRecord?.noRekening || "");
  const [atasNamaRekening, setAtasNamaRekening] = useState(
    initialRecord?.atasNamaRekening || initialRecord?.namaPemilik || sourceSurvey?.namaPemilik || ""
  );
  const [catatanStandardisasi, setCatatanStandardisasi] = useState(
    initialRecord?.catatanStandardisasi || sourceSurvey?.catatanStandardisasi || ""
  );

  const [ktpOwnerPhoto, setKtpOwnerPhoto] = useState<string | null>(
    initialRecord?.ktpOwnerPhoto || null
  );
  const [pksSignedFile, setPksSignedFile] = useState<string | null>(
    initialRecord?.pksSignedFile || null
  );
  const [pksSignedName, setPksSignedName] = useState<string>(
    initialRecord?.pksSignedName || ""
  );
  const [unitPhotos, setUnitPhotos] = useState<(string | null)[]>(
    initialRecord?.unitPhotos?.length === 3
      ? [...initialRecord.unitPhotos]
      : [null, null, null]
  );

  const [errorMsg, setErrorMsg] = useState("");
  const [tipeUnit, setTipeUnit] = useState(initialRecord?.tipeUnit || "Studio");
  const [lantai, setLantai] = useState(initialRecord?.lantai || "");
  const [savedToast, setSavedToast] = useState(false);
  const [lightboxSrc, setLightboxSrc] = useState<string | null>(null);

  const ktpInputRef = useRef<HTMLInputElement | null>(null);
  const pksInputRef = useRef<HTMLInputElement | null>(null);
  const unitInputRefs = useRef<(HTMLInputElement | null)[]>([]);


  const handleKtpUpload = async (file: File) => {
    try {
      const dataUrl = await compressImageFile(file);
      setKtpOwnerPhoto(dataUrl);
      setErrorMsg("");
    } catch {
      setErrorMsg("Gagal memproses foto KTP Owner.");
    }
  };

  const handleUnitPhotoUpload = async (idx: number, file: File) => {
    try {
      const dataUrl = await compressImageFile(file);
      setUnitPhotos((prev) => {
        const next = [...prev];
        next[idx] = dataUrl;
        return next;
      });
      setErrorMsg("");
    } catch {
      setErrorMsg("Gagal memproses foto kondisi unit.");
    }
  };

  const handlePksUpload = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      void dialog.notify({ title: "Data belum lengkap", message: "Ukuran file PKS maksimal 10 MB." });
      return;
    }
    try {
      if (file.type.startsWith("image/")) {
        const compressed = await compressImageFile(file, 1400, 0.8);
        setPksSignedFile(compressed);
        setPksSignedName(file.name);
      } else {
        const dataUrl = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(String(reader.result || ""));
          reader.onerror = () => reject(new Error("Read failed"));
          reader.readAsDataURL(file);
        });
        setPksSignedFile(dataUrl);
        setPksSignedName(file.name);
      }
      setErrorMsg("");
    } catch {
      setErrorMsg("Gagal membaca file PKS Signed.");
    }
  };

  const handlePrintPks = () => {
    const dealNumeric = Number(dealOwner.replace(/\D/g, "")) || 0;
    const propLabel = getPropertyLabel(effectiveKodeProperty);
    const pksNo = initialRecord
      ? `${initialRecord.id.replace("OADM-", "")}/PKS-FHL/${new Date().getFullYear()}`
      : `DRAFT/PKS-FHL/${new Date().getFullYear()}`;
    const picInfo = pics.find((p) => p.code === picSurvey);

    const bodyHtml = `
      <div class="section-title">A. Data Pemilik Unit (Pihak Pertama)</div>
      <table class="kv-table">
        <tr>
          <th>Nama Pemilik Unit</th><td>${escapePdfHtml(namaPemilik || "-")}</td>
          <th>No. KTP / Identitas</th><td>${escapePdfHtml(noKtp || "-")}</td>
        </tr>
        <tr>
          <th>No. WhatsApp</th><td>${escapePdfHtml(noWhatsapp || "-")}</td>
          <th>Email</th><td>${escapePdfHtml(email || "-")}</td>
        </tr>
        <tr>
          <th>Alamat Domisili</th><td colspan="3">${escapePdfHtml(alamat || "-")}</td>
        </tr>
        <tr>
          <th>Rekening Transfer DSP</th><td colspan="3">${escapePdfHtml(namaBank)} — ${escapePdfHtml(noRekening || "-")} a.n. ${escapePdfHtml(atasNamaRekening || namaPemilik || "-")}</td>
        </tr>
      </table>

      <div class="section-title">B. Objek Unit &amp; Ketentuan Kerja Sama</div>
      <table class="kv-table">
        <tr>
          <th>Properti</th><td>${escapePdfHtml(propLabel)}</td>
          <th>Nomor Unit</th><td>${escapePdfHtml(noUnit || "-")}</td>
        </tr>
        <tr>
          <th>Tanggal Survey &amp; PIC</th><td>${tanggalSurvey ? formatIndonesianDate(tanggalSurvey) : "-"} (${escapePdfHtml(picInfo ? `${picInfo.code} - ${picInfo.name}` : picSurvey)})</td>
          <th>Periode Kerja Sama</th><td>${tanggalMulaiPks ? formatIndonesianDate(tanggalMulaiPks) : "-"} s.d. ${tanggalSelesaiPks ? formatIndonesianDate(tanggalSelesaiPks) : "-"} (${escapePdfHtml(masaKerjaSama || 12)} Bulan)</td>
        </tr>
        <tr>
          <th>Catatan Standardisasi</th><td colspan="3">${escapePdfHtml(catatanStandardisasi || "-")}</td>
        </tr>
      </table>

      <div class="summary-box">
        <span class="label">Deal Owner (Target Net / Bulan)</span>
        <span class="value">Rp ${dealNumeric.toLocaleString("id-ID")}</span>
      </div>

      <div class="note-box">
        <strong>Kesepakatan Ringkas:</strong> Pihak Pertama menyerahkan hak pengelolaan pemasaran, penyewaan, penagihan, dan pemeliharaan unit kepada Pihak Kedua (FamilHaus Living) sesuai masa kerja sama di atas. Pembayaran hasil sewa bersih (DSP) dilakukan ke rekening Pihak Pertama setelah dikurangi biaya operasional, IPL, dan perbaikan yang disepakati.
      </div>

      <div class="signs">
        <div class="sign-box">
          <div>Pihak Pertama (Owner)</div>
          <div class="sign-line">${escapePdfHtml(namaPemilik || "( ............................ )")}</div>
        </div>
        <div class="sign-box">
          <div>Pihak Kedua (FamilHaus Living)</div>
          <div class="sign-line">${escapePdfHtml(picInfo ? picInfo.name : "Manajemen FamilHaus")}</div>
        </div>
      </div>
    `;

    openPdfPreview({
      title: `Kontrak PKS Owner — ${namaPemilik || "Owner"}`,
      subtitle: `${propLabel} • ${noUnit || "-"}`,
      html: buildPdfHtml({
        docTitle: "Perjanjian Kerja Sama (PKS) Pengelolaan Unit",
        docSubtitle: "Antara Pemilik Unit (Owner) dan PT FamilHaus Living Indonesia",
        docCode: pksNo,
        statusLabel: initialRecord?.status || "Draft",
        statusTone: "orange",
        bodyHtml,
      }),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!namaPemilik.trim()) {
      void dialog.notify({ title: "Data belum lengkap", message: "Nama Pemilik Unit wajib diisi." });
      return;
    }
    if (!noWhatsapp.trim()) {
      void dialog.notify({ title: "Data belum lengkap", message: "No WhatsApp wajib diisi." });
      return;
    }
    if (!noKtp.trim()) {
      void dialog.notify({ title: "Data belum lengkap", message: "No KTP wajib diisi." });
      return;
    }
    if (!alamat.trim()) {
      void dialog.notify({ title: "Data belum lengkap", message: "Alamat wajib diisi." });
      return;
    }
    if (!noUnit.trim()) {
      void dialog.notify({ title: "Data belum lengkap", message: "No. Unit wajib dipilih." });
      return;
    }
    if (!tanggalMulaiPks || !tanggalSelesaiPks) {
      void dialog.notify({ title: "Data belum lengkap", message: "Tanggal Mulai dan Tanggal Selesai PKS wajib diisi." });
      return;
    }

    const dealNumeric = Number(dealOwner.replace(/\D/g, "")) || 0;
    const masaNumeric = Number(masaKerjaSama) || 12;

    const okSave = await dialog.confirm({
      title: isEdit ? "Simpan perubahan?" : "Simpan Owner Admission?",
      message: isEdit
        ? `Perubahan data ${namaPemilik.trim()} akan disimpan.`
        : `Data owner ${namaPemilik.trim()} untuk unit ${noUnit.trim()} akan disimpan dan unit terhubung ke Master Data.`,
      confirmText: "Ya, Simpan",
    });
    if (!okSave) return;

    const payload = {
      namaPemilik: namaPemilik.trim(),
      email: email.trim(),
      noWhatsapp: noWhatsapp.trim(),
      noKtp: noKtp.trim(),
      alamat: alamat.trim(),
      kodeProperty: effectiveKodeProperty,
      noUnit: noUnit.trim(),
      tanggalSurvey,
      picSurvey,
      tanggalMulaiPks,
      tanggalSelesaiPks,
      masaKerjaSama: String(masaNumeric),
      dealOwner: String(dealNumeric),
      namaBank,
      noRekening: noRekening.trim(),
      atasNamaRekening: (atasNamaRekening || namaPemilik).trim(),
      catatanStandardisasi: catatanStandardisasi.trim(),
      tipeUnit,
      lantai: lantai.trim(),
      ktpOwnerPhoto,
      pksSignedFile,
      pksSignedName: pksSignedName || undefined,
      unitPhotos,
    };

    if (isEdit && initialRecord) {
      updateOwnerAdmission(initialRecord.id, payload);
      linkOwnerUnit({
        kodeProperty: effectiveKodeProperty,
        unitNo: noUnit,
        type: tipeUnit,
        floor: lantai.trim(),
        ownerName: namaPemilik.trim(),
        ownerAdmissionId: initialRecord.id,
      });
      setSavedToast(true);
      setTimeout(() => router.push("/owner-admission"), 450);
    } else {
      const created = addOwnerAdmission(payload);
      linkOwnerUnit({
        kodeProperty: effectiveKodeProperty,
        unitNo: noUnit,
        type: tipeUnit,
        floor: lantai.trim(),
        ownerName: namaPemilik.trim(),
        ownerAdmissionId: created.id,
      });
      if (sourceSurvey) {
        updateSurveyStatus(sourceSurvey.id, "Deal");
      }
      setSavedToast(true);
      setTimeout(() => router.push("/owner-admission"), 450);
    }
  };

  const inputCls =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/15";
  const labelCls = "mb-1.5 block text-xs font-semibold text-slate-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {isEdit ? "Edit Owner Admission" : "Owner Admission"}
            </h1>
            <p className="text-xs text-slate-500">
              {sourceSurvey
                ? `Data ditarik dari Survey ${sourceSurvey.id} (${sourceSurvey.namaPemilik}). Lengkapi data PKS & dokumentasi.`
                : "Kelengkapan identitas pemilik unit, perjanjian kerja sama (PKS), rekening DSP, dan dokumentasi awal unit."}
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#EA580C] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C]"
        >
          <Save className="h-4 w-4" />
          {isEdit ? "Simpan Perubahan" : "Simpan Owner Admission"}
        </button>
      </div>

      {errorMsg && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {errorMsg}
        </div>
      )}

      {savedToast && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
          <Check className="h-4 w-4" />
          Data Owner Admission berhasil disimpan. Mengalihkan ke daftar...
        </div>
      )}

      {/* TOP CARD: Full-width Data Identitas, Unit, PKS & Rekening Owner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-5 border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
          Data Identitas &amp; Kontrak PKS Owner
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className={labelCls}>
              Nama Pemilik Unit <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={namaPemilik}
              onChange={(e) => setNamaPemilik(e.target.value)}
              placeholder="Ketik Nama Pemilik Unit"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Email Owner</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="owner@email.com"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>
              No WhatsApp <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={noWhatsapp}
              onChange={(e) => setNoWhatsapp(e.target.value)}
              placeholder="0812-xxxx-xxxx"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>
              No. KTP <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={noKtp}
              onChange={(e) => setNoKtp(e.target.value)}
              placeholder="16 digit NIK KTP Owner"
              className={inputCls}
            />
          </div>

          <div className="md:col-span-2">
            <label className={labelCls}>
              Alamat Domisili <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              placeholder="Alamat lengkap sesuai KTP"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>
              Kode Property <span className="text-red-500">*</span>
            </label>
            <select
              value={effectiveKodeProperty}
              onChange={(e) => setKodeProperty(e.target.value)}
              className={inputCls}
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
              No. Unit <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={noUnit}
              onChange={(e) => setNoUnit(e.target.value)}
              placeholder="Ketik No. Unit milik owner"
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tanggal Survey</label>
              <input
                type="date"
                value={tanggalSurvey}
                onChange={(e) => setTanggalSurvey(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>PIC Survey</label>
              <select
                value={picSurvey}
                onChange={(e) => setPicSurvey(e.target.value)}
                className={inputCls}
              >
                {pics.filter((p) => p.status === "Aktif").map((pic) => (
                  <option key={pic.code} value={pic.code}>
                    {pic.code} — {pic.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Tipe Unit</label>
              <select
                value={tipeUnit}
                onChange={(e) => setTipeUnit(e.target.value)}
                className={inputCls}
              >
                {["Studio", "1 BR", "2 BR", "3 BR", "Penthouse"].map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Lantai</label>
              <input
                type="text"
                value={lantai}
                onChange={(e) => setLantai(e.target.value)}
                placeholder="Lt. 5"
                className={inputCls}
              />
            </div>
          </div>

          <div>
            <label className={labelCls}>
              Tanggal Mulai PKS <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={tanggalMulaiPks}
              onChange={(e) => setTanggalMulaiPks(e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>
              Tanggal Selesai PKS <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={tanggalSelesaiPks}
              onChange={(e) => setTanggalSelesaiPks(e.target.value)}
              className={inputCls}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Masa Kerja Sama</label>
              <div className="flex h-10 overflow-hidden rounded-lg border border-slate-200">
                <input
                  type="number"
                  min={1}
                  value={masaKerjaSama}
                  onChange={(e) => setMasaKerjaSama(e.target.value)}
                  className="w-full px-3 text-sm text-slate-800 outline-none"
                />
                <span className="flex items-center border-l border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-600">
                  Bln
                </span>
              </div>
            </div>
            <div>
              <label className={labelCls}>Deal Owner / Bln</label>
              <div className="flex h-10 overflow-hidden rounded-lg border border-slate-200">
                <span className="flex items-center border-r border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-600">
                  Rp
                </span>
                <input
                  type="text"
                  value={dealOwner}
                  onChange={(e) => setDealOwner(formatCurrencyInput(e.target.value))}
                  placeholder="6.000.000"
                  className="w-full px-2.5 text-sm text-slate-800 outline-none"
                />
              </div>
            </div>
          </div>

          <div>
            <label className={labelCls}>Nama Bank (Transfer DSP)</label>
            <select
              value={namaBank}
              onChange={(e) => setNamaBank(e.target.value)}
              className={inputCls}
            >
              {!BANK_OPTIONS.includes(namaBank) && namaBank && (
                <option value={namaBank}>{namaBank}</option>
              )}
              {BANK_OPTIONS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={labelCls}>No. Rekening Owner</label>
            <input
              type="text"
              value={noRekening}
              onChange={(e) => setNoRekening(e.target.value)}
              placeholder="Contoh: 5271928374"
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Atas Nama Rekening</label>
            <input
              type="text"
              value={atasNamaRekening}
              onChange={(e) => setAtasNamaRekening(e.target.value)}
              placeholder="Sesuai buku tabungan"
              className={inputCls}
            />
          </div>

          <div className="md:col-span-3">
            <label className={labelCls}>Catatan Standardisasi Unit</label>
            <textarea
              rows={2}
              value={catatanStandardisasi}
              onChange={(e) => setCatatanStandardisasi(e.target.value)}
              placeholder="Catatan kelengkapan furniture, elektronik, atau perbaikan sebelum unit siap huni..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none transition-colors placeholder:text-slate-400 focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/15"
            />
          </div>
        </div>
      </div>

      {/* BOTTOM CARD: 3-Step Document & Upload Section matching reference */}
      <div className="space-y-6 rounded-xl border border-slate-200 bg-white p-6">
        {/* Step 1: Upload KTP Owner */}
        <div>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-700">
              1
            </span>
            <h3 className="text-sm font-bold text-slate-900">Upload KTP Owner</h3>
          </div>

          <input
            ref={ktpInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) handleKtpUpload(f);
              e.target.value = "";
            }}
          />

          {ktpOwnerPhoto ? (
            <div className="relative w-full max-w-xs overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
              <img
                src={ktpOwnerPhoto}
                alt="KTP Owner"
                onClick={() => setLightboxSrc(ktpOwnerPhoto)}
                className="h-40 w-full cursor-pointer object-cover"
              />
              <div className="flex items-center justify-between border-t border-slate-200 bg-white px-3 py-1.5 text-xs">
                <button
                  type="button"
                  onClick={() => setLightboxSrc(ktpOwnerPhoto)}
                  className="inline-flex items-center gap-1 font-medium text-slate-600 hover:text-[#EA580C]"
                >
                  <ZoomIn className="h-3.5 w-3.5" /> Perbesar
                </button>
                <button
                  type="button"
                  onClick={() => setKtpOwnerPhoto(null)}
                  className="inline-flex items-center gap-1 font-medium text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Hapus
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => ktpInputRef.current?.click()}
              className="flex h-36 w-full max-w-xs flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 text-center transition-colors hover:border-[#EA580C] hover:bg-[#FFF7ED]"
            >
              <Upload className="mb-1.5 h-5 w-5 text-slate-400" />
              <span className="text-xs font-semibold text-slate-700">Upload Foto KTP Owner</span>
              <span className="mt-0.5 text-[11px] text-slate-400">
                Otomatis dikompresi ke penyimpanan
              </span>
            </button>
          )}
        </div>

        <hr className="border-slate-100" />

        {/* Step 2: Download Document Kontrak (Perjanjian Kerja Sama / PKS) */}
        <div>
          <div className="mb-3 flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-700">
              2
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Download Document Kontrak (Perjanjian Kerja Sama / PKS)
            </h3>
          </div>

          <button
            type="button"
            onClick={handlePrintPks}
            className="inline-flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-800 transition-colors hover:border-[#EA580C] hover:bg-[#FFF7ED]"
          >
            <span className="inline-flex items-center gap-1 rounded bg-red-600 px-1.5 py-0.5 text-[10px] font-bold text-white">
              PDF
            </span>
            <span>Download / Cetak Kontrak PKS Owner</span>
            <Printer className="h-3.5 w-3.5 text-slate-500" />
          </button>
        </div>

        <hr className="border-slate-100" />

        {/* Step 3: Upload PKS & Dokumentasi Awal / Kondisi Unit */}
        <div className="space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-slate-100 text-xs font-bold text-slate-700">
              3
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Upload PKS &amp; Dokumentasi Awal / Kondisi Unit
            </h3>
          </div>

          {/* Upload PKS Signed (PDF / Foto) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/40 p-4">
            <div className="mb-2.5 text-xs font-semibold text-slate-700">
              Upload PKS Signed (PDF / Foto)
            </div>
            <input
              ref={pksInputRef}
              type="file"
              accept=".pdf,image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handlePksUpload(f);
                e.target.value = "";
              }}
            />

            {pksSignedFile ? (
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-slate-800">
                      {pksSignedName || "Dokumen PKS Signed"}
                    </div>
                    <div className="text-[11px] text-emerald-600">File PKS tersimpan</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {pksSignedFile.startsWith("data:image/") ? (
                    <button
                      type="button"
                      onClick={() => setLightboxSrc(pksSignedFile)}
                      className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Lihat Foto
                    </button>
                  ) : (
                    <a
                      href={pksSignedFile}
                      download={pksSignedName || "PKS-Signed.pdf"}
                      className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      Download PDF
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setPksSignedFile(null);
                      setPksSignedName("");
                    }}
                    className="rounded-md border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100"
                  >
                    Hapus
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => pksInputRef.current?.click()}
                className="flex h-28 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-white px-4 text-center transition-colors hover:border-[#EA580C] hover:bg-[#FFF7ED]"
              >
                <span className="text-xs font-semibold text-slate-700">Upload File PKS</span>
                <span className="mt-0.5 text-[11px] text-slate-400">Max 10 MB</span>
              </button>
            )}
          </div>

          {/* Dokumentasi Awal / Kondisi Unit (3 Foto) */}
          <div>
            <div className="mb-2.5 text-xs font-semibold text-slate-700">
              Dokumentasi Awal / Kondisi Unit (3 Foto)
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {[0, 1, 2].map((idx) => {
                const photo = unitPhotos[idx];
                return (
                  <div key={idx}>
                    <input
                      ref={(el) => {
                        unitInputRefs.current[idx] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUnitPhotoUpload(idx, f);
                        e.target.value = "";
                      }}
                    />
                    {photo ? (
                      <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                        <img
                          src={photo}
                          alt={`Foto Unit #${idx + 1}`}
                          onClick={() => setLightboxSrc(photo)}
                          className="h-32 w-full cursor-pointer object-cover"
                        />
                        <div className="flex items-center justify-between border-t border-slate-200 bg-white px-3 py-1.5 text-xs">
                          <span className="font-medium text-slate-600">Unit #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setUnitPhotos((prev) => {
                                const next = [...prev];
                                next[idx] = null;
                                return next;
                              })
                            }
                            className="font-medium text-red-600 hover:text-red-700"
                          >
                            Hapus
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => unitInputRefs.current[idx]?.click()}
                        className="flex h-32 w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 text-center transition-colors hover:border-[#EA580C] hover:bg-[#FFF7ED]"
                      >
                        <Upload className="mb-1 h-4 w-4 text-slate-400" />
                        <span className="text-xs font-semibold text-slate-700">Upload Foto</span>
                        <span className="mt-0.5 text-[11px] text-slate-400">Unit #{idx + 1}</span>
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxSrc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-4"
          onClick={() => setLightboxSrc(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-3xl overflow-hidden rounded-xl bg-white p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxSrc(null)}
              className="absolute right-3 top-3 inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/70 text-white hover:bg-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
            <img
              src={lightboxSrc}
              alt="Preview Dokumen"
              className="max-h-[82vh] w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </form>
  );
}
