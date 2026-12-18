"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Save } from "lucide-react";
import { useMaterials } from "@/lib/material-store";
import { VendorItem } from "@/lib/types";

export function VendorForm({ vendor }: { vendor?: VendorItem }) {
  const router = useRouter();
  const { addVendor, updateVendor } = useMaterials();
  const isEdit = Boolean(vendor);

  const [namaVendor, setNamaVendor] = useState(vendor?.namaVendor ?? "");
  const [kategori, setKategori] = useState(
    vendor?.kategori ?? "Material Bangunan"
  );
  const [noTelepon, setNoTelepon] = useState(vendor?.noTelepon ?? "");
  const [email, setEmail] = useState(vendor?.email ?? "");
  const [npwp, setNpwp] = useState(vendor?.npwp ?? "");
  const [alamat, setAlamat] = useState(vendor?.alamat ?? "");
  const [namaBank, setNamaBank] = useState(vendor?.namaBank || "BCA");
  const [noRekening, setNoRekening] = useState(vendor?.noRekening ?? "");
  const [atasNamaRekening, setAtasNamaRekening] = useState(
    vendor?.atasNamaRekening ?? ""
  );
  const [catatan, setCatatan] = useState(vendor?.catatan ?? "");
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaVendor.trim()) {
      setError("Nama Vendor wajib diisi.");
      return;
    }
    setError(null);
    const payload = {
      namaVendor: namaVendor.trim(),
      kategori,
      noTelepon: noTelepon.trim(),
      email: email.trim(),
      npwp: npwp.trim(),
      alamat: alamat.trim(),
      namaBank,
      noRekening: noRekening.trim(),
      atasNamaRekening: atasNamaRekening.trim() || namaVendor.trim(),
      catatan: catatan.trim(),
    };

    if (isEdit && vendor) {
      updateVendor(vendor.id, payload);
      router.push(`/material/vendors?updated=${encodeURIComponent(vendor.id)}`);
    } else {
      const created = addVendor(payload);
      router.push(`/material/vendors?created=${encodeURIComponent(created.id)}`);
    }
  };

  const inputBase =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 transition-colors";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/material/vendors"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke List Vendor"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            {isEdit ? (
              <>
                Edit Vendor —{" "}
                <span className="font-mono text-[#EA580C]">{vendor?.id}</span>
              </>
            ) : (
              "Create Vendor"
            )}
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Lengkapi profil vendor, kontak, NPWP, dan data rekening bank untuk
            pembayaran.
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
          {error}
        </div>
      )}

      {/* Card 1: Profil & Kontak Vendor */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h2 className="text-[15px] font-bold text-slate-900 border-b border-slate-100 pb-3">
          Profil & Kontak Vendor
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Vendor <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={namaVendor}
              onChange={(e) => setNamaVendor(e.target.value)}
              placeholder="Contoh: CV Jaya Teknik Mandiri"
              className={inputBase}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kategori
            </label>
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className={inputBase}
            >
              <option value="Material Bangunan">Material Bangunan</option>
              <option value="AC & Elektronik">AC & Elektronik</option>
              <option value="Listrik & Plumbing">Listrik & Plumbing</option>
              <option value="Kebersihan">Kebersihan</option>
              <option value="Umum">Umum</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              No. Telepon / WhatsApp
            </label>
            <input
              type="tel"
              value={noTelepon}
              onChange={(e) => setNoTelepon(e.target.value)}
              placeholder="0812 - 3456 - 7890"
              className={inputBase}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="vendor@email.com"
              className={inputBase}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              NPWP
            </label>
            <input
              type="text"
              value={npwp}
              onChange={(e) => setNpwp(e.target.value)}
              placeholder="00.000.000.0-000.000"
              className={inputBase}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Alamat
            </label>
            <input
              type="text"
              value={alamat}
              onChange={(e) => setAlamat(e.target.value)}
              placeholder="Alamat lengkap vendor / toko"
              className={inputBase}
            />
          </div>
        </div>
      </div>

      {/* Card 2: Informasi Rekening Bank */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
        <h2 className="text-[15px] font-bold text-slate-900 border-b border-slate-100 pb-3">
          Informasi Rekening Bank
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Bank
            </label>
            <select
              value={namaBank}
              onChange={(e) => setNamaBank(e.target.value)}
              className={inputBase}
            >
              <option value="BCA">BCA</option>
              <option value="Mandiri">Mandiri</option>
              <option value="BNI">BNI</option>
              <option value="BRI">BRI</option>
              <option value="BSI">BSI</option>
              <option value="CIMB Niaga">CIMB Niaga</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              No. Rekening
            </label>
            <input
              type="text"
              value={noRekening}
              onChange={(e) => setNoRekening(e.target.value)}
              placeholder="Masukkan nomor rekening"
              className={`${inputBase} font-mono`}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Atas Nama Rekening
            </label>
            <input
              type="text"
              value={atasNamaRekening}
              onChange={(e) => setAtasNamaRekening(e.target.value)}
              placeholder="Nama pemilik rekening"
              className={inputBase}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Catatan
          </label>
          <textarea
            rows={2}
            value={catatan}
            onChange={(e) => setCatatan(e.target.value)}
            placeholder="Catatan tambahan terkait vendor..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 resize-none"
          />
        </div>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link
            href="/material/vendors"
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {isEdit ? "Simpan Data Vendor" : "Simpan Vendor"}
          </button>
        </div>
      </div>
    </form>
  );
}
