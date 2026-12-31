"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, Copy, Send, Upload, X } from "lucide-react";
import { useOwnerFinance } from "@/lib/owner-finance-store";
import { compressImageFile } from "@/lib/types";

function formatRp(n: number): string {
  return (
    "Rp " +
    String(Math.max(0, Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".")
  );
}

function TransferOwnerContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefillDspId = searchParams.get("dspId") ?? "";

  const { dspList, createOwnerTransfer } = useOwnerFinance();

  const availableDsp = dspList.filter((d) => d.status !== "Sudah Transfer");

  const [selectedDspId, setSelectedDspId] = useState("");
  const [tanggalTransfer, setTanggalTransfer] = useState("2026-12-18");
  const [bankPengirim, setBankPengirim] = useState("BCA FHL Operasional");
  const [buktiTransfer, setBuktiTransfer] = useState<string | null>(null);
  const [catatan, setCatatan] = useState("");
  const [copiedRek, setCopiedRek] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const effectiveDspId =
    selectedDspId ||
    (prefillDspId && dspList.some((d) => d.id === prefillDspId)
      ? prefillDspId
      : availableDsp[0]?.id ?? "");
  const selectedDsp = dspList.find((d) => d.id === effectiveDspId) ?? null;

  const handleCopyRekening = async (noRek: string) => {
    try {
      await navigator.clipboard.writeText(noRek);
      setCopiedRek(true);
      setTimeout(() => setCopiedRek(false), 2000);
    } catch {
      // Ignore clipboard errors
    }
  };

  const handleUploadProof = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (file.size > 10 * 1024 * 1024) {
      setError("Ukuran file melebihi batas maksimal 10 MB.");
      return;
    }
    try {
      const compressed = await compressImageFile(file);
      setBuktiTransfer(compressed);
    } catch {
      setError("Gagal memproses gambar bukti transfer.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDsp) {
      setError("Pilih unit DSP yang akan ditransfer terlebih dahulu.");
      return;
    }
    setError(null);
    const created = createOwnerTransfer({
      dspId: selectedDsp.id,
      noProperti: selectedDsp.noProperti,
      namaOwner: selectedDsp.namaOwner,
      bankTujuan: selectedDsp.namaBank,
      noRekeningTujuan: selectedDsp.noRekening,
      nominalTransfer: selectedDsp.dspNetOwner,
      tanggalTransfer,
      bankPengirim,
      buktiTransfer,
      catatan: catatan.trim(),
    });
    router.push(
      `/finance-owner/transfer-list?created=${encodeURIComponent(created.id)}`
    );
  };

  const inputBase =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 transition-colors";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/finance-owner/transfer-list"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke List Transfer Owner"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            Transfer Owner
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Proses final transfer DSP ke pemilik unit apartemen.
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
        className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5"
      >
        <div className="border-b border-slate-100 pb-3">
          <h2 className="text-[15px] font-bold text-slate-900">
            Proses Final Transfer ke Pemilik Unit
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Pilih Unit DSP <span className="text-rose-500">*</span>
            </label>
            <select
              value={effectiveDspId}
              onChange={(e) => setSelectedDspId(e.target.value)}
              className={inputBase}
            >
              <option value="">-- Pilih Unit DSP --</option>
              {availableDsp.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.noProperti} — {d.namaOwner} ({formatRp(d.dspNetOwner)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tanggal Transfer <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={tanggalTransfer}
              onChange={(e) => setTanggalTransfer(e.target.value)}
              className={inputBase}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Bank Pengirim (FHL)
            </label>
            <select
              value={bankPengirim}
              onChange={(e) => setBankPengirim(e.target.value)}
              className={inputBase}
            >
              <option value="BCA FHL Operasional">BCA FHL Operasional</option>
              <option value="Mandiri FHL">Mandiri FHL</option>
              <option value="BNI FHL">BNI FHL</option>
            </select>
          </div>
        </div>

        {selectedDsp && (
          <div className="rounded-xl bg-[#FFF7ED] border border-orange-200 p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <span className="text-slate-500">Pemilik Unit</span>
              <div className="font-bold text-slate-900 mt-0.5">
                {selectedDsp.namaOwner}
              </div>
            </div>
            <div>
              <span className="text-slate-500">Rekening Tujuan</span>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="font-mono font-bold text-slate-900">
                  {selectedDsp.namaBank || "-"}{" "}
                  {selectedDsp.noRekening ? `— ${selectedDsp.noRekening}` : "(Belum diisi)"}
                </span>
                {selectedDsp.noRekening && (
                  <button
                    type="button"
                    onClick={() => handleCopyRekening(selectedDsp.noRekening)}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-orange-200 bg-white hover:bg-orange-50 text-[11px] font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    {copiedRek ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-600" />
                        <span className="text-emerald-600">Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
            <div>
              <span className="text-slate-500">Nominal Transfer (DSP Net)</span>
              <div className="text-base font-bold text-[#EA580C] mt-0.5 tabular-nums">
                {formatRp(selectedDsp.dspNetOwner)}
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Upload Bukti Transfer
            </label>
            <div className="relative h-28 rounded-xl border border-dashed border-slate-300 bg-white overflow-hidden flex items-center justify-center">
              {buktiTransfer ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={buktiTransfer}
                    alt="Bukti Transfer Owner"
                    className="w-full h-full object-contain bg-slate-50"
                  />
                  <button
                    type="button"
                    onClick={() => setBuktiTransfer(null)}
                    className="absolute top-2 right-2 w-6 h-6 rounded-full bg-rose-600 text-white flex items-center justify-center hover:bg-rose-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </>
              ) : (
                <label className="w-full h-full flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors p-2 text-center">
                  <Upload className="w-4 h-4 text-slate-400 mb-1" />
                  <span className="text-xs font-semibold text-slate-600">
                    Upload Bukti Transfer
                  </span>
                  <span className="text-[10px] text-slate-400">Max 10 MB</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      handleUploadProof(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Catatan Transfer
              </label>
              <textarea
                rows={3}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Catatan settlement / keterangan transfer ke owner..."
                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 resize-none"
              />
            </div>

            <div className="flex justify-end gap-2.5">
              <Link
                href="/finance-owner/transfer-list"
                className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
              >
                Batal
              </Link>
              <button
                type="submit"
                disabled={!selectedDsp}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-50 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Proses Final Transfer
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default function TransferOwnerPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Memuat form Transfer Owner...
        </div>
      }
    >
      <TransferOwnerContent />
    </Suspense>
  );
}
