"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { ExcelImportModal, ImportFieldDef } from "@/components/excel-import-modal";
import { useAdmissions } from "@/lib/admission-store";
import {
  AdmissionStatus,
  TenantAdmission,
  formatIndonesianDate,
  getPropertyLabel,
} from "@/lib/types";

const STATUS_BADGE: Record<AdmissionStatus, string> = {
  Draft: "border-slate-200 bg-slate-100 text-slate-700",
  "Menunggu TTD": "border-amber-200 bg-amber-50 text-amber-700",
  Aktif: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Selesai: "border-blue-200 bg-blue-50 text-blue-700",
};

export default function MasterTenantPage() {
  const { admissions, addAdmission } = useAdmissions();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | AdmissionStatus>("Semua");
  const [selected, setSelected] = useState<TenantAdmission | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const q = search.trim().toLowerCase();
  const filtered = admissions.filter((t) => {
    if (statusFilter !== "Semua" && t.status !== statusFilter) return false;
    if (!q) return true;
    return (
      t.nama.toLowerCase().includes(q) ||
      t.noId.toLowerCase().includes(q) ||
      t.noWhatsapp.toLowerCase().includes(q) ||
      t.kodeProperty.toLowerCase().includes(q) ||
      t.nomorProperty.toLowerCase().includes(q) ||
      t.contractNumber.toLowerCase().includes(q)
    );
  });

  const activeCount = admissions.filter((t) => t.status === "Aktif").length;
  const signedCount = admissions.filter((t) => Boolean(t.signedContractFile)).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Master Data Tenant</h1>
          <p className="text-xs text-slate-500">
            Direktori induk penghuni/penyewa yang tersinkronisasi otomatis dengan Tenant Admission, kontrak sewa, dan unit hunian.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Import Excel
          </button>
          <Link
            href="/admission/create"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#EA580C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C]"
          >
            <Plus className="h-4 w-4" />
            Tambah Tenant Baru
          </Link>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Tenant</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{admissions.length}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Terdaftar di sistem</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Tenant Aktif</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{activeCount}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Sedang menempati unit</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Kontrak Bertanda Tangan</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <FileCheck2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {signedCount} / {admissions.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">Dokumen kontrak terunggah</div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            ["Semua", "Draft", "Menunggu TTD", "Aktif", "Selesai"] as const
          ).map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#FFF7ED] text-[#C2410C] ring-1 ring-[#EA580C]/30"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama tenant, KTP, unit, kontrak..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#EA580C]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Nama Tenant &amp; Identitas</th>
                <th className="px-4 py-3">Kontak</th>
                <th className="px-4 py-3">Unit Dihuni</th>
                <th className="px-4 py-3">Masa Kontrak</th>
                <th className="px-4 py-3">Harga Sewa / Bln</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                    Tidak ada data tenant yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-slate-900">{item.nama}</div>
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        {item.idType}: {item.noId || "-"}
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="text-slate-800">{item.noWhatsapp}</div>
                      <div className="text-[11px] text-slate-500">{item.email || "-"}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {item.kodeProperty}
                      </span>
                      <div className="mt-1 font-medium text-slate-800">
                        {item.nomorProperty}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 text-slate-700">
                      <div>{formatIndonesianDate(item.tanggalMulaiKontrak)}</div>
                      <div className="text-[11px] text-slate-400">
                        s.d. {formatIndonesianDate(item.tanggalSelesaiKontrak)} ({item.masaSewa}{" "}
                        bln)
                      </div>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">
                      Rp {Number(String(item.hargaSewa || "0").replace(/\D/g, "")).toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE[item.status]
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelected(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#EA580C] hover:text-[#EA580C]"
                        >
                          <Eye className="h-3 w-3" />
                          Detail
                        </button>
                        <Link
                          href={`/admission/edit?id=${item.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#EA580C] hover:text-[#EA580C]"
                        >
                          <Edit3 className="h-3 w-3" />
                          Edit
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-slate-900">{selected.nama}</h2>
                <p className="text-xs text-slate-500">
                  {getPropertyLabel(selected.kodeProperty)} • {selected.nomorProperty}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">{selected.idType}</div>
                <div className="mt-0.5 font-semibold text-slate-900">{selected.noId || "-"}</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">WhatsApp</div>
                <div className="mt-0.5 font-semibold text-slate-900">{selected.noWhatsapp}</div>
              </div>
              <div className="col-span-2 rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Alamat</div>
                <div className="mt-0.5 font-semibold text-slate-900">{selected.alamat || "-"}</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">No. Kontrak</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.contractNumber || "-"}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Deposit Sewa</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  Rp {Number(String(selected.depositSewa || "0").replace(/\D/g, "")).toLocaleString("id-ID")}
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Tutup
              </button>
              <Link
                href={`/admission/edit?id=${selected.id}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#EA580C] px-4 text-xs font-semibold text-white hover:bg-[#C2410C]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Kelola di Tenant Admission
              </Link>
            </div>
          </div>
        </div>
      )}

      <ExcelImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Excel — Data Tenant"
        templateFilename="Template_Master_Tenant.xlsx"
        fields={TENANT_IMPORT_FIELDS}
        onImport={(rows) => {
          let count = 0;
          rows.forEach((r, idx) => {
            const nama = (r.nama || "").trim();
            if (!nama) return;
            addAdmission({
              nama,
              email: (r.email || "").trim(),
              noWhatsapp: (r.noWhatsapp || "").trim(),
              idType: "KTP",
              noId: (r.noId || "").trim(),
              alamat: (r.alamat || "").trim(),
              tanggalShowUnit: (r.tanggalCheckIn || "").trim(),
              tanggalCheckIn: (r.tanggalCheckIn || "").trim(),
              referral: "Import Excel",
              namaReferral: "",
              kodePic: (r.kodePic || "MAP").trim(),
              kodeProperty: (r.kodeProperty || "FHL-01").trim().toUpperCase(),
              nomorProperty: (r.nomorProperty || "-").trim(),
              tanggalMulaiKontrak: (r.tanggalMulaiKontrak || r.tanggalCheckIn || "").trim(),
              tanggalSelesaiKontrak: (r.tanggalSelesaiKontrak || "").trim(),
              masaSewa: (r.masaSewa || "1").replace(/[^\d]/g, "") || "1",
              periodePembayaran: (r.periodePembayaran || "1").replace(/[^\d]/g, "") || "1",
              hargaSewa: (r.hargaSewa || "0").replace(/[^\d]/g, "") || "0",
              depositSewa: (r.depositSewa || "0").replace(/[^\d]/g, "") || "0",
              tanggalDeposit: (r.tanggalCheckIn || "").trim(),
              lunasDiAwal: true,
              depositTermin2: "0",
              tanggalDepositTermin2: "",
              contractNumber: `FHL/IMP/${String(admissions.length + idx + 1).padStart(3, "0")}`,
              ktpPhoto: null,
              unitPhotos: [null, null, null],
              signedContractFile: null,
            });
            count++;
          });
          return count;
        }}
      />
    </div>
  );
}

