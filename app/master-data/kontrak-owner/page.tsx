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
import { useMasterData } from "@/lib/master-data-store";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import {
  OwnerAdmission,
  OwnerAdmissionStatus,
  formatIndonesianDate,
  getPropertyLabel,
} from "@/lib/types";

const STATUS_BADGE: Record<OwnerAdmissionStatus, string> = {
  Draft: "border-slate-200 bg-slate-100 text-slate-700",
  "Menunggu PKS": "border-amber-200 bg-amber-50 text-amber-700",
  Aktif: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Selesai: "border-blue-200 bg-blue-50 text-blue-700",
};

const parseNum = (v?: string) => Number(String(v || "").replace(/[^\d]/g, "")) || 0;

export default function MasterKontrakOwnerPage() {
  const { units, updateUnit } = useMasterData();
  const { admissions, addOwnerAdmission, updateOwnerAdmission } = useOwnerShowUnits();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | OwnerAdmissionStatus>("Semua");
  const [selected, setSelected] = useState<OwnerAdmission | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const q = search.trim().toLowerCase();
  const filtered = admissions.filter((o) => {
    if (statusFilter !== "Semua" && o.status !== statusFilter) return false;
    if (!q) return true;
    return (
      o.namaPemilik.toLowerCase().includes(q) ||
      o.id.toLowerCase().includes(q) ||
      (o.unitId || "").toLowerCase().includes(q) ||
      o.kodeProperty.toLowerCase().includes(q) ||
      o.noUnit.toLowerCase().includes(q)
    );
  });

  const activeList = admissions.filter((o) => o.status === "Aktif");
  const waitingCount = admissions.filter((o) => o.status === "Menunggu PKS").length;
  const totalDealOwner = activeList.reduce((acc, o) => acc + parseNum(o.dealOwner), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Master Data Kontrak Owner (PKS)</h1>
          <p className="text-xs text-slate-500">
            Rekap perjanjian kerja sama pemilik unit (sinkron otomatis dengan Owner Admission, Unit, &amp; DSP).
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
            href="/owner-admission/create"
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#EA580C] px-4 text-sm font-semibold text-white transition-colors hover:bg-[#C2410C]"
          >
            <Plus className="h-4 w-4" />
            Buat Kontrak Owner
          </Link>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Kontrak PKS</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
              <FileSignature className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{admissions.length}</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">PKS Aktif</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{activeList.length}</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Menunggu PKS</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <FileCheck2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-700">{waitingCount}</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Deal Owner Aktif / Bln</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <Wallet className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-xl font-bold text-slate-900">
            Rp {totalDealOwner.toLocaleString("id-ID")}
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-1">
          {(["Semua", "Aktif", "Menunggu PKS", "Draft", "Selesai"] as const).map((tab) => {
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
            placeholder="Cari ID, nama owner, unit..."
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
                <th className="px-3 py-3">Owner ID / Kontrak</th>
                <th className="px-3 py-3">Nama Owner</th>
                <th className="px-3 py-3">Property &amp; Unit</th>
                <th className="px-3 py-3">Periode PKS</th>
                <th className="px-3 py-3">Deal Owner / Bln</th>
                <th className="px-3 py-3">Rekening DSP</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-12 text-center text-sm text-slate-500">
                    Tidak ada data kontrak owner yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-3.5 font-medium text-slate-500">{idx + 1}</td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-mono text-[11px] font-semibold text-slate-800">
                      {item.unitId || item.id}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-semibold text-slate-900">{item.namaPemilik}</div>
                      <div className="text-[11px] text-slate-500">{item.noWhatsapp || "-"}</div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {item.kodeProperty}
                      </span>
                      <div className="mt-1 font-medium text-slate-800">{item.noUnit}</div>
                    </td>
                    <td className="px-3 py-3.5 text-slate-700">
                      <div>
                        {item.tanggalMulaiPks
                          ? formatIndonesianDate(item.tanggalMulaiPks)
                          : "-"}{" "}
                        –{" "}
                        {item.tanggalSelesaiPks
                          ? formatIndonesianDate(item.tanggalSelesaiPks)
                          : "-"}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        Masa Kerja Sama: {item.masaKerjaSama || "-"} Bulan
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-semibold text-slate-900">
                      Rp {parseNum(item.dealOwner).toLocaleString("id-ID")}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-medium text-slate-800">{item.namaBank || "-"}</div>
                      <div className="font-mono text-[11px] text-slate-600">
                        {item.noRekening || "-"}
                      </div>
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
                          href={`/owner-admission/edit?id=${item.id}`}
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
                <h2 className="text-base font-bold text-slate-900">{selected.namaPemilik}</h2>
                <p className="text-xs text-slate-500">
                  {selected.unitId || selected.id} • {getPropertyLabel(selected.kodeProperty)} •{" "}
                  {selected.noUnit}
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
                <div className="text-slate-500">Mulai PKS</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.tanggalMulaiPks
                    ? formatIndonesianDate(selected.tanggalMulaiPks)
                    : "-"}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Selesai PKS</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.tanggalSelesaiPks
                    ? formatIndonesianDate(selected.tanggalSelesaiPks)
                    : "-"}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Deal Owner / Bulan</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  Rp {parseNum(selected.dealOwner).toLocaleString("id-ID")}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Masa Kerja Sama</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.masaKerjaSama || "-"} Bulan
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Rekening DSP</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.namaBank || "-"} • {selected.noRekening || "-"}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Status PKS</div>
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
                href={`/owner-admission/edit?id=${selected.id}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#EA580C] px-4 text-xs font-semibold text-white hover:bg-[#C2410C]"
              >
                <Edit3 className="h-3.5 w-3.5" />
                Kelola di Owner Admission
              </Link>
            </div>
          </div>
        </div>
      )}

      <ExcelImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Excel — Kontrak Owner (PKS)"
        templateFilename="Template_Master_Kontrak_Owner.xlsx"
        fields={KONTRAK_OWNER_IMPORT_FIELDS}
        onImport={(rows) => {
          let count = 0;
          rows.forEach((r) => {
            const rawUnitId = (r.unitId || "").trim();
            const namaPemilik = (r.namaPemilik || "").trim();
            if (!rawUnitId && !namaPemilik) return;

            const rawNoUnit = (r.noUnit || "").trim();
            const rawKodeProp = (r.kodeProperty || "").trim().toUpperCase();

            const matchedUnit = units.find(
              (u) =>
                (rawUnitId &&
                  (u.unitId?.toLowerCase() === rawUnitId.toLowerCase() ||
                    u.id.toLowerCase() === rawUnitId.toLowerCase())) ||
                (rawNoUnit &&
                  u.unitNo.toLowerCase() === rawNoUnit.toLowerCase() &&
                  (!rawKodeProp || u.kodeProperty === rawKodeProp))
            );

            const rawStatus = (r.status || "").trim().toLowerCase();
            const parsedStatus: OwnerAdmissionStatus =
              rawStatus.includes("aktif") || rawStatus.includes("active")
                ? "Aktif"
                : rawStatus.includes("selesai") || rawStatus.includes("non") || rawStatus.includes("done")
                  ? "Selesai"
                  : rawStatus.includes("draft")
                    ? "Draft"
                    : "Menunggu PKS";

            const existingOwner = admissions.find(
              (o) =>
                (rawUnitId && o.unitId?.toLowerCase() === rawUnitId.toLowerCase()) ||
                (namaPemilik && o.namaPemilik.toLowerCase() === namaPemilik.toLowerCase())
            );

            if (existingOwner) {
              updateOwnerAdmission(existingOwner.id, {
                unitId: rawUnitId || existingOwner.unitId || matchedUnit?.unitId,
                kodeProperty:
                  rawKodeProp || matchedUnit?.kodeProperty || existingOwner.kodeProperty,
                noUnit: rawNoUnit || matchedUnit?.unitNo || existingOwner.noUnit,
                tanggalMulaiPks:
                  (r.tanggalMulaiPks || "").trim() || existingOwner.tanggalMulaiPks,
                tanggalSelesaiPks:
                  (r.tanggalSelesaiPks || "").trim() || existingOwner.tanggalSelesaiPks,
                masaKerjaSama:
                  (r.masaKerjaSama || "").replace(/[^\d]/g, "") ||
                  existingOwner.masaKerjaSama,
                dealOwner:
                  (r.dealOwner || "").replace(/[^\d]/g, "") || existingOwner.dealOwner,
                status: r.status ? parsedStatus : existingOwner.status,
              });
              if (matchedUnit) {
                updateUnit(matchedUnit.id, {
                  ownerName: existingOwner.namaPemilik,
                  ownerAdmissionId: existingOwner.id,
                });
              }
            } else {
              const finalName = namaPemilik || `Owner ${rawUnitId}`;
              const created = addOwnerAdmission({
                unitId: rawUnitId || matchedUnit?.unitId || undefined,
                namaPemilik: finalName,
                email: "",
                noWhatsapp: (r.noWhatsapp || "").trim(),
                noKtp: "",
                alamat: "",
                kodeProperty: rawKodeProp || matchedUnit?.kodeProperty || "FHL-01",
                noUnit: rawNoUnit || matchedUnit?.unitNo || rawUnitId || "-",
                tanggalSurvey: (r.tanggalMulaiPks || "").trim(),
                picSurvey: "MAP",
                tanggalMulaiPks: (r.tanggalMulaiPks || "").trim(),
                tanggalSelesaiPks: (r.tanggalSelesaiPks || "").trim(),
                masaKerjaSama: (r.masaKerjaSama || "12").replace(/[^\d]/g, "") || "12",
                dealOwner: (r.dealOwner || "0").replace(/[^\d]/g, "") || "0",
                namaBank: "",
                noRekening: "",
                atasNamaRekening: finalName,
                catatanStandardisasi: "",
                tipeUnit: matchedUnit?.type,
                lantai: matchedUnit?.floor,
                ktpOwnerPhoto: null,
                pksSignedFile: null,
                unitPhotos: [null, null, null],
                status: parsedStatus,
              });
              if (matchedUnit) {
                updateUnit(matchedUnit.id, {
                  ownerName: finalName,
                  ownerAdmissionId: created.id,
                });
              }
            }
            count++;
          });
          return count;
        }}
      />
    </div>
  );
}

const KONTRAK_OWNER_IMPORT_FIELDS: ImportFieldDef[] = [
  {
    key: "unitId",
    label: "Owner ID (= Unit ID)",
    synonyms: ["owner id", "id owner", "unit id", "id unit", "owner_id", "unit_id", "id"],
    example: "UNT-001",
  },
  {
    key: "namaPemilik",
    label: "Nama Owner",
    required: true,
    synonyms: ["nama owner", "nama", "owner", "nama pemilik", "pemilik"],
    example: "Hendra Kusuma",
  },
  {
    key: "noUnit",
    label: "Nomor Unit",
    synonyms: ["no unit", "unit", "nomor unit", "unit no"],
    example: "FHL01 - 101",
  },
  {
    key: "tanggalMulaiPks",
    label: "Tanggal Mulai PKS",
    synonyms: ["tanggal mulai", "mulai pks", "mulai kontrak", "tgl mulai", "start date"],
    example: "2026-12-01",
  },
  {
    key: "tanggalSelesaiPks",
    label: "Tanggal Selesai PKS",
    synonyms: ["tanggal selesai", "selesai pks", "selesai kontrak", "tgl selesai", "end date"],
    example: "2027-12-01",
  },
  {
    key: "masaKerjaSama",
    label: "Masa Kerja Sama (Bulan)",
    synonyms: ["masa kerja sama", "durasi", "lama kontrak", "lama pks", "bulan"],
    example: "12",
  },
  {
    key: "dealOwner",
    label: "Deal Owner / Bulan (Rp)",
    synonyms: ["deal owner", "deal", "harga owner", "nett owner", "sewa owner"],
    example: "4000000",
  },
  {
    key: "status",
    label: "Status PKS",
    synonyms: ["status", "status pks", "status kontrak"],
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
    example: "081299887766",
  },
];
