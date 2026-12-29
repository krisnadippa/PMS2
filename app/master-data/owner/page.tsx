"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Edit3,
  Eye,
  FileCheck2,
  FileSpreadsheet,
  Plus,
  Search,
  UserCheck,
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
  normalizeBankName,
} from "@/lib/types";

const STATUS_BADGE: Record<OwnerAdmissionStatus, string> = {
  Draft: "border-slate-200 bg-slate-100 text-slate-700",
  "Menunggu PKS": "border-amber-200 bg-amber-50 text-amber-700",
  Aktif: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Selesai: "border-blue-200 bg-blue-50 text-blue-700",
};

export default function MasterOwnerPage() {
  const { units, updateUnit } = useMasterData();
  const { admissions, addOwnerAdmission } = useOwnerShowUnits();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | OwnerAdmissionStatus>(
    "Semua"
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<OwnerAdmission | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  const q = search.trim().toLowerCase();
  const filtered = admissions.filter((o) => {
    if (statusFilter !== "Semua" && o.status !== statusFilter) return false;
    if (!q) return true;
    return (
      o.namaPemilik.toLowerCase().includes(q) ||
      o.noKtp.toLowerCase().includes(q) ||
      o.noWhatsapp.toLowerCase().includes(q) ||
      o.kodeProperty.toLowerCase().includes(q) ||
      o.noUnit.toLowerCase().includes(q) ||
      o.noRekening.toLowerCase().includes(q)
    );
  });

  const activeCount = admissions.filter((a) => a.status === "Aktif").length;
  const pksSignedCount = admissions.filter((a) => Boolean(a.pksSignedFile)).length;

  const handleCopy = (id: string, value: string) => {
    if (!value) return;
    navigator.clipboard?.writeText(value);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Master Data Owner</h1>
          <p className="text-xs text-slate-500">
            Direktori induk pemilik unit yang tersinkronisasi otomatis dengan data Owner Admission &amp; rekening DSP.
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
            Tambah Owner Baru
          </Link>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Owner</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{admissions.length}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Terdaftar di sistem</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">PKS Aktif</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <FileCheck2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{activeCount}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Unit aktif dikelola</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">PKS Signed</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <FileCheck2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {pksSignedCount} / {admissions.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">Dokumen PKS terunggah</div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {(["Semua", "Draft", "Menunggu PKS", "Aktif", "Selesai"] as const).map(
            (tab) => {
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
            }
          )}
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama owner, NIK, unit, rekening..."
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
                <th className="px-3 py-3">Owner ID</th>
                <th className="px-3 py-3">Nama Owner &amp; NIK</th>
                <th className="px-3 py-3">Alamat</th>
                <th className="px-3 py-3">No HP &amp; Email</th>
                <th className="px-3 py-3">No. Darurat</th>
                <th className="px-3 py-3">Unit Dimiliki</th>
                <th className="px-3 py-3">Rekening Bank</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="px-4 py-12 text-center text-sm text-slate-500">
                    Tidak ada data owner yang sesuai.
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
                      {(!item.noKtp || !item.noRekening) && (
                        <Link
                          href={`/owner-admission/edit?id=${item.id}`}
                          className="mt-1 inline-flex rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700 hover:bg-amber-100"
                        >
                          Belum lengkap — Lengkapi
                        </Link>
                      )}
                      <div className="mt-0.5 text-[11px] text-slate-500">
                        NIK: {item.noKtp || "-"}
                      </div>
                    </td>
                    <td className="max-w-[180px] px-3 py-3.5 text-slate-600">
                      <div className="line-clamp-2">{item.alamat || "-"}</div>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="text-slate-800">{item.noWhatsapp || "-"}</div>
                      <div className="text-[11px] text-slate-500">{item.email || "-"}</div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.noDarurat || "-"}
                    </td>
                    <td className="px-3 py-3.5">
                      <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                        {item.kodeProperty}
                      </span>
                      <div className="mt-1 font-medium text-slate-800">{item.noUnit}</div>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-medium text-slate-800">
                        {item.namaBank || "-"} • {item.atasNamaRekening || item.namaPemilik}
                      </div>
                      {item.noRekening ? (
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.noRekening)}
                          className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-[#EA580C]"
                        >
                          <span>{item.noRekening}</span>
                          {copiedId === item.id ? (
                            <Check className="h-3 w-3 text-emerald-600" />
                          ) : (
                            <Copy className="h-3 w-3 text-slate-400" />
                          )}
                        </button>
                      ) : (
                        <span className="text-[11px] text-slate-400">Belum diisi</span>
                      )}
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
                <h2 className="text-base font-bold text-slate-900">{selected.namaPemilik}</h2>
                <p className="text-xs text-slate-500">
                  {getPropertyLabel(selected.kodeProperty)} • {selected.noUnit}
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
                <div className="text-slate-500">No. KTP / Identitas</div>
                <div className="mt-0.5 font-semibold text-slate-900">{selected.noKtp || "-"}</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">No HP / WhatsApp</div>
                <div className="mt-0.5 font-semibold text-slate-900">{selected.noWhatsapp || "-"}</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">No. Darurat</div>
                <div className="mt-0.5 font-semibold text-slate-900">{selected.noDarurat || "-"}</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Owner ID / Unit ID</div>
                <div className="mt-0.5 font-mono font-semibold text-slate-900">
                  {selected.unitId || selected.id}
                </div>
              </div>
              <div className="col-span-2 rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Alamat Domisili</div>
                <div className="mt-0.5 font-semibold text-slate-900">{selected.alamat || "-"}</div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Periode PKS</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {formatIndonesianDate(selected.tanggalMulaiPks)} –{" "}
                  {formatIndonesianDate(selected.tanggalSelesaiPks)}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Rekening DSP</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.namaBank} {selected.noRekening || "-"}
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
        title="Import Excel — Data Owner"
        templateFilename="Template_Master_Owner.xlsx"
        fields={OWNER_IMPORT_FIELDS}
        onImport={(rows) => {
          let count = 0;
          rows.forEach((r) => {
            const namaPemilik = (r.namaPemilik || "").trim();
            if (!namaPemilik) return;

            const rawUnitId = (r.unitId || "").trim();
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

            const created = addOwnerAdmission({
              unitId: rawUnitId || matchedUnit?.unitId || undefined,
              namaPemilik,
              email: (r.email || "").trim(),
              noWhatsapp: (r.noWhatsapp || "").trim(),
              noDarurat: (r.noDarurat || "").trim() || undefined,
              noKtp: (r.noKtp || "").trim(),
              alamat: (r.alamat || "").trim(),
              kodeProperty: rawKodeProp || matchedUnit?.kodeProperty || "FHL-01",
              noUnit: rawNoUnit || matchedUnit?.unitNo || rawUnitId || "-",
              tanggalSurvey: (r.tanggalMulaiPks || "").trim(),
              picSurvey: (r.picSurvey || "MAP").trim(),
              tanggalMulaiPks: (r.tanggalMulaiPks || "").trim(),
              tanggalSelesaiPks: (r.tanggalSelesaiPks || "").trim(),
              masaKerjaSama: (r.masaKerjaSama || "12").trim(),
              dealOwner: (r.dealOwner || "0").replace(/[^\d]/g, "") || "0",
              namaBank: normalizeBankName(r.namaBank),
              noRekening: (r.noRekening || "").trim(),
              atasNamaRekening: (r.atasNamaRekening || namaPemilik).trim(),
              catatanStandardisasi: (r.catatanStandardisasi || "").trim(),
              tipeUnit: matchedUnit?.type,
              lantai: matchedUnit?.floor,
              ktpOwnerPhoto: null,
              pksSignedFile: null,
              unitPhotos: [null, null, null],
              status: parsedStatus,
            });

            if (matchedUnit) {
              updateUnit(matchedUnit.id, {
                ownerName: namaPemilik,
                ownerAdmissionId: created.id,
              });
            }
            count++;
          });
          return count;
        }}
      />
    </div>
  );
}

