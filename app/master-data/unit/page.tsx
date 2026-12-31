"use client";

import { useDialog } from "@/components/confirm-dialog";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  DoorOpen,
  Edit3,
  Eye,
  FileSpreadsheet,
  Plus,
  Search,
  Trash2,
  Wrench,
} from "lucide-react";
import { ExcelImportModal, ImportFieldDef } from "@/components/excel-import-modal";
import { SyncMasterButton } from "@/components/sync-master-button";
import { syncAllMasterStores } from "@/lib/master-sync";
import { useMasterData } from "@/lib/master-data-store";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import { useAdmissions } from "@/lib/admission-store";
import { MasterUnitStatus } from "@/lib/types";

const STATUS_STYLE: Record<MasterUnitStatus, string> = {
  Tersedia: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Terisi: "border-blue-200 bg-blue-50 text-blue-700",
  Maintenance: "border-amber-200 bg-amber-50 text-amber-700",
};

export default function MasterUnitPage() {
  const dialog = useDialog();
  const { properties, units, importUnitsBulk, updateUnitStatus, deleteUnit } =
    useMasterData();
  const { admissions: ownerAdmissions, updateOwnerAdmission } = useOwnerShowUnits();
  const { admissions: tenantAdmissions } = useAdmissions();

  const [propertyFilter, setPropertyFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState<"Semua" | MasterUnitStatus>("Semua");
  const [search, setSearch] = useState("");
  const [importOpen, setImportOpen] = useState(false);

  const q = search.trim().toLowerCase();
  const filtered = units.filter((u) => {
    if (propertyFilter !== "Semua" && u.kodeProperty !== propertyFilter) return false;
    if (statusFilter !== "Semua" && u.status !== statusFilter) return false;
    if (!q) return true;
    return (
      u.unitNo.toLowerCase().includes(q) ||
      u.kodeProperty.toLowerCase().includes(q) ||
      u.type.toLowerCase().includes(q) ||
      u.floor.toLowerCase().includes(q)
    );
  });

  const tersediaCount = units.filter((u) => u.status === "Tersedia").length;
  const terisiCount = units.filter((u) => u.status === "Terisi").length;
  const maintenanceCount = units.filter((u) => u.status === "Maintenance").length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Master Data Unit</h1>
          <p className="text-xs text-slate-500">
            Inventaris seluruh unit apartemen. Unit baru ditambahkan lewat Owner Admission agar langsung terhubung ke owner.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SyncMasterButton />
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
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B417] px-4 text-sm font-semibold text-[#18181B] transition-colors hover:bg-[#E0A312]"
          >
            <Plus className="h-4 w-4" />
            Tambah Unit via Owner Admission
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Unit</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-[#D49700]">
              <DoorOpen className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{units.length}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Semua properti</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Unit Tersedia</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{tersediaCount}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Siap dipasarkan</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Unit Terisi</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
              <DoorOpen className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-blue-700">{terisiCount}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Sedang disewa tenant</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Maintenance</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-amber-600">
              <Wrench className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-amber-700">{maintenanceCount}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Dalam perbaikan / renovasi</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={propertyFilter}
            onChange={(e) => setPropertyFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:border-[#F5B417]"
          >
            <option value="Semua">Semua Property</option>
            {properties.map((p) => (
              <option key={p.id} value={p.code}>
                {p.code} — {p.name}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-1">
            {(["Semua", "Tersedia", "Terisi", "Maintenance"] as const).map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-amber-50 text-[#B47B00] ring-1 ring-[#F5B417]/30"
                      : "text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari no. unit, tipe, lantai..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#F5B417]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-3 py-3">No.</th>
                <th className="px-3 py-3">Unit ID</th>
                <th className="px-3 py-3">Apartemen</th>
                <th className="px-3 py-3">Alamat</th>
                <th className="px-3 py-3">Tower</th>
                <th className="px-3 py-3">Blok</th>
                <th className="px-3 py-3">Lantai</th>
                <th className="px-3 py-3">Nomor</th>
                <th className="px-3 py-3">Tipe</th>
                <th className="px-3 py-3">Luas (m²)</th>
                <th className="px-3 py-3">IPL</th>
                <th className="px-3 py-3">Kondisi Unit</th>
                <th className="px-3 py-3">Status Unit</th>
                <th className="px-3 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={14} className="px-4 py-12 text-center text-sm text-slate-500">
                    Tidak ada data unit yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => {
                  const matchedProp = properties.find(
                    (p) => p.code === item.kodeProperty
                  );
                  const matchedOwner = ownerAdmissions.find(
                    (o) =>
                      (item.ownerAdmissionId && o.id === item.ownerAdmissionId) ||
                      (item.unitId &&
                        o.unitId &&
                        o.unitId.toLowerCase() === item.unitId.toLowerCase()) ||
                      (o.kodeProperty === item.kodeProperty && o.noUnit === item.unitNo)
                  );
                  const matchedTenant = tenantAdmissions.find(
                    (t) =>
                      t.kodeProperty === item.kodeProperty &&
                      t.nomorProperty === item.unitNo &&
                      t.status !== "Selesai"
                  );

                  const apartemenLabel = item.apartemen || matchedProp?.name || item.kodeProperty;
                  const alamatLabel = item.alamat || matchedProp?.address || "-";
                  const iplNominal =
                    item.ipl && item.ipl > 0
                      ? item.ipl
                      : matchedProp?.iplDefault && item.luasSqm > 0
                        ? matchedProp.iplDefault * item.luasSqm
                        : 0;
                  const ownerLabel = matchedOwner?.namaPemilik || item.ownerName;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-3 py-3 font-medium text-slate-500">{idx + 1}</td>
                      <td className="whitespace-nowrap px-3 py-3 font-mono text-[11px] font-semibold text-slate-800">
                        {item.unitId || item.id}
                      </td>
                      <td className="px-3 py-3">
                        <div className="font-semibold text-slate-900">{apartemenLabel}</div>
                        <div className="text-[11px] text-slate-500">
                          {item.kodeProperty}
                          {ownerLabel ? ` • Owner: ${ownerLabel}` : ""}
                          {matchedTenant ? ` • Tenant: ${matchedTenant.nama}` : ""}
                        </div>
                      </td>
                      <td className="max-w-[200px] px-3 py-3 text-slate-600">
                        <div className="line-clamp-2">{alamatLabel}</div>
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                        {item.tower || "-"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                        {item.blok || "-"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                        {item.floor || "-"}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">
                        {item.unitNo}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-medium text-slate-800">
                        {item.type}
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 text-slate-700">
                        {item.luasSqm} m²
                      </td>
                      <td className="whitespace-nowrap px-3 py-3 font-semibold text-slate-900">
                        Rp {iplNominal.toLocaleString("id-ID")}
                      </td>
                      <td className="max-w-[160px] px-3 py-3 text-slate-700">
                        <div className="line-clamp-2">
                          {item.kondisiUnit || item.catatan || "-"}
                        </div>
                      </td>
                      <td className="px-3 py-3">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            updateUnitStatus(item.id, e.target.value as MasterUnitStatus)
                          }
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold outline-none ${
                            STATUS_STYLE[item.status]
                          }`}
                        >
                          <option value="Tersedia">Tersedia</option>
                          <option value="Terisi">Terisi</option>
                          <option value="Maintenance">Maintenance</option>
                        </select>
                      </td>
                      <td className="px-3 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/master-data/unit/detail?id=${item.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#F5B417] hover:text-[#D49700]"
                          >
                            <Eye className="h-3 w-3" />
                            View
                          </Link>
                          <Link
                            href={`/master-data/unit/edit?id=${item.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#F5B417] hover:text-[#D49700]"
                          >
                            <Edit3 className="h-3 w-3" />
                            Edit
                          </Link>
                          <button
                            type="button"
                            onClick={async () => {
                if (
                  await dialog.confirm({
                    title: "Hapus data ini?",
                    message: `Hapus unit ${item.unitNo}?`,
                    confirmText: "Ya, Hapus",
                    variant: "danger",
                  })
                ) {
                  deleteUnit(item.id);
                }
              }}
                            className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-600 hover:bg-red-100"
                          >
                            <Trash2 className="h-3 w-3" />
                            Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ExcelImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Excel — Data Unit"
        templateFilename="Template_Master_Unit.xlsx"
        fields={UNIT_IMPORT_FIELDS}
        onImport={(rows) => {
          const newProps: Parameters<typeof importUnitsBulk>[0] = [];
          const newUnits: Parameters<typeof importUnitsBulk>[1] = [];
          const knownProps = [...properties];

          const generatePropertyCode = (name: string) => {
            const cleaned = name
              .replace(/\b(apartemen|apartment|residence|residences|tower|kondominium)\b/gi, "")
              .trim();
            const words = (cleaned || name).split(/\s+/).filter(Boolean);
            let base =
              words.length >= 2
                ? words.map((w) => w[0]).join("").toUpperCase().slice(0, 4)
                : (words[0] || "PROP").replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 4);
            if (base.length < 2) base = "PRP";
            let candidate = base;
            let suffix = 2;
            while (knownProps.some((p) => p.code.toUpperCase() === candidate)) {
              candidate = `${base}${suffix}`;
              suffix++;
            }
            return candidate;
          };

          const normText = (s: string) => s.replace(/\s+/g, " ").trim().toLowerCase();

          rows.forEach((r) => {
            const uNo = (r.unitNo || "").trim();
            const apartemen = (r.apartemen || "").replace(/\s+/g, " ").trim();
            const explicitCode = (r.kodeProperty || "").trim().toUpperCase();
            if (!uNo && !apartemen) return;

            const aptNorm = normText(apartemen);
            let matchedProp = knownProps.find(
              (p) =>
                (explicitCode && p.code.toUpperCase() === explicitCode) ||
                (aptNorm &&
                  (normText(p.name) === aptNorm ||
                    normText(p.name).includes(aptNorm) ||
                    aptNorm.includes(normText(p.name)) ||
                    normText(p.code) === aptNorm))
            );

            const luasNum = Number((r.luasSqm || "").replace(/[^\d.]/g, "")) || 0;
            const iplNum = Number((r.ipl || "").replace(/[^\d]/g, "")) || 0;

            if (!matchedProp && (apartemen || explicitCode)) {
              const newCode = explicitCode || generatePropertyCode(apartemen);
              const propInput = {
                code: newCode,
                name: apartemen || newCode,
                location: "Jakarta",
                address: (r.alamat || "").trim(),
                iplDefault: luasNum > 0 && iplNum > 0 ? Math.round(iplNum / luasNum) : 0,
                picManager: "MAP - Muhammad Arif Pratama",
                status: "Aktif" as const,
              };
              newProps.push(propInput);
              const tempProp = { ...propInput, id: newCode, createdAt: "" };
              knownProps.push(tempProp);
              matchedProp = tempProp;
            }

            const kodeProp = explicitCode || matchedProp?.code || "FHL-01";
            const finalUnitNo = uNo || (r.unitId || "").trim() || "-";

            const rawStatus = (r.status || "").toLowerCase();
            const st: MasterUnitStatus =
              rawStatus.includes("isi") || rawStatus.includes("sewa") || rawStatus.includes("occupied")
                ? "Terisi"
                : rawStatus.includes("maint") || rawStatus.includes("perbaik") || rawStatus.includes("rusak")
                  ? "Maintenance"
                  : "Tersedia";
            const rawUnitId = (r.unitId || "").trim();
            const ownerName = (r.ownerName || "").trim();
            const matchedOwner =
              (rawUnitId
                ? ownerAdmissions.find(
                    (o) => o.unitId && o.unitId.toLowerCase() === rawUnitId.toLowerCase()
                  )
                : undefined) ||
              (ownerName
                ? ownerAdmissions.find(
                    (o) => o.namaPemilik.toLowerCase() === ownerName.toLowerCase()
                  )
                : undefined);
            newUnits.push({
              unitId: rawUnitId || undefined,
              kodeProperty: kodeProp,
              apartemen: apartemen || matchedProp?.name || undefined,
              alamat: (r.alamat || "").trim() || matchedProp?.address || undefined,
              tower: (r.tower || "").trim() || undefined,
              blok: (r.blok || "").trim() || undefined,
              unitNo: finalUnitNo,
              type: (r.type || "Studio").trim(),
              floor: (r.floor || "-").trim(),
              luasSqm: luasNum,
              ipl: iplNum,
              kondisiUnit: (r.kondisiUnit || "").trim() || undefined,
              hargaSewaStandar:
                Number((r.hargaSewaStandar || "").replace(/[^\d]/g, "")) || 0,
              status: st,
              catatan: (r.kondisiUnit || r.catatan || "").trim(),
              ownerName: matchedOwner?.namaPemilik || ownerName || undefined,
              ownerAdmissionId: matchedOwner?.id,
            });
            if (matchedOwner && (matchedOwner.noUnit === "-" || matchedOwner.noUnit === rawUnitId)) {
              updateOwnerAdmission(matchedOwner.id, {
                kodeProperty: kodeProp,
                noUnit: finalUnitNo,
              });
            }
          });
          if (newUnits.length > 0 || newProps.length > 0) {
            importUnitsBulk(newProps, newUnits);
            syncAllMasterStores();
          }
          return newUnits.length;
        }}
      />
    </div>
  );
}

const UNIT_IMPORT_FIELDS: ImportFieldDef[] = [
  {
    key: "unitId",
    label: "Unit ID",
    synonyms: ["unit id", "id unit", "unit_id", "kode unit", "id"],
    example: "UNT-001",
  },
  {
    key: "apartemen",
    label: "Apartemen",
    required: true,
    synonyms: ["apartemen", "apartment", "nama apartemen", "nama property", "properti", "property"],
    example: "FamilHaus Sudirman",
  },
  {
    key: "alamat",
    label: "Alamat",
    synonyms: ["alamat", "address", "lokasi", "alamat lengkap"],
    example: "Jl. Jend. Sudirman Kav. 45",
  },
  {
    key: "tower",
    label: "Tower",
    synonyms: ["tower", "gedung", "wing"],
    example: "Tower A",
  },
  {
    key: "blok",
    label: "Blok",
    synonyms: ["blok", "block", "cluster"],
    example: "Blok A",
  },
  {
    key: "floor",
    label: "Lantai",
    synonyms: ["lantai", "floor", "lt"],
    example: "10",
  },
  {
    key: "unitNo",
    label: "Nomor",
    required: true,
    synonyms: ["nomor", "no", "no unit", "nomor unit", "unit no", "nomor property"],
    example: "FHL01 - 105",
  },
  {
    key: "type",
    label: "Tipe",
    synonyms: ["tipe", "type", "tipe unit", "jenis unit"],
    example: "1 BR",
  },
  {
    key: "luasSqm",
    label: "Luas (m2)",
    synonyms: ["luas (m2)", "luas", "luas m2", "sqm", "ukuran", "luas unit"],
    example: "32",
  },
  {
    key: "ipl",
    label: "IPL (Rp)",
    synonyms: ["ipl", "biaya ipl", "iuran", "service charge"],
    example: "576000",
  },
  {
    key: "kondisiUnit",
    label: "Kondisi Unit",
    synonyms: ["kondisi unit", "kondisi", "furnish", "kelengkapan", "catatan"],
    example: "Fully Furnished (Baik)",
  },
  {
    key: "status",
    label: "Status Unit",
    synonyms: ["status unit", "status", "ketersediaan"],
    example: "Tersedia",
  },
  {
    key: "kodeProperty",
    label: "Kode Property (Opsional)",
    synonyms: ["kode property", "kode properti", "kode"],
    example: "FHL-01",
  },
  {
    key: "hargaSewaStandar",
    label: "Harga Sewa / Bln (Opsional)",
    synonyms: ["harga", "harga sewa", "sewa", "tarif"],
    example: "4800000",
  },
  {
    key: "ownerName",
    label: "Nama Owner (Opsional)",
    synonyms: ["owner", "nama owner", "pemilik", "nama pemilik"],
    example: "Hendra Kusuma",
  },
];