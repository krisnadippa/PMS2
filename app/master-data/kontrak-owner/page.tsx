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
      (o.contractId || "").toLowerCase().includes(q) ||
      (o.ownerCode || "").toLowerCase().includes(q) ||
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
                <th className="px-3 py-3">Contract ID</th>
                <th className="px-3 py-3">Owner ID</th>
                <th className="px-3 py-3">Nama Owner</th>
                <th className="px-3 py-3">Unit ID</th>
                <th className="px-3 py-3">Referal Owner</th>
                <th className="px-3 py-3">Jenis Kerjasama</th>
                <th className="px-3 py-3">Harga Sewa</th>
                <th className="px-3 py-3">Luas Unit</th>
                <th className="px-3 py-3">IPL</th>
                <th className="px-3 py-3">SFP</th>
                <th className="px-3 py-3">% Fee</th>
                <th className="px-3 py-3">Fee Management</th>
                <th className="px-3 py-3">Nilai DSP</th>
                <th className="px-3 py-3">Tanggal Mulai</th>
                <th className="px-3 py-3">Tanggal Selesai</th>
                <th className="px-3 py-3">Durasi Kontrak</th>
                <th className="px-3 py-3">Lama Kontrak</th>
                <th className="px-3 py-3">Status Kontrak</th>
                <th className="px-3 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={20} className="px-4 py-12 text-center text-sm text-slate-500">
                    Tidak ada data kontrak owner yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-3 py-3.5 font-medium text-slate-500">{idx + 1}</td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-mono text-[11px] font-semibold text-slate-800">
                      {item.contractId || item.id}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-mono text-[11px] text-slate-700">
                      {item.ownerCode || item.unitId || item.id}
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-semibold text-slate-900">{item.namaPemilik}</div>
                      <div className="text-[11px] text-slate-500">{item.noWhatsapp || "-"}</div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5">
                      <div className="font-mono text-[11px] font-semibold text-slate-800">
                        {item.unitId || item.noUnit}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {item.kodeProperty} • {item.noUnit}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.referalOwner || "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.jenisKerjasama || "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.hargaSewa
                        ? `Rp ${parseNum(item.hargaSewa).toLocaleString("id-ID")}`
                        : "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.luasUnit ? `${item.luasUnit} m²` : "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.ipl ? `Rp ${parseNum(item.ipl).toLocaleString("id-ID")}` : "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.sfp ? `Rp ${parseNum(item.sfp).toLocaleString("id-ID")}` : "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.persenFee || "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.feeManagement
                        ? `Rp ${parseNum(item.feeManagement).toLocaleString("id-ID")}`
                        : "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 font-semibold text-slate-900">
                      Rp {parseNum(item.dealOwner).toLocaleString("id-ID")}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.tanggalMulaiPks
                        ? formatIndonesianDate(item.tanggalMulaiPks)
                        : "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.tanggalSelesaiPks
                        ? formatIndonesianDate(item.tanggalSelesaiPks)
                        : "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.masaKerjaSama ? `${item.masaKerjaSama} Bulan` : "-"}
                    </td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-slate-700">
                      {item.lamaKontrak || "-"}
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
                <div className="text-slate-500">Contract ID &amp; Kerjasama</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.contractId || selected.id} • {selected.jenisKerjasama || "-"}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Fee Management (% Fee)</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.feeManagement
                    ? `Rp ${parseNum(selected.feeManagement).toLocaleString("id-ID")}`
                    : "-"}{" "}
                  ({selected.persenFee || "-"})
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Nilai DSP</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  Rp {parseNum(selected.dealOwner).toLocaleString("id-ID")}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">IPL &amp; SFP</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  IPL Rp {parseNum(selected.ipl).toLocaleString("id-ID")} • SFP Rp{" "}
                  {parseNum(selected.sfp).toLocaleString("id-ID")}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Durasi &amp; Lama Kontrak</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.masaKerjaSama || "-"} Bulan ({selected.lamaKontrak || "-"})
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
            const contractId = (r.contractId || "").trim();
            const ownerCode = (r.ownerCode || "").trim();
            const rawUnitId = (r.unitId || "").trim();
            const namaPemilik = (r.namaPemilik || "").trim();
            if (!contractId && !ownerCode && !rawUnitId && !namaPemilik) return;

            const rawNoUnit = (r.noUnit || "").trim();
            const rawKodeProp = (r.kodeProperty || "").trim().toUpperCase();

            const matchedUnit = units.find(
              (u) =>
                (rawUnitId &&
                  (u.unitId?.toLowerCase() === rawUnitId.toLowerCase() ||
                    u.id.toLowerCase() === rawUnitId.toLowerCase())) ||
                (ownerCode &&
                  (u.unitId?.toLowerCase() === ownerCode.toLowerCase() ||
                    u.id.toLowerCase() === ownerCode.toLowerCase())) ||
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
                (contractId && o.contractId?.toLowerCase() === contractId.toLowerCase()) ||
                (ownerCode &&
                  (o.ownerCode?.toLowerCase() === ownerCode.toLowerCase() ||
                    o.unitId?.toLowerCase() === ownerCode.toLowerCase())) ||
                (rawUnitId && o.unitId?.toLowerCase() === rawUnitId.toLowerCase()) ||
                (namaPemilik && o.namaPemilik.toLowerCase() === namaPemilik.toLowerCase())
            );

            const dealVal = (r.dealOwner || "").replace(/[^\d]/g, "");

            if (existingOwner) {
              updateOwnerAdmission(existingOwner.id, {
                contractId: contractId || existingOwner.contractId,
                ownerCode: ownerCode || existingOwner.ownerCode,
                unitId: rawUnitId || existingOwner.unitId || matchedUnit?.unitId,
                kodeProperty:
                  rawKodeProp || matchedUnit?.kodeProperty || existingOwner.kodeProperty,
                noUnit: rawNoUnit || matchedUnit?.unitNo || existingOwner.noUnit,
                referalOwner: (r.referalOwner || "").trim() || existingOwner.referalOwner,
                jenisKerjasama:
                  (r.jenisKerjasama || "").trim() || existingOwner.jenisKerjasama,
                hargaSewa:
                  (r.hargaSewa || "").replace(/[^\d]/g, "") || existingOwner.hargaSewa,
                luasUnit: (r.luasUnit || "").trim() || existingOwner.luasUnit,
                ipl: (r.ipl || "").replace(/[^\d]/g, "") || existingOwner.ipl,
                sfp: (r.sfp || "").replace(/[^\d]/g, "") || existingOwner.sfp,
                persenFee: (r.persenFee || "").trim() || existingOwner.persenFee,
                feeManagement:
                  (r.feeManagement || "").replace(/[^\d]/g, "") ||
                  existingOwner.feeManagement,
                dealOwner: dealVal || existingOwner.dealOwner,
                tanggalMulaiPks:
                  (r.tanggalMulaiPks || "").trim() || existingOwner.tanggalMulaiPks,
                tanggalSelesaiPks:
                  (r.tanggalSelesaiPks || "").trim() || existingOwner.tanggalSelesaiPks,
                masaKerjaSama:
                  (r.masaKerjaSama || "").replace(/[^\d]/g, "") ||
                  existingOwner.masaKerjaSama,
                lamaKontrak: (r.lamaKontrak || "").trim() || existingOwner.lamaKontrak,
                status: r.status ? parsedStatus : existingOwner.status,
              });
              if (matchedUnit) {
                updateUnit(matchedUnit.id, {
                  ownerName: existingOwner.namaPemilik,
                  ownerAdmissionId: existingOwner.id,
                });
              }
            } else {
              const finalName = namaPemilik || `Owner ${ownerCode || rawUnitId || contractId}`;
              const created = addOwnerAdmission({
                contractId: contractId || undefined,
                ownerCode: ownerCode || undefined,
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
                lamaKontrak: (r.lamaKontrak || "").trim() || undefined,
                dealOwner: dealVal || "0",
                referalOwner: (r.referalOwner || "").trim() || undefined,
                jenisKerjasama: (r.jenisKerjasama || "").trim() || undefined,
                hargaSewa: (r.hargaSewa || "").replace(/[^\d]/g, "") || undefined,
                luasUnit: (r.luasUnit || "").trim() || undefined,
                ipl: (r.ipl || "").replace(/[^\d]/g, "") || undefined,
                sfp: (r.sfp || "").replace(/[^\d]/g, "") || undefined,
                persenFee: (r.persenFee || "").trim() || undefined,
                feeManagement:
                  (r.feeManagement || "").replace(/[^\d]/g, "") || undefined,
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
    key: "contractId",
    label: "Contract ID",
    synonyms: ["contract id", "id kontrak", "no kontrak", "nomor kontrak"],
    example: "PKS-001",
  },
  {
    key: "ownerCode",
    label: "Owner ID",
    synonyms: ["owner id", "id owner", "owner_id"],
    example: "OWN-001",
  },
  {
    key: "namaPemilik",
    label: "Nama Owner",
    required: true,
    synonyms: ["nama owner", "nama", "owner", "nama pemilik", "pemilik"],
    example: "Hendra Kusuma",
  },
  {
    key: "unitId",
    label: "Unit ID",
    synonyms: ["unit id", "id unit", "unit_id", "unit"],
    example: "UNT-001",
  },
  {
    key: "referalOwner",
    label: "Referal Owner",
    synonyms: ["referal owner", "referral owner", "referal", "referral"],
    example: "Agen Properti",
  },
  {
    key: "jenisKerjasama",
    label: "Jenis Kerjasama",
    synonyms: ["jenis kerjasama", "kerjasama", "skema", "tipe kerjasama"],
    example: "Profit Sharing",
  },
  {
    key: "hargaSewa",
    label: "Harga Sewa",
    synonyms: ["harga sewa", "sewa", "harga"],
    example: "5000000",
  },
  {
    key: "luasUnit",
    label: "Luas Unit",
    synonyms: ["luas unit", "luas", "luas m2", "sqm"],
    example: "28",
  },
  {
    key: "ipl",
    label: "IPL",
    synonyms: ["ipl", "biaya ipl"],
    example: "504000",
  },
  {
    key: "sfp",
    label: "SFP",
    synonyms: ["sfp", "sinking fund"],
    example: "150000",
  },
  {
    key: "persenFee",
    label: "% Fee",
    synonyms: ["% fee", "persen fee", "fee %", "persentase fee", "fee"],
    example: "20%",
  },
  {
    key: "feeManagement",
    label: "Fee Management",
    synonyms: ["fee management", "management fee", "fee mgmt", "rev fhl"],
    example: "1000000",
  },
  {
    key: "dealOwner",
    label: "Nilai DSP",
    synonyms: ["nilai dsp", "dsp", "deal owner", "deal", "nett owner"],
    example: "4000000",
  },
  {
    key: "tanggalMulaiPks",
    label: "Tanggal Mulai",
    synonyms: ["tanggal mulai", "mulai pks", "mulai kontrak", "tgl mulai", "start date"],
    example: "2026-12-01",
  },
  {
    key: "tanggalSelesaiPks",
    label: "Tanggal Selesai",
    synonyms: ["tanggal selesai", "selesai pks", "selesai kontrak", "tgl selesai", "end date"],
    example: "2027-12-01",
  },
  {
    key: "masaKerjaSama",
    label: "Durasi Kontrak",
    synonyms: ["durasi kontrak", "masa kerja sama", "durasi", "bulan"],
    example: "12",
  },
  {
    key: "lamaKontrak",
    label: "Lama Kontrak",
    synonyms: ["lama kontrak", "lama pks", "periode"],
    example: "1 Tahun",
  },
  {
    key: "status",
    label: "Status Kontrak",
    synonyms: ["status kontrak", "status pks", "status"],
    example: "Aktif",
  },
  {
    key: "noUnit",
    label: "Nomor Unit (Opsional)",
    synonyms: ["no unit", "nomor unit", "unit no"],
    example: "FHL01 - 101",
  },
  {
    key: "kodeProperty",
    label: "Kode Property (Opsional)",
    synonyms: ["kode property", "property", "properti"],
    example: "FHL-01",
  },
];