const OWNER_IMPORT_FIELDS: ImportFieldDef[] = [
  {
    key: "unitId",
    label: "Owner ID (= Unit ID)",
    synonyms: ["owner id", "id owner", "unit id", "id unit", "owner_id", "unit_id", "id"],
    example: "UNT-001",
  },
  {
    key: "status",
    label: "Status",
    synonyms: ["status", "status pks", "status owner"],
    example: "Aktif",
  },
  {
    key: "namaPemilik",
    label: "Nama Owner",
    required: true,
    synonyms: ["nama owner", "nama", "owner", "nama pemilik", "pemilik"],
    example: "Hendra Kusuma",
  },
  {
    key: "noKtp",
    label: "NIK / No. Identitas",
    synonyms: ["nik / no. identitas", "nik", "no. identitas", "no identitas", "ktp", "no ktp"],
    example: "3171012345670001",
  },
  {
    key: "alamat",
    label: "Alamat",
    synonyms: ["alamat", "address", "domisili"],
    example: "Jakarta Selatan",
  },
  {
    key: "noWhatsapp",
    label: "No HP",
    synonyms: ["no hp", "no. hp", "hp", "wa", "whatsapp", "no wa", "no whatsapp", "telp"],
    example: "081299887766",
  },
  {
    key: "email",
    label: "Email",
    synonyms: ["email", "e-mail", "surel"],
    example: "hendra@email.com",
  },
  {
    key: "namaBank",
    label: "Nama Bank",
    synonyms: ["nama bank", "bank"],
    example: "BCA",
  },
  {
    key: "noRekening",
    label: "No. Rekening",
    synonyms: ["no. rekening", "no rekening", "rekening", "no rek", "norek"],
    example: "1234567890",
  },
  {
    key: "atasNamaRekening",
    label: "Atas Nama",
    synonyms: ["atas nama", "nama rekening", "pemilik rekening"],
    example: "Hendra Kusuma",
  },
  {
    key: "noDarurat",
    label: "No. Darurat",
    synonyms: ["no. darurat", "no darurat", "darurat", "emergency", "kontak darurat"],
    example: "081233445566",
  },
  {
    key: "kodeProperty",
    label: "Kode Property (Opsional)",
    synonyms: ["kode property", "property", "properti", "kode properti"],
    example: "FHL-01",
  },
  {
    key: "noUnit",
    label: "Nomor Unit (Opsional)",
    synonyms: ["no unit", "unit", "nomor unit", "unit no"],
    example: "FHL01 - 205",
  },
  {
    key: "dealOwner",
    label: "Deal Owner / Bulan (Opsional)",
    synonyms: ["deal owner", "deal", "harga owner", "nett owner", "sewa owner"],
    example: "4000000",
  },
];
