"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Edit3,
  Eye,
  FileCheck2,
  FileSignature,
  FileSpreadsheet,
  Plus,
  Search,
  Wallet,
  X,
} from "lucide-react";
import { ExcelImportModal, ImportFieldDef } from "@/components/excel-import-modal";
import { useAdmissions } from "@/lib/admission-store";
import { useMasterData } from "@/lib/master-data-store";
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

const parseNum = (v?: string) => Number(String(v || "").replace(/[^\d]/g, "")) || 0;

export default function MasterKontrakTenantPage() {
  const { admissions, addAdmission, updateAdmission } = useAdmissions();
  const { units, updateUnitStatus } = useMasterData();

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
      t.contractNumber.toLowerCase().includes(q) ||
      t.kodeProperty.toLowerCase().includes(q) ||
      t.nomorProperty.toLowerCase().includes(q)
    );
  });

  const activeList = admissions.filter((t) => t.status === "Aktif");
  const waitingCount = admissions.filter((t) => t.status === "Menunggu TTD").length;
  const totalMonthlyRent = activeList.reduce((acc, t) => acc + parseNum(t.hargaSewa), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Master Data Kontrak Tenant</h1>
          <p className="text-xs text-slate-500">
            Rekap seluruh kontrak sewa tenant (sinkron otomatis dengan Tenant Admission, Invoice, &amp; JTPS).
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
            Buat Kontrak Tenant
          </Link>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Kontrak</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
              <FileSignature className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{admissions.length}</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Kontrak Aktif</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{activeList.length}</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Menunggu TTD</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <FileCheck2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-700">{waitingCount}</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Sewa Aktif / Bln</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            Rp {totalMonthlyRent.toLocaleString("id-ID")}
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-1">
          {(["Semua", "Aktif", "Menunggu TTD", "Draft", "Selesai"] as const).map((tab) => {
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
            placeholder="Cari no. kontrak, tenant, unit..."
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
                <th className="px-3 py-3">No</th>
                <th className="px-3 py-3">No. Kontrak</th>
                <th className="px-3 py-3">Tenant</th>
                <th className="px-3 py-3">Property &amp; Unit</th>
                <th className="px-3 py-3">Periode Kontrak</th>
                <th className="px-3 py-3">Harga Sewa / Bln</th>
                <th className="px-3 py-3">Deposit</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-sm text-slate-500">
                    Tidak ada data kontrak tenant yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-3.5 font-medium text-slate-500">{idx + 1}</td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-mono text-[11px] font-semibold text-slate-800">
                      {item.contractNumber || item.id}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-semibold text-slate-900">{item.nama}</div>
                      <div className="text-[11px] text-slate-500">{item.noWhatsapp || "-"}</div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {item.kodeProperty}
                      </span>
                      <div className="mt-1 font-medium text-slate-800">
                        {item.nomorProperty}
                      </div>
                    </td>
                    <td className="px-3 py-3.5 text-slate-700">
                      <div>
                        {item.tanggalMulaiKontrak
                          ? formatIndonesianDate(item.tanggalMulaiKontrak)
                          : "-"}{" "}
                        –{" "}
                        {item.tanggalSelesaiKontrak
                          ? formatIndonesianDate(item.tanggalSelesaiKontrak)
                          : "-"}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.masaSewa || "-"} Bulan • Bayar per {item.periodePembayaran || "1"} Bln
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-semibold text-slate-900">
                      Rp {parseNum(item.hargaSewa).toLocaleString("id-ID")}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-medium text-slate-700">
                      Rp {parseNum(item.depositSewa).toLocaleString("id-ID")}
                    </td>
                    <td className="px-3 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          STATUS_BADGE[item.status]
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-3 py-3.5 text-right">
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
                          Kelola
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
                <h2 className="text-base font-bold text-slate-900">
                  {selected.contractNumber || selected.id}
                </h2>
                <p className="text-xs text-slate-500">
                  {selected.nama} • {getPropertyLabel(selected.kodeProperty)} •{" "}
                  {selected.nomorProperty}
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
                <div className="text-slate-500">Mulai Kontrak</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.tanggalMulaiKontrak
                    ? formatIndonesianDate(selected.tanggalMulaiKontrak)
                    : "-"}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Selesai Kontrak</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.tanggalSelesaiKontrak
                    ? formatIndonesianDate(selected.tanggalSelesaiKontrak)
                    : "-"}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Harga Sewa / Bulan</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  Rp {parseNum(selected.hargaSewa).toLocaleString("id-ID")}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Deposit Sewa</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  Rp {parseNum(selected.depositSewa).toLocaleString("id-ID")}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Masa Sewa &amp; Periode Bayar</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.masaSewa || "-"} Bulan (Per {selected.periodePembayaran || "1"} Bln)
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Status Kontrak</div>
                <div className="mt-0.5 font-semibold text-slate-900">{selected.status}</div>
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
        title="Import Excel — Kontrak Tenant"
        templateFilename="Template_Master_Kontrak_Tenant.xlsx"
        fields={KONTRAK_TENANT_IMPORT_FIELDS}
        onImport={(rows) => {
          let count = 0;
          rows.forEach((r, idx) => {
            const nama = (r.nama || "").trim();
            const contractNumber = (r.contractNumber || "").trim();
            if (!nama && !contractNumber) return;

            const rawUnit = (r.nomorProperty || "").trim();
            const rawKodeProp = (r.kodeProperty || "").trim().toUpperCase();
            const matchedUnit = units.find(
              (u) =>
                rawUnit &&
                (u.unitId?.toLowerCase() === rawUnit.toLowerCase() ||
                  u.id.toLowerCase() === rawUnit.toLowerCase() ||
                  u.unitNo.toLowerCase() === rawUnit.toLowerCase())
            );

            const rawStatus = (r.status || "").trim().toLowerCase();
            const parsedStatus: AdmissionStatus =
              rawStatus.includes("aktif") || rawStatus.includes("active") || rawStatus.includes("huni")
                ? "Aktif"
                : rawStatus.includes("selesai") || rawStatus.includes("keluar") || rawStatus.includes("non")
                  ? "Selesai"
                  : rawStatus.includes("draft")
                    ? "Draft"
                    : "Menunggu TTD";

            const existingTenant = admissions.find(
              (t) =>
                (nama && t.nama.toLowerCase() === nama.toLowerCase()) ||
                (contractNumber &&
                  t.contractNumber.toLowerCase() === contractNumber.toLowerCase())
            );

            const kodeProperty =
              rawKodeProp || matchedUnit?.kodeProperty || existingTenant?.kodeProperty || "FHL-01";
            const nomorProperty =
              matchedUnit?.unitNo || rawUnit || existingTenant?.nomorProperty || "-";

            if (existingTenant) {
              updateAdmission(existingTenant.id, {
                contractNumber: contractNumber || existingTenant.contractNumber,
                kodeProperty,
                nomorProperty,
                tanggalMulaiKontrak:
                  (r.tanggalMulaiKontrak || "").trim() || existingTenant.tanggalMulaiKontrak,
                tanggalSelesaiKontrak:
                  (r.tanggalSelesaiKontrak || "").trim() || existingTenant.tanggalSelesaiKontrak,
                masaSewa:
                  (r.masaSewa || "").replace(/[^\d]/g, "") || existingTenant.masaSewa,
                periodePembayaran:
                  (r.periodePembayaran || "").replace(/[^\d]/g, "") ||
                  existingTenant.periodePembayaran,
                hargaSewa:
                  (r.hargaSewa || "").replace(/[^\d]/g, "") || existingTenant.hargaSewa,
                depositSewa:
                  (r.depositSewa || "").replace(/[^\d]/g, "") || existingTenant.depositSewa,
                status: r.status ? parsedStatus : existingTenant.status,
              });
            } else {
              addAdmission({
                nama: nama || `Tenant ${contractNumber}`,
                email: "",
                noWhatsapp: (r.noWhatsapp || "").trim(),
                idType: "KTP",
                noId: "",
                alamat: "",
                tanggalShowUnit: (r.tanggalMulaiKontrak || "").trim(),
                tanggalCheckIn: (r.tanggalMulaiKontrak || "").trim(),
                referral: "Import Kontrak",
                namaReferral: "",
                kodePic: "MAP",
                kodeProperty,
                nomorProperty,
                tanggalMulaiKontrak: (r.tanggalMulaiKontrak || "").trim(),
                tanggalSelesaiKontrak: (r.tanggalSelesaiKontrak || "").trim(),
                masaSewa: (r.masaSewa || "1").replace(/[^\d]/g, "") || "1",
                periodePembayaran:
                  (r.periodePembayaran || "1").replace(/[^\d]/g, "") || "1",
                hargaSewa:
                  (r.hargaSewa || "").replace(/[^\d]/g, "") ||
                  String(matchedUnit?.hargaSewaStandar || 0),
                depositSewa: (r.depositSewa || "0").replace(/[^\d]/g, "") || "0",
                tanggalDeposit: (r.tanggalMulaiKontrak || "").trim(),
                lunasDiAwal: true,
                depositTermin2: "0",
                tanggalDepositTermin2: "",
                contractNumber:
                  contractNumber ||
                  `FHL/KT/${String(admissions.length + idx + 1).padStart(3, "0")}`,
                ktpPhoto: null,
                unitPhotos: [null, null, null],
                signedContractFile: null,
                status: parsedStatus,
              });
            }

            if (matchedUnit && parsedStatus === "Aktif") {
              updateUnitStatus(matchedUnit.id, "Terisi");
            }
            count++;
          });
          return count;
        }}
      />
    </div>
  );
}

