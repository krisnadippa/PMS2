"use client";

import { useDialog } from "@/components/confirm-dialog";

import React, { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  DoorOpen,
  Edit3,
  FileSpreadsheet,
  Plus,
  Search,
  Trash2,
  Wrench,
} from "lucide-react";
import { ExcelImportModal, ImportFieldDef } from "@/components/excel-import-modal";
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
  const { properties, units, addUnit, updateUnitStatus, deleteUnit } =
    useMasterData();
  const { admissions: ownerAdmissions } = useOwnerShowUnits();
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
            Tambah Unit via Owner Admission
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Unit</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFF7ED] text-[#EA580C]">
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
            className="h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 outline-none focus:border-[#EA580C]"
          >
            <option value="Semua">Semua Property</option>
            {properties.map((p) => (
              <option key={p.id} value={p.code}>
                {p.code} â€” {p.name}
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
                      ? "bg-[#FFF7ED] text-[#C2410C] ring-1 ring-[#EA580C]/30"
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
                <th className="px-4 py-3">Unit &amp; Property</th>
                <th className="px-4 py-3">Tipe &amp; Luas</th>
                <th className="px-4 py-3">Lantai</th>
                <th className="px-4 py-3">Harga Sewa / Bln</th>
                <th className="px-4 py-3">Owner Unit</th>
                <th className="px-4 py-3">Tenant Aktif</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-500">
                    Tidak ada data unit yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const matchedOwner = ownerAdmissions.find(
                    (o) =>
                      o.kodeProperty === item.kodeProperty && o.noUnit === item.unitNo
                  );
                  const matchedTenant = tenantAdmissions.find(
                    (t) =>
                      t.kodeProperty === item.kodeProperty &&
                      t.nomorProperty === item.unitNo &&
                      t.status !== "Selesai"
                  );

                  const ownerLabel = matchedOwner?.namaPemilik || item.ownerName;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {item.kodeProperty}
                        </span>
                        <div className="mt-1 font-semibold text-slate-900">{item.unitNo}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800">{item.type}</div>
                        <div className="text-[11px] text-slate-500">{item.luasSqm} mÂ²</div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{item.floor}</td>
                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        Rp {item.hargaSewaStandar.toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-3.5">
                        {ownerLabel ? (
                          <div>
                            <div className="font-medium text-slate-800">
                              {ownerLabel}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {matchedOwner?.status || "Terhubung"}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-amber-600 font-medium">Belum terhubung</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        {matchedTenant ? (
                          <div>
                            <div className="font-medium text-slate-800">
                              {matchedTenant.nama}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {matchedTenant.status}
                            </div>
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400">Kosong</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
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
                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/master-data/unit/edit?id=${item.id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#EA580C] hover:text-[#EA580C]"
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
          let count = 0;
          rows.forEach((r) => {
            const kodeProp = (r.kodeProperty || "").trim().toUpperCase();
            const uNo = (r.unitNo || "").trim();
            if (!kodeProp || !uNo) return;
            const rawStatus = (r.status || "").toLowerCase();
            const st: MasterUnitStatus = rawStatus.includes("isi") || rawStatus.includes("sewa")
              ? "Terisi"
              : rawStatus.includes("maint") || rawStatus.includes("perbaik")
                ? "Maintenance"
                : "Tersedia";
            const ownerName = (r.ownerName || "").trim();
            const matchedOwner = ownerName
              ? ownerAdmissions.find(
                  (o) => o.namaPemilik.toLowerCase() === ownerName.toLowerCase()
                )
              : undefined;
            addUnit({
              kodeProperty: kodeProp,
              unitNo: uNo,
              type: (r.type || "Studio").trim(),
              floor: (r.floor || "-").trim(),
              luasSqm: Number((r.luasSqm || "").replace(/[^\d.]/g, "")) || 24,
              hargaSewaStandar:
                Number((r.hargaSewaStandar || "").replace(/[^\d]/g, "")) || 0,
              status: st,
              catatan: (r.catatan || "").trim(),
              ownerName: ownerName || undefined,
              ownerAdmissionId: matchedOwner?.id,
            });
            count++;
          });
          return count;
        }}
      />
    </div>
  );
}

const UNIT_IMPORT_FIELDS: ImportFieldDef[] = [
  {
    key: "kodeProperty",
    label: "Kode Property",
    required: true,
    synonyms: ["kode property", "kode properti", "property", "properti", "kode"],
    example: "FHL-01",
  },
  {
    key: "unitNo",
    label: "Nomor Unit",
    required: true,
    synonyms: ["no unit", "nomor unit", "unit", "unit no", "nomor property", "kode unit"],
    example: "FHL01 - 105",
  },
  {
    key: "type",
    label: "Tipe Unit",
    synonyms: ["tipe", "type", "tipe unit", "jenis unit"],
    example: "1 BR",
  },
  {
    key: "floor",
    label: "Lantai",
    synonyms: ["lantai", "floor", "lt"],
    example: "10",
  },
  {
    key: "luasSqm",
    label: "Luas (m2)",
    synonyms: ["luas", "luas m2", "sqm", "ukuran", "luas unit"],
    example: "32",
  },
  {
    key: "hargaSewaStandar",
    label: "Harga Sewa Standar (Rp)",
    synonyms: ["harga", "harga sewa", "sewa", "tarif", "harga standar"],
    example: "4500000",
  },
  {
    key: "ownerName",
    label: "Nama Owner",
    synonyms: ["owner", "nama owner", "pemilik", "nama pemilik"],
    example: "Budi Santoso",
  },
  {
    key: "status",
    label: "Status (Tersedia / Terisi / Maintenance)",
    synonyms: ["status", "kondisi"],
    example: "Tersedia",
  },
  {
    key: "catatan",
    label: "Catatan",
    synonyms: ["catatan", "note", "notes", "keterangan"],
    example: "Full furnished",
  },
];