const TENANT_IMPORT_FIELDS: ImportFieldDef[] = [
  {
    key: "nama",
    label: "Nama Tenant",
    required: true,
    synonyms: ["nama", "nama tenant", "tenant", "penyewa", "nama penyewa"],
    example: "Clarissa Wijaya",
  },
  {
    key: "noWhatsapp",
    label: "No. WhatsApp",
    synonyms: ["wa", "whatsapp", "no wa", "no whatsapp", "hp", "telp", "no hp"],
    example: "081188210094",
  },
  {
    key: "email",
    label: "Email",
    synonyms: ["email", "e-mail", "surel"],
    example: "clarissa@email.com",
  },
  {
    key: "noId",
    label: "No. KTP / Passport",
    synonyms: ["ktp", "nik", "no ktp", "no id", "passport", "identitas"],
    example: "3171045508950002",
  },
  {
    key: "kodeProperty",
    label: "Kode Property",
    synonyms: ["kode property", "property", "properti", "kode properti"],
    example: "FHL-01",
  },
  {
    key: "nomorProperty",
    label: "Nomor Unit",
    synonyms: ["no unit", "unit", "nomor unit", "nomor property", "unit no"],
    example: "FHL01 - 101",
  },
  {
    key: "hargaSewa",
    label: "Harga Sewa / Bulan (Rp)",
    synonyms: ["harga sewa", "sewa", "harga", "tarif sewa"],
    example: "4800000",
  },
  {
    key: "depositSewa",
    label: "Deposit Sewa (Rp)",
    synonyms: ["deposit", "uang jaminan", "deposit sewa"],
    example: "4800000",
  },
  {
    key: "masaSewa",
    label: "Masa Sewa (Bulan)",
    synonyms: ["masa sewa", "durasi", "lama sewa", "bulan"],
    example: "3",
  },
  {
    key: "tanggalCheckIn",
    label: "Tanggal Check-in (YYYY-MM-DD)",
    synonyms: ["check in", "checkin", "tgl masuk", "tanggal check in", "mulai kontrak"],
    example: "2026-12-28",
  },
  {
    key: "alamat",
    label: "Alamat",
    synonyms: ["alamat", "address"],
    example: "Jl. Imam Bonjol No. 45",
  },
];