const KONTRAK_TENANT_IMPORT_FIELDS: ImportFieldDef[] = [
  {
    key: "contractNumber",
    label: "No. Kontrak",
    synonyms: ["no kontrak", "no. kontrak", "nomor kontrak", "kontrak", "contract number"],
    example: "001/FHL/XII/2026",
  },
  {
    key: "nama",
    label: "Nama Tenant",
    required: true,
    synonyms: ["nama tenant", "nama", "tenant", "penyewa", "nama penyewa"],
    example: "Clarissa Wijaya",
  },
  {
    key: "nomorProperty",
    label: "Unit (No. Unit / Unit ID)",
    synonyms: ["unit", "no unit", "nomor unit", "unit id", "id unit", "nomor property"],
    example: "FHL01 - 101",
  },
  {
    key: "tanggalMulaiKontrak",
    label: "Tanggal Mulai Kontrak",
    synonyms: ["tanggal mulai", "mulai kontrak", "tgl mulai", "start date", "check in"],
    example: "2026-12-01",
  },
  {
    key: "tanggalSelesaiKontrak",
    label: "Tanggal Selesai Kontrak",
    synonyms: ["tanggal selesai", "selesai kontrak", "tgl selesai", "end date", "berakhir"],
    example: "2027-03-01",
  },
  {
    key: "masaSewa",
    label: "Masa Sewa (Bulan)",
    synonyms: ["masa sewa", "durasi", "lama sewa", "bulan"],
    example: "3",
  },
  {
    key: "periodePembayaran",
    label: "Periode Bayar (Bulan)",
    synonyms: ["periode bayar", "periode pembayaran", "termin", "per bulan"],
    example: "1",
  },
  {
    key: "hargaSewa",
    label: "Harga Sewa / Bulan (Rp)",
    synonyms: ["harga sewa", "harga", "sewa", "tarif sewa"],
    example: "4800000",
  },
  {
    key: "depositSewa",
    label: "Deposit Sewa (Rp)",
    synonyms: ["deposit", "deposit sewa", "uang jaminan"],
    example: "4800000",
  },
  {
    key: "status",
    label: "Status Kontrak",
    synonyms: ["status", "status kontrak"],
    example: "Aktif",
  },
  {
    key: "kodeProperty",
    label: "Kode Property (Opsional)",
    synonyms: ["kode property", "property", "properti"],
    example: "FHL-01",
  },
  {
    key: "noWhatsapp",
    label: "No. HP / WA (Opsional)",
    synonyms: ["no hp", "hp", "wa", "whatsapp"],
    example: "081188210094",
  },
];
