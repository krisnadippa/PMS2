"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Edit3,
  FileSignature,
  Users,
} from "lucide-react";
import { useMasterData } from "@/lib/master-data-store";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import { useAdmissions } from "@/lib/admission-store";
import { extractCanonicalUnitKey } from "@/lib/master-sync";
import {
  AdmissionStatus,
  formatIndonesianDate,
  getPropertyLabel,
} from "@/lib/types";

const STATUS_BADGE: Record<AdmissionStatus, string> = {
  Draft: "border-slate-200 bg-slate-100 text-slate-700",
  "Menunggu TTD": "border-amber-200 bg-amber-50 text-amber-700",
  Aktif: "border-emerald-200 bg-emerald-50 text-emerald-700",
  Selesai: "border-blue-200 bg-blue-50 text-blue-700",
};

const parseMoney = (v?: string) => Number(String(v || "0").replace(/[^\d]/g, "")) || 0;

function TenantDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";

  const { units } = useMasterData();
  const { admissions: ownerAdmissions } = useOwnerShowUnits();
  const { admissions } = useAdmissions();

  const tenant = admissions.find((t) => t.id === id);

  if (!tenant) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-600">Data tenant tidak ditemukan.</p>
        <Link
          href="/master-data/tenant"
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#F5B417] px-4 text-xs font-semibold text-[#18181B] hover:bg-[#E0A312]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Data Tenant
        </Link>
      </div>
    );
  }

  const tKey =
    extractCanonicalUnitKey(tenant.unitId) ||
    extractCanonicalUnitKey(tenant.tenantId) ||
    extractCanonicalUnitKey(tenant.nomorProperty);

  const matchedUnit = units.find(
    (u) =>
      (tKey &&
        (extractCanonicalUnitKey(u.unitId) === tKey ||
          extractCanonicalUnitKey(u.id) === tKey ||
          extractCanonicalUnitKey(u.unitNo) === tKey)) ||
      (u.kodeProperty === tenant.kodeProperty && u.unitNo === tenant.nomorProperty)
  );

  const matchedOwner = ownerAdmissions.find(
    (o) =>
      (matchedUnit?.ownerAdmissionId && o.id === matchedUnit.ownerAdmissionId) ||
      (tKey &&
        (extractCanonicalUnitKey(o.unitId) === tKey ||
          extractCanonicalUnitKey(o.ownerCode) === tKey)) ||
      (o.kodeProperty === tenant.kodeProperty && o.noUnit === tenant.nomorProperty)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/master-data/tenant"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900">{tenant.nama}</h1>
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  STATUS_BADGE[tenant.status]
                }`}
              >
                {tenant.status}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {getPropertyLabel(tenant.kodeProperty)} • Unit {tenant.nomorProperty} •{" "}
              {tenant.contractNumber || tenant.id}
            </p>
          </div>
        </div>

        <Link
          href={`/admission/edit?id=${tenant.id}`}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B417] px-4 text-sm font-semibold text-[#18181B] hover:bg-[#E0A312]"
        >
          <Edit3 className="h-4 w-4" />
          Kelola di Tenant Admission
        </Link>
      </div>

      {/* Card 1: Identitas & Kontak */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 text-sm font-bold text-slate-900">
          <Users className="h-4 w-4 text-[#D49700]" />
          Identitas &amp; Kontak Tenant
        </h2>
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Tenant ID</div>
            <div className="mt-0.5 font-mono font-semibold text-slate-900">
              {tenant.tenantId || tenant.id}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Unit ID</div>
            <div className="mt-0.5 font-mono font-semibold text-slate-900">
              {tenant.unitId || tenant.nomorProperty}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">{tenant.idType} / No. Identitas</div>
            <div className="mt-0.5 font-semibold text-slate-900">{tenant.noId || "-"}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">No HP / WhatsApp</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {tenant.noWhatsapp || "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">No. Darurat</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {tenant.noDarurat || "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Email</div>
            <div className="mt-0.5 font-semibold text-slate-900">{tenant.email || "-"}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 sm:col-span-2">
            <div className="text-slate-500">Rekening Bank</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {tenant.namaBank || "-"} • {tenant.noRekening || "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 sm:col-span-2 lg:col-span-4">
            <div className="text-slate-500">Alamat</div>
            <div className="mt-0.5 font-semibold text-slate-900">{tenant.alamat || "-"}</div>
          </div>
        </div>
      </div>

      {/* Card 2: Kontrak Sewa */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 text-sm font-bold text-slate-900">
          <FileSignature className="h-4 w-4 text-[#D49700]" />
          Detail Kontrak Sewa Tenant
        </h2>
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Contract ID / No. Kontrak</div>
            <div className="mt-0.5 font-mono font-semibold text-slate-900">
              {tenant.contractNumber || "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Periode Sewa (Sampai Kapan)</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {tenant.tanggalMulaiKontrak
                ? formatIndonesianDate(tenant.tanggalMulaiKontrak)
                : "-"}{" "}
              s.d.{" "}
              {tenant.tanggalSelesaiKontrak
                ? formatIndonesianDate(tenant.tanggalSelesaiKontrak)
                : "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Durasi &amp; Lama Tinggal</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {tenant.masaSewa || "-"} Bulan{" "}
              {tenant.lamaTinggal ? `(${tenant.lamaTinggal})` : ""}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Sistem Bayar</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {tenant.sistemBayar || `Per ${tenant.periodePembayaran || "1"} Bulan`}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Harga Sewa / Bulan</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              Rp {parseMoney(tenant.hargaSewa).toLocaleString("id-ID")}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Deposit Sewa</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              Rp {parseMoney(tenant.depositSewa).toLocaleString("id-ID")}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Status Kontrak</div>
            <div className="mt-0.5 font-semibold text-slate-900">{tenant.status}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Status Lapor Huni Baru</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {tenant.statusLaporHuniBaru || "-"}
            </div>
          </div>
        </div>
      </div>

      {/* Card 3: Unit & Owner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Building2 className="h-4 w-4 text-[#D49700]" />
            Unit yang Dihuni &amp; Pemilik (Owner)
          </h2>
          <div className="flex items-center gap-3">
            {matchedUnit && (
              <Link
                href={`/master-data/unit/detail?id=${matchedUnit.id}`}
                className="text-xs font-semibold text-[#D49700] hover:underline"
              >
                Lihat Detail Unit →
              </Link>
            )}
            {matchedOwner && (
              <Link
                href={`/master-data/owner/detail?id=${matchedOwner.id}`}
                className="text-xs font-semibold text-slate-600 hover:text-[#D49700]"
              >
                Lihat Detail Owner →
              </Link>
            )}
          </div>
        </div>
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Apartemen &amp; Unit</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {matchedUnit?.apartemen || getPropertyLabel(tenant.kodeProperty)} •{" "}
              {tenant.nomorProperty}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Tipe &amp; Luas</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {matchedUnit ? `${matchedUnit.type} • ${matchedUnit.luasSqm} m²` : "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Nama Owner</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {matchedOwner?.namaPemilik || matchedUnit?.ownerName || "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Status Unit</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {matchedUnit?.status || "-"}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MasterTenantDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Memuat detail tenant...
        </div>
      }
    >
      <TenantDetailContent />
    </Suspense>
  );
}
