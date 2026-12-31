"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Edit3,
  FileSignature,
  UserCheck,
  Users,
} from "lucide-react";
import { useMasterData } from "@/lib/master-data-store";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import { useAdmissions } from "@/lib/admission-store";
import { extractCanonicalUnitKey } from "@/lib/master-sync";
import {
  MasterUnitStatus,
  formatIndonesianDate,
  getPropertyLabel,
} from "@/lib/types";

const STATUS_STYLE: Record<MasterUnitStatus, string> = {
  Tersedia: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Terisi: "border-blue-200 bg-blue-50 text-blue-700",
  Maintenance: "border-amber-200 bg-amber-50 text-amber-700",
};

const parseMoney = (v?: string) => Number(String(v || "0").replace(/[^\d]/g, "")) || 0;

function UnitDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";

  const { properties, units } = useMasterData();
  const { admissions: ownerAdmissions } = useOwnerShowUnits();
  const { admissions: tenantAdmissions } = useAdmissions();

  const unit = units.find((u) => u.id === id);

  if (!unit) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-600">Data unit tidak ditemukan.</p>
        <Link
          href="/master-data/unit"
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#F5B417] px-4 text-xs font-semibold text-[#18181B] hover:bg-[#E0A312]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Data Unit
        </Link>
      </div>
    );
  }

  const uKey =
    extractCanonicalUnitKey(unit.unitId) || extractCanonicalUnitKey(unit.unitNo);
  const matchedProp = properties.find((p) => p.code === unit.kodeProperty);
  const matchedOwner = ownerAdmissions.find(
    (o) =>
      (unit.ownerAdmissionId && o.id === unit.ownerAdmissionId) ||
      (uKey &&
        (extractCanonicalUnitKey(o.unitId) === uKey ||
          extractCanonicalUnitKey(o.ownerCode) === uKey)) ||
      (o.kodeProperty === unit.kodeProperty && o.noUnit === unit.unitNo)
  );
  const matchedTenant = tenantAdmissions.find(
    (t) =>
      t.status !== "Selesai" &&
      ((uKey &&
        (extractCanonicalUnitKey(t.unitId) === uKey ||
          extractCanonicalUnitKey(t.tenantId) === uKey)) ||
        (t.kodeProperty === unit.kodeProperty && t.nomorProperty === unit.unitNo))
  );

  const iplNom =
    unit.ipl && unit.ipl > 0
      ? unit.ipl
      : matchedProp?.iplDefault && unit.luasSqm > 0
        ? matchedProp.iplDefault * unit.luasSqm
        : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/master-data/unit"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900">
                Detail Unit — {unit.unitId || unit.unitNo}
              </h1>
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  STATUS_STYLE[unit.status]
                }`}
              >
                {unit.status}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {unit.apartemen || getPropertyLabel(unit.kodeProperty)} • Tower{" "}
              {unit.tower || "-"} / Blok {unit.blok || "-"} / Lantai {unit.floor || "-"} /
              No. {unit.unitNo}
            </p>
          </div>
        </div>

        <Link
          href={`/master-data/unit/edit?id=${unit.id}`}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B417] px-4 text-sm font-semibold text-[#18181B] hover:bg-[#E0A312]"
        >
          <Edit3 className="h-4 w-4" />
          Edit Unit
        </Link>
      </div>

      {/* Card 1: Informasi Unit */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 text-sm font-bold text-slate-900">
          <Building2 className="h-4 w-4 text-[#D49700]" />
          Informasi Lengkap Unit
        </h2>
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Unit ID</div>
            <div className="mt-0.5 font-mono font-semibold text-slate-900">
              {unit.unitId || unit.id}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Apartemen / Property</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {unit.apartemen || matchedProp?.name || unit.kodeProperty} ({unit.kodeProperty})
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Tower / Blok / Lantai / Nomor</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {unit.tower || "-"} / {unit.blok || "-"} / {unit.floor || "-"} / {unit.unitNo}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Tipe &amp; Luas</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {unit.type} • {unit.luasSqm} m²
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">IPL / Bulan</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              Rp {iplNom.toLocaleString("id-ID")}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Harga Sewa Standar</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              Rp {unit.hargaSewaStandar.toLocaleString("id-ID")}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Kondisi Unit</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {unit.kondisiUnit || "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Status Unit</div>
            <div className="mt-0.5 font-semibold text-slate-900">{unit.status}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 sm:col-span-2 lg:col-span-4">
            <div className="text-slate-500">Alamat &amp; Catatan</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {unit.alamat || matchedProp?.address || "-"}
              {unit.catatan ? ` • ${unit.catatan}` : ""}
            </div>
          </div>
        </div>
      </div>

      {/* Card 2: Owner & Kontrak PKS */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <UserCheck className="h-4 w-4 text-[#D49700]" />
            Pemilik Unit (Data Owner &amp; Kontrak PKS)
          </h2>
          {matchedOwner && (
            <div className="flex items-center gap-3">
              <Link
                href={`/master-data/owner/detail?id=${matchedOwner.id}`}
                className="text-xs font-semibold text-slate-600 hover:text-[#D49700]"
              >
                Lihat Detail Owner →
              </Link>
              <Link
                href={`/owner-admission/edit?id=${matchedOwner.id}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-[#F5B417] hover:text-[#D49700]"
              >
                <Edit3 className="h-3 w-3" />
                Kelola Owner Admission
              </Link>
            </div>
          )}
        </div>

        {matchedOwner ? (
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Nama Owner</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {matchedOwner.namaPemilik}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Owner ID / Contract ID</div>
              <div className="mt-0.5 font-mono font-semibold text-slate-900">
                {matchedOwner.ownerCode || matchedOwner.unitId || matchedOwner.id} •{" "}
                {matchedOwner.contractId || "-"}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">No HP / WA &amp; Email</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {matchedOwner.noWhatsapp || "-"}
              </div>
              <div className="text-[11px] text-slate-500">{matchedOwner.email || "-"}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">NIK / No. Identitas</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {matchedOwner.noKtp || "-"}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Rekening DSP</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {matchedOwner.namaBank || "-"} • {matchedOwner.noRekening || "-"}
              </div>
              <div className="text-[11px] text-slate-500">
                a.n. {matchedOwner.atasNamaRekening || matchedOwner.namaPemilik}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Jenis Kerjasama &amp; Fee</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {matchedOwner.jenisKerjasama || "-"} ({matchedOwner.persenFee || "-"})
              </div>
              <div className="text-[11px] text-slate-500">
                Fee Mgmt: Rp {parseMoney(matchedOwner.feeManagement).toLocaleString("id-ID")}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Nilai DSP (Deal Owner)</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                Rp {parseMoney(matchedOwner.dealOwner).toLocaleString("id-ID")}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Periode PKS &amp; Status</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {matchedOwner.tanggalMulaiPks
                  ? formatIndonesianDate(matchedOwner.tanggalMulaiPks)
                  : "-"}{" "}
                s.d.{" "}
                {matchedOwner.tanggalSelesaiPks
                  ? formatIndonesianDate(matchedOwner.tanggalSelesaiPks)
                  : "-"}
              </div>
              <div className="text-[11px] text-slate-500">
                Status: {matchedOwner.status} ({matchedOwner.masaKerjaSama || "-"} Bln)
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-xs font-medium text-amber-800">
            Data owner belum terhubung ke unit ini ({unit.ownerName || "Belum ada owner"}).
          </div>
        )}
      </div>

      {/* Card 3: Penghuni / Tenant Aktif */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Users className="h-4 w-4 text-[#D49700]" />
            Penghuni Unit (Data Tenant &amp; Kontrak Sewa)
          </h2>
          {matchedTenant ? (
            <div className="flex items-center gap-3">
              <Link
                href={`/master-data/tenant/detail?id=${matchedTenant.id}`}
                className="text-xs font-semibold text-slate-600 hover:text-[#D49700]"
              >
                Lihat Detail Tenant →
              </Link>
              <Link
                href={`/admission/edit?id=${matchedTenant.id}`}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-[#F5B417] hover:text-[#D49700]"
              >
                <FileSignature className="h-3 w-3" />
                Kelola Tenant Admission
              </Link>
            </div>
          ) : (
            <Link
              href="/admission/create"
              className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#F5B417] px-3 text-xs font-semibold text-[#18181B] hover:bg-[#E0A312]"
            >
              + Tambah Tenant Baru
            </Link>
          )}
        </div>

        {matchedTenant ? (
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Nama Tenant</div>
              <div className="mt-0.5 font-semibold text-slate-900">{matchedTenant.nama}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Tenant ID &amp; No. Kontrak</div>
              <div className="mt-0.5 font-mono font-semibold text-slate-900">
                {matchedTenant.tenantId || matchedTenant.id} •{" "}
                {matchedTenant.contractNumber || "-"}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">No HP / WA &amp; Email</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {matchedTenant.noWhatsapp || "-"}
              </div>
              <div className="text-[11px] text-slate-500">{matchedTenant.email || "-"}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">{matchedTenant.idType} &amp; No. Darurat</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {matchedTenant.noId || "-"}
              </div>
              <div className="text-[11px] text-slate-500">
                Darurat: {matchedTenant.noDarurat || "-"}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Masa Sewa (Sampai Kapan)</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {matchedTenant.tanggalMulaiKontrak
                  ? formatIndonesianDate(matchedTenant.tanggalMulaiKontrak)
                  : "-"}{" "}
                s.d.{" "}
                {matchedTenant.tanggalSelesaiKontrak
                  ? formatIndonesianDate(matchedTenant.tanggalSelesaiKontrak)
                  : "-"}
              </div>
              <div className="text-[11px] text-slate-500">
                Durasi: {matchedTenant.masaSewa || "-"} Bln{" "}
                {matchedTenant.lamaTinggal ? `(${matchedTenant.lamaTinggal})` : ""}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Harga Sewa / Bulan</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                Rp {parseMoney(matchedTenant.hargaSewa).toLocaleString("id-ID")}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Deposit &amp; Sistem Bayar</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                Rp {parseMoney(matchedTenant.depositSewa).toLocaleString("id-ID")}
              </div>
              <div className="text-[11px] text-slate-500">
                {matchedTenant.sistemBayar ||
                  `Per ${matchedTenant.periodePembayaran || "1"} Bulan`}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Status Kontrak &amp; Lapor Huni</div>
              <div className="mt-0.5 font-semibold text-slate-900">{matchedTenant.status}</div>
              <div className="text-[11px] text-slate-500">
                Lapor Huni: {matchedTenant.statusLaporHuniBaru || "-"}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
            Unit ini sedang kosong / tersedia untuk disewakan.
          </div>
        )}
      </div>
    </div>
  );
}

export default function MasterUnitDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Memuat detail unit...
        </div>
      }
    >
      <UnitDetailContent />
    </Suspense>
  );
}
