"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Download,
  Home,
  Lock,
  Upload,
  User,
  Wrench,
  X,
} from "lucide-react";
import { useWorkOrders } from "@/lib/maintenance-store";
import { useAdmissions } from "@/lib/admission-store";
import { usePdfPreview } from "@/components/pdf-preview-modal";
import { buildPdfHtml, escapePdfHtml } from "@/lib/pdf-template";
import {
  PaymentStatus,
  WorkOrderRequest,
  compressImageFile,
  getPropertyLabel,
} from "@/lib/types";

function PhotoUploadGrid({
  photos,
  onUpload,
  onRemove,
  onEnlarge,
  labelText,
  borderColor,
  textColor,
  disabled,
}: {
  photos: (string | null)[];
  onUpload: (index: number, file: File | undefined) => void;
  onRemove: (index: number) => void;
  onEnlarge: (src: string) => void;
  labelText: string;
  borderColor: string;
  textColor: string;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
      {photos.map((photo, idx) => (
        <div
          key={idx}
          className={`relative h-28 rounded-xl border border-dashed ${borderColor} bg-white overflow-hidden flex items-center justify-center`}
        >
          {photo ? (
            <>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo}
                alt={`Foto ${idx + 1}`}
                onClick={() => onEnlarge(photo)}
                className="w-full h-full object-cover cursor-zoom-in"
              />
              {!disabled && (
                <button
                  type="button"
                  onClick={() => onRemove(idx)}
                  className="absolute top-1.5 right-1.5 w-6 h-6 rounded-md bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 cursor-pointer"
                  aria-label="Hapus foto"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </>
          ) : (
            <label
              className={`w-full h-full flex flex-col items-center justify-center p-2 text-center ${
                disabled
                  ? "cursor-not-allowed opacity-60"
                  : "cursor-pointer hover:bg-slate-50 transition-colors"
              }`}
            >
              <Upload className={`w-4 h-4 mb-1 ${textColor}`} />
              <span className={`text-xs font-semibold ${textColor}`}>
                {labelText}
              </span>
              <span className="text-[10px] text-slate-400">Max 10 MB</span>
              <input
                type="file"
                accept="image/*"
                disabled={disabled}
                className="hidden"
                onChange={(e) => {
                  onUpload(idx, e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>
      ))}
    </div>
  );
}

function normalizeSlots(arr?: (string | null)[]): (string | null)[] {
  if (arr && arr.length === 4) return arr;
  return [null, null, null, null];
}

function WorkOrderExecution({ record }: { record: WorkOrderRequest }) {
  const { updateWorkOrder } = useWorkOrders();
  const { admissions } = useAdmissions();
  const { openPdfPreview } = usePdfPreview();

  const matchedAdmission = admissions.find(
    (a) =>
      a.kodeProperty === record.kodeProperty &&
      a.nomorProperty === record.nomorProperty
  );
  const residentName = matchedAdmission?.nama || "Belum ada penghuni";

  const stage1Photos = normalizeSlots(record.stage1Photos);
  const stage2Photos = normalizeSlots(record.stage2Photos);
  const stage3Photos = normalizeSlots(record.stage3Photos);

  const [stage3Note, setStage3Note] = useState(record.stage3Note ?? "");
  const [statusPembayaran, setStatusPembayaran] = useState<PaymentStatus>(
    record.statusPembayaran
  );

  const [uploadError, setUploadError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [enlargedPhoto, setEnlargedPhoto] = useState<string | null>(null);

  const hasStage1Photo = stage1Photos.some((p) => p !== null);
  const isStage2Unlocked =
    Boolean(record.stage2Unlocked) || record.statusPekerjaan === "Selesai";
  const isStage3Unlocked =
    isStage2Unlocked && stage2Photos.some((p) => p !== null);

  const handleUploadPhoto = async (
    stage: 1 | 2 | 3,
    index: number,
    file: File | undefined
  ) => {
    if (!file) return;
    setUploadError(null);
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Ukuran file melebihi batas maksimal 10 MB.");
      return;
    }
    try {
      const compressedUrl = await compressImageFile(file);
      if (stage === 1) {
        const next = [...stage1Photos];
        next[index] = compressedUrl;
        updateWorkOrder(record.id, {
          stage1Photos: next,
          statusPekerjaan:
            record.statusPekerjaan === "Baru" ||
            record.statusPekerjaan === "Batal"
              ? "Pengecekan"
              : record.statusPekerjaan,
        });
      } else if (stage === 2) {
        const next = [...stage2Photos];
        next[index] = compressedUrl;
        updateWorkOrder(record.id, {
          stage2Photos: next,
          statusPekerjaan:
            record.statusPekerjaan === "Selesai" ? "Selesai" : "Pengerjaan",
        });
      } else {
        const next = [...stage3Photos];
        next[index] = compressedUrl;
        updateWorkOrder(record.id, { stage3Photos: next });
      }
    } catch {
      setUploadError("Gagal memproses gambar. Silakan coba file lain.");
    }
  };

  const handleRemovePhoto = (stage: 1 | 2 | 3, index: number) => {
    if (stage === 1) {
      const next = [...stage1Photos];
      next[index] = null;
      const stillHasPhoto = next.some((p) => p !== null);
      updateWorkOrder(record.id, {
        stage1Photos: next,
        stage2Unlocked: stillHasPhoto ? record.stage2Unlocked : false,
      });
    } else if (stage === 2) {
      const next = [...stage2Photos];
      next[index] = null;
      updateWorkOrder(record.id, { stage2Photos: next });
    } else {
      const next = [...stage3Photos];
      next[index] = null;
      updateWorkOrder(record.id, { stage3Photos: next });
    }
  };

  const handleSetPengerjaan = () => {
    setUploadError(null);
    if (!hasStage1Photo) {
      setUploadError(
        "Unggah minimal 1 foto bukti pada Tahap 1 sebelum klik Pengerjaan."
      );
      return;
    }
    updateWorkOrder(record.id, {
      statusPekerjaan: "Pengerjaan",
      stage2Unlocked: true,
    });
    setFeedback("Status Pengerjaan aktif — Tahap 2: Form Pengerjaan telah dibuka.");
  };

  const handleDownloadInvoice = () => {
    const tone =
      record.statusPembayaran === "Paid" ? "emerald" : "amber";
    const bodyHtml = `
      <table class="kv-table">
        <tr>
          <th>Properti</th><td>${escapePdfHtml(getPropertyLabel(record.kodeProperty))}</td>
          <th>Nomor Unit</th><td>${escapePdfHtml(record.nomorProperty)}</td>
        </tr>
        <tr>
          <th>Penghuni</th><td>${escapePdfHtml(residentName)}</td>
          <th>Tanggal &amp; Jam</th><td>${escapePdfHtml(record.tanggalPengerjaan)} (${escapePdfHtml(record.jamMulai)} - ${escapePdfHtml(record.jamSelesai)} WIB)</td>
        </tr>
        <tr>
          <th>Petugas / Vendor</th><td>${escapePdfHtml(record.namaPetugas)} (${escapePdfHtml(record.kodeVendor)})</td>
          <th>Tagih Ke</th><td>${escapePdfHtml(record.kodePembayaran)}</td>
        </tr>
      </table>

      <div class="section-title">Rincian Biaya Work Order</div>
      <table>
        <thead>
          <tr>
            <th>Pekerjaan</th>
            <th>Qty</th>
            <th class="num">Harga Satuan</th>
            <th class="num">Biaya Admin</th>
            <th class="num">Total</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${escapePdfHtml(record.pekerjaan)}</td>
            <td>${record.quantity} ${escapePdfHtml(record.satuan)}</td>
            <td class="num">Rp ${escapePdfHtml(record.hargaSatuan)}</td>
            <td class="num">Rp ${escapePdfHtml(record.biayaAdmin)}</td>
            <td class="num"><strong>Rp ${escapePdfHtml(record.hargaTotal)}</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="summary-box">
        <span class="label">Total Biaya Work Order</span>
        <span class="value">Rp ${escapePdfHtml(record.hargaTotal)}</span>
      </div>
    `;

    openPdfPreview({
      title: `Invoice Work Order — ${record.id}`,
      subtitle: `${getPropertyLabel(record.kodeProperty)} (${record.nomorProperty})`,
      html: buildPdfHtml({
        docTitle: "Invoice Work Order Maintenance",
        docSubtitle: "Rincian Biaya Perbaikan & Perawatan Unit",
        docCode: record.id,
        statusLabel: `${record.statusPekerjaan} • ${record.statusPembayaran}`,
        statusTone: tone,
        bodyHtml,
      }),
    });
  };

  const handleFinishStage3 = () => {
    updateWorkOrder(record.id, {
      stage3Note: stage3Note.trim(),
      statusPembayaran,
      statusPekerjaan: "Selesai",
    });
    setFeedback("Work Order berhasil diselesaikan (Status: Selesai).");
  };

  return (
    <div className="space-y-5">
      {/* Top Header Bar: Back button di kiri + Judul */}
      <div className="flex items-center gap-3">
        <Link
          href="/maintenance"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke List Work Order"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[20px] font-bold text-slate-900 tracking-tight">
            Work Order
          </h1>
          <p className="text-xs text-slate-500">
            Pengerjaan 3 tahap untuk{" "}
            <span className="font-mono font-semibold text-slate-700">
              {record.id}
            </span>
          </p>
        </div>
      </div>

      {/* Info Card: Kode Property, Nomor Property & Nama Penghuni */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <Wrench className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400">
                Kode Work Order
              </div>
              <div className="font-mono text-sm font-bold text-slate-900 truncate">
                {record.id}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400">
                Kode Property
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">
                {getPropertyLabel(record.kodeProperty)}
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
                {record.nomorProperty}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-[11px] font-medium text-slate-400">
                Nama Penghuni
              </div>
              <div className="text-sm font-bold text-slate-900 truncate">
                {residentName}
              </div>
            </div>
          </div>
        </div>
      </div>

      {uploadError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-2.5 text-xs font-medium text-rose-700 flex items-center justify-between">
          <span>{uploadError}</span>
          <button type="button" onClick={() => setUploadError(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {feedback && (
        <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 text-xs font-semibold text-[#065F46] flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#059669]" />
            {feedback}
          </span>
          <button type="button" onClick={() => setFeedback(null)}>
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* TAHAP 1: Request & Bukti Awal */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-[#FFF7ED] text-[#EA580C] text-xs font-bold flex items-center justify-center">
              1
            </span>
            <h2 className="text-sm font-bold text-slate-900">
              Tahap 1: Detail Order & Bukti Awal
            </h2>
          </div>
          <span className="text-xs font-semibold text-slate-500">
            Status:{" "}
            <span className="text-slate-900">{record.statusPekerjaan}</span>
          </span>
        </div>

        <div className="overflow-x-auto rounded-xl border border-slate-100">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold text-slate-400">
                <th className="py-2.5 px-3">No</th>
                <th className="py-2.5 px-3">Req. By</th>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Jam</th>
                <th className="py-2.5 px-3">Kode Kerja</th>
                <th className="py-2.5 px-3">Pekerjaan dan Catatan</th>
                <th className="py-2.5 px-3">Qty</th>
                <th className="py-2.5 px-3">Harga Satuan</th>
                <th className="py-2.5 px-3">Harga Total</th>
                <th className="py-2.5 px-3">Status Kerja</th>
                <th className="py-2.5 px-3">Status Bayar</th>
                <th className="py-2.5 px-3">Vdr</th>
                <th className="py-2.5 px-3">Petugas</th>
              </tr>
            </thead>
            <tbody>
              <tr className="text-slate-800">
                <td className="py-3 px-3 font-semibold">1</td>
                <td className="py-3 px-3 font-semibold">{record.requestOleh}</td>
                <td className="py-3 px-3 whitespace-nowrap">
                  {record.tanggalPengerjaan}
                </td>
                <td className="py-3 px-3 whitespace-nowrap">
                  {record.jamMulai}
                </td>
                <td className="py-3 px-3 font-medium">
                  {record.kodePekerjaan}
                </td>
                <td className="py-3 px-3 min-w-[200px]">
                  <div className="font-bold text-slate-900">
                    {record.pekerjaan}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Catatan: {record.keluhan}
                  </div>
                </td>
                <td className="py-3 px-3 whitespace-nowrap font-semibold">
                  {record.quantity} {record.satuan}
                </td>
                <td className="py-3 px-3 whitespace-nowrap font-semibold">
                  Rp {record.hargaSatuan}
                </td>
                <td className="py-3 px-3 whitespace-nowrap font-bold">
                  Rp {record.hargaTotal}
                </td>
                <td className="py-3 px-3 whitespace-nowrap font-semibold">
                  {record.statusPekerjaan}
                </td>
                <td className="py-3 px-3 whitespace-nowrap font-semibold">
                  {record.statusPembayaran}
                </td>
                <td className="py-3 px-3">{record.kodeVendor}</td>
                <td className="py-3 px-3 font-semibold">
                  {record.namaPetugas}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <PhotoUploadGrid
          photos={stage1Photos}
          onUpload={(idx, file) => handleUploadPhoto(1, idx, file)}
          onRemove={(idx) => handleRemovePhoto(1, idx)}
          onEnlarge={setEnlargedPhoto}
          labelText="Upload"
          borderColor="border-slate-300"
          textColor="text-slate-600"
        />

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              updateWorkOrder(record.id, {
                statusPekerjaan: "Batal",
                stage2Unlocked: false,
              });
              setFeedback("Work Order dibatalkan (Status: Batal).");
            }}
            className="px-5 py-2 rounded-full bg-[#F87171] hover:bg-[#EF4444] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Batal
          </button>

          <div className="flex items-center gap-2.5 flex-wrap">
            <button
              type="button"
              onClick={handleSetPengerjaan}
              className="px-5 py-2 rounded-full bg-[#FCD34D] hover:bg-[#FBBF24] text-slate-900 text-xs font-semibold transition-colors cursor-pointer"
            >
              Set Pengerjaan
            </button>

            <button
              type="button"
              onClick={handleDownloadInvoice}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#4ADE80] hover:bg-[#22C55E] text-slate-900 text-xs font-semibold transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Download Invoice
            </button>
          </div>
        </div>
      </div>

      {/* TAHAP 2: Form Pengerjaan (Terkunci sebelum upload foto Tahap 1 + klik Set On Track) */}
      <div className="rounded-2xl border border-[#A7F3D0] bg-[#ECFDF5] p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-white text-[#059669] border border-[#A7F3D0] text-xs font-bold flex items-center justify-center">
              2
            </span>
            <h2 className="text-sm font-bold text-[#065F46]">
              Tahap 2: Form Pengerjaan
            </h2>
          </div>

          <span className="px-3 py-1 rounded-full bg-[#D1FAE5] text-[#065F46] text-xs font-semibold">
            {isStage2Unlocked ? `Status: ${record.statusPekerjaan}` : "Terkunci"}
          </span>
        </div>

        {!isStage2Unlocked && (
          <div className="rounded-xl bg-white/90 border border-[#A7F3D0] px-4 py-3 flex items-center gap-2.5 text-xs text-[#065F46]">
            <Lock className="w-4 h-4 text-[#059669] shrink-0" />
            <span>
              Tahap 2 terkunci. Unggah minimal <strong>1 foto</strong> pada
              Tahap 1 lalu klik tombol <strong>Set Pengerjaan</strong> untuk
              membuka form pengerjaan.
            </span>
          </div>
        )}

        <div className="bg-white rounded-xl border border-[#D1FAE5] overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold text-slate-400">
                <th className="py-2.5 px-3">No</th>
                <th className="py-2.5 px-3">Req. By</th>
                <th className="py-2.5 px-3">Tanggal</th>
                <th className="py-2.5 px-3">Jam</th>
                <th className="py-2.5 px-3">Kode Kerja</th>
                <th className="py-2.5 px-3">Pekerjaan</th>
                <th className="py-2.5 px-3">Status Kerja</th>
                <th className="py-2.5 px-3">Petugas</th>
              </tr>
            </thead>
            <tbody>
              <tr className="text-slate-800">
                <td className="py-3 px-3 font-semibold">1</td>
                <td className="py-3 px-3 font-semibold">{record.requestOleh}</td>
                <td className="py-3 px-3">{record.tanggalPengerjaan}</td>
                <td className="py-3 px-3">{record.jamMulai}</td>
                <td className="py-3 px-3">{record.kodePekerjaan}</td>
                <td className="py-3 px-3 font-bold">{record.pekerjaan}</td>
                <td className="py-3 px-3 font-semibold text-[#059669]">
                  {record.statusPekerjaan}
                </td>
                <td className="py-3 px-3 font-semibold">
                  {record.namaPetugas}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <PhotoUploadGrid
          photos={stage2Photos}
          onUpload={(idx, file) => handleUploadPhoto(2, idx, file)}
          onRemove={(idx) => handleRemovePhoto(2, idx)}
          onEnlarge={setEnlargedPhoto}
          labelText="Upload Foto"
          borderColor="border-[#6EE7B7]"
          textColor="text-[#059669]"
          disabled={!isStage2Unlocked}
        />
      </div>

      {/* TAHAP 3: Verifikasi & Penyelesaian Akhir (Terkunci sebelum Tahap 2 punya foto) */}
      <div className="rounded-2xl border border-orange-200 bg-[#FFF7ED] p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 rounded-md bg-white text-[#EA580C] border border-orange-200 text-xs font-bold flex items-center justify-center">
              3
            </span>
            <h2 className="text-sm font-bold text-slate-900">
              Tahap 3: Verifikasi & Penyelesaian Akhir
            </h2>
          </div>

          <span className="px-3 py-1 rounded-full bg-white border border-orange-200 text-[#EA580C] text-xs font-semibold">
            {isStage3Unlocked ? "Siap Diverifikasi" : "Terkunci"}
          </span>
        </div>

        {!isStage3Unlocked && (
          <div className="rounded-xl bg-white border border-orange-200 px-4 py-3 flex items-center gap-2.5 text-xs text-slate-700">
            <Lock className="w-4 h-4 text-[#EA580C] shrink-0" />
            <span>
              Tahap 3 terkunci. Selesaikan <strong>Tahap 2</strong> (unggah
              minimal 1 foto pengerjaan) terlebih dahulu.
            </span>
          </div>
        )}

        <PhotoUploadGrid
          photos={stage3Photos}
          onUpload={(idx, file) => handleUploadPhoto(3, idx, file)}
          onRemove={(idx) => handleRemovePhoto(3, idx)}
          onEnlarge={setEnlargedPhoto}
          labelText="Upload Foto Akhir"
          borderColor="border-orange-300"
          textColor="text-[#EA580C]"
          disabled={!isStage3Unlocked}
        />

        <div
          className={`grid grid-cols-1 md:grid-cols-3 gap-4 items-end ${
            !isStage3Unlocked ? "opacity-50 pointer-events-none" : ""
          }`}
        >
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Status Pembayaran
            </label>
            <select
              disabled={!isStage3Unlocked}
              value={statusPembayaran}
              onChange={(e) =>
                setStatusPembayaran(e.target.value as PaymentStatus)
              }
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 focus:border-[#EA580C] focus:outline-none"
            >
              <option value="Unpaid">Unpaid</option>
              <option value="Partial">Partial</option>
              <option value="Paid">Paid</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Catatan Verifikasi Akhir
            </label>
            <input
              type="text"
              disabled={!isStage3Unlocked}
              value={stage3Note}
              onChange={(e) => setStage3Note(e.target.value)}
              placeholder="Hasil pengecekan akhir oleh admin..."
              className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 focus:border-[#EA580C] focus:outline-none"
            />
          </div>

          <button
            type="button"
            disabled={!isStage3Unlocked}
            onClick={handleFinishStage3}
            className="h-10 inline-flex items-center justify-center gap-2 px-5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" />
            Selesaikan Work Order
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
              alt="Preview Foto Work Order"
              className="w-full max-h-[80vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </div>
  );
}

function WorkOrderContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { workOrders } = useWorkOrders();

  const record = workOrders.find((item) => item.id === id);

  if (!record) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-800">
          Data Work Order tidak ditemukan.
        </p>
        <Link
          href="/maintenance"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#EA580C] text-white text-xs font-semibold hover:bg-[#C2410C] transition-colors"
        >
          Kembali ke Daftar
        </Link>
      </div>
    );
  }

  return <WorkOrderExecution key={record.id} record={record} />;
}

export default function WorkOrderPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Memuat halaman Work Order...
        </div>
      }
    >
      <WorkOrderContent />
    </Suspense>
  );
}
