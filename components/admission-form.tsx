"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowDown,
  FileText,
  Save,
  Upload,
  X,
  CheckCircle2,
} from "lucide-react";
import { useAdmissions } from "@/lib/admission-store";
import { useShowUnits } from "@/lib/show-unit-store";
import { useMasterData } from "@/lib/master-data-store";
import { syncAllMasterStores } from "@/lib/master-sync";
import { usePdfPreview } from "@/components/pdf-preview-modal";
import { buildPdfHtml, escapePdfHtml } from "@/lib/pdf-template";
import {
  REFERRAL_OPTIONS,
  ShowUnitRequest,
  TenantAdmission,
  compressImageFile,
  formatCurrencyInput,
  formatIndonesianDate,
  getPropertyLabel,
  normalizeExcelDateToIso,
} from "@/lib/types";

interface AdmissionFormProps {
  initialRecord?: TenantAdmission;
  sourceShowUnit?: ShowUnitRequest;
}

export function AdmissionForm({
  initialRecord,
  sourceShowUnit,
}: AdmissionFormProps) {
  const router = useRouter();
  const { addAdmission, updateAdmission } = useAdmissions();
  const { updateStatus } = useShowUnits();
  const { properties, units, pics } = useMasterData();
  const activeProperties = properties.filter((p) => p.status === "Aktif");
  const activePics = pics.filter((p) => p.status === "Aktif");
  const { openPdfPreview } = usePdfPreview();
  const isEdit = Boolean(initialRecord);

  // Form Fields (prefilled from initialRecord or sourceShowUnit)
  const [nama, setNama] = useState(
    initialRecord?.nama ?? sourceShowUnit?.nama ?? ""
  );
  const [email, setEmail] = useState(initialRecord?.email ?? "");
  const [noWhatsapp, setNoWhatsapp] = useState(
    initialRecord?.noWhatsapp ?? sourceShowUnit?.noWhatsapp ?? ""
  );
  const [idType, setIdType] = useState<"KTP" | "Passport">(
    initialRecord?.idType ?? "KTP"
  );
  const [noId, setNoId] = useState(initialRecord?.noId ?? "");
  const [alamat, setAlamat] = useState(initialRecord?.alamat ?? "");
  const [tanggalShowUnit, setTanggalShowUnit] = useState(
    normalizeExcelDateToIso(initialRecord?.tanggalShowUnit) ||
      normalizeExcelDateToIso(sourceShowUnit?.tanggalShowUnit) ||
      ""
  );
  const [tanggalCheckIn, setTanggalCheckIn] = useState(
    normalizeExcelDateToIso(initialRecord?.tanggalCheckIn) ||
      normalizeExcelDateToIso(sourceShowUnit?.rencanaCheckIn) ||
      ""
  );
  const [referral, setReferral] = useState(
    initialRecord?.referral ?? sourceShowUnit?.referral ?? "Agen"
  );
  const [namaReferral, setNamaReferral] = useState(
    initialRecord?.namaReferral ?? sourceShowUnit?.namaReferral ?? ""
  );
  const [kodePic, setKodePic] = useState(
    initialRecord?.kodePic ?? sourceShowUnit?.kodePic ?? ""
  );
  const [kodeProperty, setKodeProperty] = useState(
    initialRecord?.kodeProperty ?? sourceShowUnit?.kodeProperty ?? ""
  );
  const [nomorProperty, setNomorProperty] = useState(
    initialRecord?.nomorProperty ??
      sourceShowUnit?.doneShowUnits?.[0]?.unitNo ??
      ""
  );
  const [tanggalMulaiKontrak, setTanggalMulaiKontrak] = useState(
    normalizeExcelDateToIso(initialRecord?.tanggalMulaiKontrak) ||
      normalizeExcelDateToIso(sourceShowUnit?.rencanaCheckIn) ||
      ""
  );
  const [tanggalSelesaiKontrak, setTanggalSelesaiKontrak] = useState(
    normalizeExcelDateToIso(initialRecord?.tanggalSelesaiKontrak) || ""
  );
  const [masaSewa, setMasaSewa] = useState(initialRecord?.masaSewa ?? "3");
  const [periodePembayaran, setPeriodePembayaran] = useState(
    initialRecord?.periodePembayaran ?? "1"
  );
  const [hargaSewa, setHargaSewa] = useState(
    formatCurrencyInput(initialRecord?.hargaSewa ?? sourceShowUnit?.rangeBudget ?? "")
  );
  const [depositSewa, setDepositSewa] = useState(
    formatCurrencyInput(initialRecord?.depositSewa ?? "")
  );
  const [tanggalDeposit, setTanggalDeposit] = useState(
    normalizeExcelDateToIso(initialRecord?.tanggalDeposit) || ""
  );
  const [lunasDiAwal, setLunasDiAwal] = useState(
    initialRecord?.lunasDiAwal ?? false
  );
  const [depositTermin2, setDepositTermin2] = useState(
    formatCurrencyInput(initialRecord?.depositTermin2 ?? "")
  );
  const [tanggalDepositTermin2, setTanggalDepositTermin2] = useState(
    normalizeExcelDateToIso(initialRecord?.tanggalDepositTermin2) || ""
  );

  // Document Panel States
  const [ktpPhoto, setKtpPhoto] = useState<string | null>(
    initialRecord?.ktpPhoto ?? null
  );
  const [unitPhotos, setUnitPhotos] = useState<(string | null)[]>(
    initialRecord?.unitPhotos ?? [null, null, null]
  );
  const [contractNumber, setContractNumber] = useState(
    initialRecord?.contractNumber ?? "001/FHL/VII/2026"
  );
  const [signedContractFile, setSignedContractFile] = useState<string | null>(
    initialRecord?.signedContractFile ?? null
  );
  const [signedContractName, setSignedContractName] = useState<string>(
    initialRecord?.signedContractName ?? ""
  );

  const [formError, setFormError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [enlargedPhoto, setEnlargedPhoto] = useState<string | null>(null);

  const availableUnits = useMemo(
    () =>
      units.filter(
        (u) =>
          u.kodeProperty === kodeProperty &&
          (u.status === "Tersedia" ||
            (isEdit && u.unitNo === initialRecord?.nomorProperty))
      ),
    [units, kodeProperty, isEdit, initialRecord?.nomorProperty]
  );

  const handlePropertyChange = (nextProp: string) => {
    setKodeProperty(nextProp);
    const valid = new Set(
      units.filter((u) => u.kodeProperty === nextProp).map((u) => u.unitNo)
    );
    if (!valid.has(nomorProperty)) {
      setNomorProperty("");
    }
  };

  const readFileAsDataUrl = async (
    file: File | undefined,
    onDone: (dataUrl: string, fileName: string) => void
  ) => {
    if (!file) return;
    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Ukuran file melebihi batas maksimal 10 MB.");
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      onDone(compressed, file.name);
    } catch {
      setUploadError("Gagal memproses file.");
    }
  };

  const handleDownloadPrintable = (
    docType: "Contract Agreement" | "Occupancy Permit"
  ) => {
    const bodyHtml = `
      <div class="section-title">A. Identitas Tenant</div>
      <table class="kv-table">
        <tr>
          <th>Nama Tenant</th><td>${escapePdfHtml(nama || "-")}</td>
          <th>No. ID (${escapePdfHtml(idType)})</th><td>${escapePdfHtml(noId || "-")}</td>
        </tr>
        <tr>
          <th>No. WhatsApp</th><td>${escapePdfHtml(noWhatsapp || "-")}</td>
          <th>Email</th><td>${escapePdfHtml(email || "-")}</td>
        </tr>
        <tr>
          <th>Alamat Domisili</th><td colspan="3">${escapePdfHtml(alamat || "-")}</td>
        </tr>
      </table>

      <div class="section-title">B. Objek Unit &amp; Ketentuan Sewa</div>
      <table class="kv-table">
        <tr>
          <th>Properti</th><td>${escapePdfHtml(kodeProperty ? getPropertyLabel(kodeProperty) : "-")}</td>
          <th>Nomor Unit</th><td>${escapePdfHtml(nomorProperty || "-")}</td>
        </tr>
        <tr>
          <th>Periode Kontrak</th><td>${formatIndonesianDate(tanggalMulaiKontrak)} s.d. ${formatIndonesianDate(tanggalSelesaiKontrak)}</td>
          <th>Masa Sewa</th><td>${escapePdfHtml(masaSewa || "-")} Bulan</td>
        </tr>
        <tr>
          <th>Harga Sewa</th><td>Rp ${escapePdfHtml(hargaSewa || "-")} / ${escapePdfHtml(periodePembayaran)} Bulan</td>
          <th>Deposit Jaminan</th><td>Rp ${escapePdfHtml(depositSewa || "-")} (${lunasDiAwal ? "Lunas di Awal" : "Termin 1 & 2"})</td>
        </tr>
      </table>

      <div class="signs">
        <div class="sign-box">
          <div>Pihak Tenant</div>
          <div class="sign-line">${escapePdfHtml(nama || "( ............................ )")}</div>
        </div>
        <div class="sign-box">
          <div>Manajemen FamilHaus Living</div>
          <div class="sign-line">Admin / Pengelola</div>
        </div>
      </div>
    `;

    openPdfPreview({
      title: `${docType} — SPS-${contractNumber}`,
      subtitle: `${nama || "Tenant"} • ${kodeProperty || "-"} (${nomorProperty || "-"})`,
      html: buildPdfHtml({
        docTitle: docType,
        docSubtitle:
          docType === "Contract Agreement"
            ? "Perjanjian Sewa Menyewa Unit Apartemen"
            : "Surat Izin Penghunian Unit Apartemen",
        docCode: `SPS - ${contractNumber}`,
        statusLabel: initialRecord?.status || "Draft",
        statusTone: "orange",
        bodyHtml,
      }),
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !nama.trim() ||
      !noWhatsapp.trim() ||
      !noId.trim() ||
      !alamat.trim() ||
      !tanggalCheckIn ||
      !kodeProperty ||
      !nomorProperty ||
      !tanggalMulaiKontrak ||
      !tanggalSelesaiKontrak ||
      !masaSewa ||
      !periodePembayaran ||
      !hargaSewa ||
      !depositSewa ||
      !tanggalDeposit
    ) {
      setFormError(
        "Mohon lengkapi seluruh field bertanda * pada form Admission Tenant."
      );
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setFormError(null);
    const payload = {
      nama: nama.trim(),
      email: email.trim(),
      noWhatsapp: noWhatsapp.trim(),
      idType,
      noId: noId.trim(),
      alamat: alamat.trim(),
      tanggalShowUnit,
      tanggalCheckIn,
      referral,
      namaReferral: namaReferral.trim(),
      kodePic,
      kodeProperty,
      nomorProperty,
      tanggalMulaiKontrak,
      tanggalSelesaiKontrak,
      masaSewa,
      periodePembayaran,
      hargaSewa,
      depositSewa,
      tanggalDeposit,
      lunasDiAwal,
      depositTermin2: lunasDiAwal ? "" : depositTermin2,
      tanggalDepositTermin2: lunasDiAwal ? "" : tanggalDepositTermin2,
      contractNumber: contractNumber.trim(),
      ktpPhoto,
      unitPhotos,
      signedContractFile,
      signedContractName,
    };

    if (isEdit && initialRecord) {
      updateAdmission(initialRecord.id, {
        ...payload,
        status: signedContractFile ? "Aktif" : initialRecord.status,
      });
      syncAllMasterStores();
      router.push(`/admission?updated=${encodeURIComponent(initialRecord.id)}`);
    } else {
      const created = addAdmission(payload);
      if (sourceShowUnit) {
        updateStatus(sourceShowUnit.id, "Deal");
      }
      syncAllMasterStores();
      router.push(`/admission?created=${encodeURIComponent(created.id)}`);
    }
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
          href={sourceShowUnit ? "/show-unit" : "/admission"}
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[20px] font-bold text-slate-900 tracking-tight">
            {isEdit
              ? `Edit Tenant Admission — ${initialRecord?.id}`
              : "Admission Tenant"}
          </h1>
          <p className="text-xs text-slate-500">
            Lengkapi data identitas, kontrak sewa, dan unggah dokumen perjanjian
            tenant.
          </p>
        </div>
      </div>

      {/* Prefill Notice from Show Unit */}
      {sourceShowUnit && (
        <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 flex items-center gap-2.5 text-xs text-[#065F46]">
          <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
          <span>
            Data calon tenant diambil otomatis dari Show Unit{" "}
            <span className="font-mono font-semibold">{sourceShowUnit.id}</span>{" "}
            (<span className="font-semibold">{sourceShowUnit.nama}</span>).
            Silakan lengkapi data kontrak dan dokumen di bawah.
          </span>
        </div>
      )}

      {formError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
          {formError}
        </div>
      )}

      {/* SECTION 1 (FULL WIDTH): Form Identitas, Jadwal, Kontrak & Deposit */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            Data Identitas & Kontrak Tenant
          </h2>
        </div>

        {/* Grup A: Identitas Tenant (3 kolom sejajar) */}
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Ketik Nama Tenant"
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Email Tenant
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
                No WhatsApp <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                value={noWhatsapp}
                onChange={(e) => setNoWhatsapp(e.target.value)}
                placeholder="0812 - 3456 - 7890"
                className={inputBase}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  No ID <span className="text-rose-500">*</span>
                </span>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="idType"
                      checked={idType === "KTP"}
                      onChange={() => setIdType("KTP")}
                      className="accent-[#EA580C]"
                    />
                    KTP
                  </label>
                  <label className="inline-flex items-center gap-1 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="radio"
                      name="idType"
                      checked={idType === "Passport"}
                      onChange={() => setIdType("Passport")}
                      className="accent-[#EA580C]"
                    />
                    Passport
                  </label>
                </div>
              </div>
              <input
                type="text"
                value={noId}
                onChange={(e) => setNoId(e.target.value)}
                placeholder={`Masukkan Nomor ${idType}`}
                className={inputBase}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Alamat <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Ketik alamat lengkap sesuai identitas"
                className={inputBase}
              />
            </div>
          </div>
        </div>

        {/* Grup B: Jadwal, Referral & Unit (4 kolom sejajar) */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Show Unit
              </label>
              <input
                type="date"
                value={tanggalShowUnit}
                onChange={(e) => setTanggalShowUnit(e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Check-in <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={tanggalCheckIn}
                onChange={(e) => setTanggalCheckIn(e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Referral
              </label>
              <select
                value={referral}
                onChange={(e) => setReferral(e.target.value)}
                className={inputBase}
              >
                {REFERRAL_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nama Referral
              </label>
              <input
                type="text"
                value={namaReferral}
                onChange={(e) => setNamaReferral(e.target.value)}
                placeholder="Nama Referral"
                className={inputBase}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kode PIC Show Unit
              </label>
              <select
                value={kodePic}
                onChange={(e) => setKodePic(e.target.value)}
                className={inputBase}
              >
                <option value="">Pilih PIC</option>
                {activePics.map((pic) => (
                  <option key={pic.id} value={pic.code}>
                    {pic.code} — {pic.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kode Property <span className="text-rose-500">*</span>
              </label>
              <select
                value={kodeProperty}
                onChange={(e) => handlePropertyChange(e.target.value)}
                className={inputBase}
              >
                <option value="">Pilih Property</option>
                {activeProperties.map((p) => (
                  <option key={p.id} value={p.code}>
                    {p.code} — {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Nomor Property <span className="text-rose-500">*</span>
              </label>
              <select
                value={nomorProperty}
                onChange={(e) => setNomorProperty(e.target.value)}
                className={inputBase}
              >
                <option value="">
                  {availableUnits.length > 0
                    ? "Pilih Nomor Unit"
                    : "Pilih Property dulu"}
                </option>
                {availableUnits.map((u) => (
                  <option key={u.unitNo} value={u.unitNo}>
                    {u.unitNo} ({u.type})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Masa Sewa <span className="text-rose-500">*</span>
              </label>
              <div className={groupWrap}>
                <input
                  type="number"
                  min={1}
                  value={masaSewa}
                  onChange={(e) => setMasaSewa(e.target.value)}
                  className={groupInput}
                />
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-l border-slate-200">
                  Bulan
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Grup C: Kontrak, Harga & Deposit (4 kolom sejajar) */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Mulai Kontrak <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={tanggalMulaiKontrak}
                onChange={(e) => setTanggalMulaiKontrak(e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Selesai Kontrak <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={tanggalSelesaiKontrak}
                onChange={(e) => setTanggalSelesaiKontrak(e.target.value)}
                className={inputBase}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Periode Pembayaran <span className="text-rose-500">*</span>
              </label>
              <div className={groupWrap}>
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                  Per
                </span>
                <input
                  type="number"
                  min={1}
                  value={periodePembayaran}
                  onChange={(e) => setPeriodePembayaran(e.target.value)}
                  className={groupInput}
                />
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-l border-slate-200">
                  Bulan
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Harga Sewa <span className="text-rose-500">*</span>
              </label>
              <div className={groupWrap}>
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={hargaSewa}
                  onChange={(e) =>
                    setHargaSewa(formatCurrencyInput(e.target.value))
                  }
                  placeholder="4.000.000"
                  className={groupInput}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Deposit Sewa <span className="text-rose-500">*</span>
              </label>
              <div className={groupWrap}>
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={depositSewa}
                  onChange={(e) =>
                    setDepositSewa(formatCurrencyInput(e.target.value))
                  }
                  placeholder="4.000.000"
                  className={groupInput}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Deposit <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={tanggalDeposit}
                onChange={(e) => setTanggalDeposit(e.target.value)}
                className={inputBase}
              />
            </div>

            <div
              className={
                lunasDiAwal ? "opacity-45 pointer-events-none" : ""
              }
            >
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Deposit Sewa Termin 2
              </label>
              <div className={groupWrap}>
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  disabled={lunasDiAwal}
                  value={depositTermin2}
                  onChange={(e) =>
                    setDepositTermin2(formatCurrencyInput(e.target.value))
                  }
                  placeholder="2.000.000"
                  className={groupInput}
                />
              </div>
            </div>

            <div
              className={
                lunasDiAwal ? "opacity-45 pointer-events-none" : ""
              }
            >
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Tanggal Deposit Termin 2
              </label>
              <input
                type="date"
                disabled={lunasDiAwal}
                value={tanggalDepositTermin2}
                onChange={(e) => setTanggalDepositTermin2(e.target.value)}
                className={inputBase}
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={lunasDiAwal}
              onChange={(e) => setLunasDiAwal(e.target.checked)}
              className="w-4 h-4 rounded accent-[#EA580C]"
            />
            <span className="text-xs font-semibold text-slate-700">
              Pembayaran Deposit Tanpa Termin ke-2 (Lunas di Awal)
            </span>
          </label>
        </div>
      </div>

      {/* SECTION 2 (FULL WIDTH BELOW): Upload KTP, Kondisi Unit & Download/Upload Kontrak */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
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

        {/* STEP 1: Upload Document */}
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2.5">
            <span className="w-6 h-6 rounded-md bg-[#DBEAFE] text-[#1D4ED8] text-xs font-bold flex items-center justify-center">
              1
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Upload Document
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Upload KTP (4 cols) */}
            <div className="md:col-span-4 rounded-2xl bg-[#F3F4F6] border border-slate-200/80 p-4 flex flex-col justify-between space-y-2.5">
              <div className="text-center leading-tight">
                <div className="text-[11px] text-slate-500">Upload</div>
                <div className="text-xs font-bold text-slate-900">{idType}</div>
              </div>

              <div className="relative h-32 rounded-xl border border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center">
                {ktpPhoto ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={ktpPhoto}
                      alt={`Foto ${idType}`}
                      onClick={() => setEnlargedPhoto(ktpPhoto)}
                      className="w-full h-full object-cover cursor-zoom-in"
                    />
                    <button
                      type="button"
                      onClick={() => setKtpPhoto(null)}
                      className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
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
                        readFileAsDataUrl(e.target.files?.[0], (url) =>
                          setKtpPhoto(url)
                        );
                        e.target.value = "";
                      }}
                    />
                  </label>
                )}
              </div>

              <div className="text-center text-[11px] italic text-slate-400">
                Click To Enlarge
              </div>
            </div>

            {/* Upload Kondisi Unit & Serah Terima Kunci / Akses (8 cols) */}
            <div className="md:col-span-8 rounded-2xl bg-[#F3F4F6] border border-slate-200/80 p-4 flex flex-col justify-between space-y-2.5">
              <div className="text-center leading-tight">
                <div className="text-[11px] text-slate-500">Upload</div>
                <div className="text-xs font-bold text-slate-900">
                  Kondisi Unit & Serah Terima Kunci / Akses
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {unitPhotos.map((photo, idx) => (
                  <div
                    key={idx}
                    className="relative h-32 rounded-xl border border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center"
                  >
                    {photo ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={photo}
                          alt={`Kondisi Unit ${idx + 1}`}
                          onClick={() => setEnlargedPhoto(photo)}
                          className="w-full h-full object-cover cursor-zoom-in"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = [...unitPhotos];
                            next[idx] = null;
                            setUnitPhotos(next);
                          }}
                          className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-rose-600 cursor-pointer"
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
                        <span className="text-[10px] text-slate-400">
                          Max 10 MB
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            readFileAsDataUrl(e.target.files?.[0], (url) => {
                              const next = [...unitPhotos];
                              next[idx] = url;
                              setUnitPhotos(next);
                            });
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
          </div>
        </div>

        <hr className="border-slate-200" />

        {/* STEP 2: Download Document */}
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2.5">
            <span className="w-6 h-6 rounded-md bg-[#DBEAFE] text-[#1D4ED8] text-xs font-bold flex items-center justify-center">
              2
            </span>
            <h3 className="text-sm font-bold text-slate-900">
              Download Document
            </h3>
          </div>

          <div className="flex items-center justify-center gap-2.5 flex-wrap">
            <span className="text-xs font-bold text-slate-800">
              Contract Number : SPS -
            </span>
            <input
              type="text"
              value={contractNumber}
              onChange={(e) => setContractNumber(e.target.value)}
              className="w-56 rounded-xl border border-slate-200 bg-[#F3F4F6] px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-[#EA580C] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl mx-auto">
            <div className="rounded-2xl bg-[#F3F4F6] border border-slate-200/80 p-4 flex flex-col items-center space-y-3">
              <div className="text-center leading-tight">
                <div className="text-[11px] text-slate-500">Download</div>
                <div className="text-xs font-bold text-slate-900">
                  Contract Agreement
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDownloadPrintable("Contract Agreement")}
                className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center gap-1 hover:border-[#EA580C] transition-colors cursor-pointer"
              >
                <span className="px-2 py-0.5 rounded bg-[#DC2626] text-white text-[10px] font-bold tracking-wider">
                  PDF
                </span>
                <ArrowDown className="w-3.5 h-3.5 text-[#DC2626]" />
              </button>

              <span className="text-[11px] italic text-slate-500">
                Tenant Signature Required
              </span>
            </div>

            <div className="rounded-2xl bg-[#F3F4F6] border border-slate-200/80 p-4 flex flex-col items-center space-y-3">
              <div className="text-center leading-tight">
                <div className="text-[11px] text-slate-500">Download</div>
                <div className="text-xs font-bold text-slate-900">
                  Occupancy Permit
                </div>
              </div>

              <button
                type="button"
                onClick={() => handleDownloadPrintable("Occupancy Permit")}
                className="w-16 h-16 rounded-xl bg-white border border-slate-200 flex flex-col items-center justify-center gap-1 hover:border-[#EA580C] transition-colors cursor-pointer"
              >
                <span className="px-2 py-0.5 rounded bg-[#DC2626] text-white text-[10px] font-bold tracking-wider">
                  PDF
                </span>
                <ArrowDown className="w-3.5 h-3.5 text-[#DC2626]" />
              </button>

              <span className="text-[11px] italic text-slate-500">
                Submit To Management
              </span>
            </div>
          </div>
        </div>

        <hr className="border-slate-200" />

        {/* STEP 3: Upload Contract Signed & Duty Stamped */}
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-2.5">
            <span className="w-6 h-6 rounded-md bg-[#DBEAFE] text-[#1D4ED8] text-xs font-bold flex items-center justify-center">
              3
            </span>
            <h3 className="text-sm font-bold text-slate-900 text-center">
              Upload Document & Kondisi Unit & Serah Terima Kunci / Akses
            </h3>
          </div>

          <div className="rounded-2xl bg-[#F3F4F6] border border-slate-200/80 p-4 space-y-3">
            <div className="text-center text-xs font-bold text-slate-900">
              Contract Signed & Duty Stamped
            </div>

            <div className="relative min-h-28 rounded-xl border border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center p-3">
              {signedContractFile ? (
                <div className="flex items-center justify-between w-full gap-3 px-2">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0">
                      <FileText className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {signedContractName || "Contract_Signed.pdf"}
                      </p>
                      <p className="text-[11px] text-emerald-600 font-medium">
                        Dokumen terunggah
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSignedContractFile(null);
                      setSignedContractName("");
                    }}
                    className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <label className="w-full h-24 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors text-center">
                  <Upload className="w-4 h-4 text-slate-400 mb-1" />
                  <span className="text-xs font-semibold text-slate-600">
                    Upload
                  </span>
                  <span className="text-[10px] text-slate-400">Max 10 MB</span>
                  <input
                    type="file"
                    accept=".pdf,image/*"
                    className="hidden"
                    onChange={(e) => {
                      readFileAsDataUrl(
                        e.target.files?.[0],
                        (url, fileName) => {
                          setSignedContractFile(url);
                          setSignedContractName(fileName);
                        }
                      );
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
          </div>
        </div>

        {/* Submit Footer */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link
            href={sourceShowUnit ? "/show-unit" : "/admission"}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {isEdit ? "Simpan Perubahan" : "Simpan Admission"}
          </button>
        </div>
      </div>

      {/* Lightbox */}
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
              alt="Preview Dokumen"
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </form>
  );
}
