"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Check,
  Copy,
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

const parseMoney = (v?: string) => Number(String(v || "0").replace(/[^\d]/g, "")) || 0;

function OwnerDetailContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id") || "";

  const { units } = useMasterData();
  const { admissions } = useOwnerShowUnits();
  const { admissions: tenantAdmissions } = useAdmissions();
  const [copied, setCopied] = useState(false);

  const owner = admissions.find((o) => o.id === id);

  if (!owner) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-600">Data owner tidak ditemukan.</p>
        <Link
          href="/master-data/owner"
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-[#F5B417] px-4 text-xs font-semibold text-[#18181B] hover:bg-[#E0A312]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke Data Owner
        </Link>
      </div>
    );
  }

  const oKey =
    extractCanonicalUnitKey(owner.unitId) ||
    extractCanonicalUnitKey(owner.ownerCode) ||
    extractCanonicalUnitKey(owner.noUnit);

  const matchedUnit = units.find(
    (u) =>
      (oKey &&
        (extractCanonicalUnitKey(u.unitId) === oKey ||
          extractCanonicalUnitKey(u.id) === oKey ||
          extractCanonicalUnitKey(u.unitNo) === oKey)) ||
      (u.kodeProperty === owner.kodeProperty && u.unitNo === owner.noUnit)
  );

  const activeTenant = tenantAdmissions.find(
    (t) =>
      t.status !== "Selesai" &&
      ((oKey &&
        (extractCanonicalUnitKey(t.unitId) === oKey ||
          extractCanonicalUnitKey(t.tenantId) === oKey)) ||
        (t.kodeProperty === owner.kodeProperty && t.nomorProperty === owner.noUnit))
  );

  const handleCopyRek = () => {
    if (!owner.noRekening) return;
    navigator.clipboard.writeText(owner.noRekening);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/master-data/owner"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2.5">
              <h1 className="text-xl font-bold text-slate-900">{owner.namaPemilik}</h1>
              <span
                className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                  STATUS_BADGE[owner.status]
                }`}
              >
                {owner.status}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {getPropertyLabel(owner.kodeProperty)} • Unit {owner.noUnit} •{" "}
              {owner.contractId || owner.id}
            </p>
          </div>
        </div>

        <Link
          href={`/owner-admission/edit?id=${owner.id}`}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B417] px-4 text-sm font-semibold text-[#18181B] hover:bg-[#E0A312]"
        >
          <Edit3 className="h-4 w-4" />
          Kelola di Owner Admission
        </Link>
      </div>

      {/* Card 1: Identitas & Rekening */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 text-sm font-bold text-slate-900">
          <UserCheck className="h-4 w-4 text-[#D49700]" />
          Identitas &amp; Rekening Owner
        </h2>
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Owner ID</div>
            <div className="mt-0.5 font-mono font-semibold text-slate-900">
              {owner.ownerCode || owner.unitId || owner.id}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Unit ID</div>
            <div className="mt-0.5 font-mono font-semibold text-slate-900">
              {owner.unitId || owner.noUnit}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">NIK / No. Identitas</div>
            <div className="mt-0.5 font-semibold text-slate-900">{owner.noKtp || "-"}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">No HP / WhatsApp</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {owner.noWhatsapp || "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">No. Darurat</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {owner.noDarurat || "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Email</div>
            <div className="mt-0.5 font-semibold text-slate-900">{owner.email || "-"}</div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 sm:col-span-2">
            <div className="text-slate-500">Rekening Transfer DSP</div>
            <div className="mt-0.5 flex flex-wrap items-center gap-2 font-semibold text-slate-900">
              <span>
                {owner.namaBank || "-"} • {owner.noRekening || "-"} (a.n.{" "}
                {owner.atasNamaRekening || owner.namaPemilik})
              </span>
              {owner.noRekening && (
                <button
                  type="button"
                  onClick={handleCopyRek}
                  className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 hover:text-[#D49700]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-emerald-600" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      Copy
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3 sm:col-span-2 lg:col-span-4">
            <div className="text-slate-500">Alamat Domisili</div>
            <div className="mt-0.5 font-semibold text-slate-900">{owner.alamat || "-"}</div>
          </div>
        </div>
      </div>

      {/* Card 2: Detail Kontrak PKS */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-4 flex items-center gap-2 border-b border-slate-100 pb-3 text-sm font-bold text-slate-900">
          <FileSignature className="h-4 w-4 text-[#D49700]" />
          Detail Kontrak Kerja Sama (PKS)
        </h2>
        <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Contract ID</div>
            <div className="mt-0.5 font-mono font-semibold text-slate-900">
              {owner.contractId || owner.id}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Jenis Kerjasama &amp; Referal</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {owner.jenisKerjasama || "-"}
            </div>
            <div className="text-[11px] text-slate-500">
              Referal: {owner.referalOwner || "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Periode PKS</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {owner.tanggalMulaiPks ? formatIndonesianDate(owner.tanggalMulaiPks) : "-"} s.d.{" "}
              {owner.tanggalSelesaiPks
                ? formatIndonesianDate(owner.tanggalSelesaiPks)
                : "-"}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Durasi &amp; Lama Kontrak</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {owner.masaKerjaSama || "-"} Bulan ({owner.lamaKontrak || "-"})
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Harga Sewa</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              Rp {parseMoney(owner.hargaSewa).toLocaleString("id-ID")}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">IPL &amp; SFP</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              IPL Rp {parseMoney(owner.ipl).toLocaleString("id-ID")}
            </div>
            <div className="text-[11px] text-slate-500">
              SFP: Rp {parseMoney(owner.sfp).toLocaleString("id-ID")}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">% Fee &amp; Fee Management</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              {owner.persenFee || "-"} • Rp{" "}
              {parseMoney(owner.feeManagement).toLocaleString("id-ID")}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Nilai DSP (Deal Owner)</div>
            <div className="mt-0.5 font-semibold text-slate-900">
              Rp {parseMoney(owner.dealOwner).toLocaleString("id-ID")}
            </div>
          </div>
        </div>
      </div>

      {/* Card 3: Unit & Penghuni Aktif */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Users className="h-4 w-4 text-[#D49700]" />
            Unit Dimiliki &amp; Penghuni Saat Ini (Tenant Aktif)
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
            {activeTenant && (
              <Link
                href={`/master-data/tenant/detail?id=${activeTenant.id}`}
                className="text-xs font-semibold text-slate-600 hover:text-[#D49700]"
              >
                Lihat Detail Tenant →
              </Link>
            )}
          </div>
        </div>

        {activeTenant ? (
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Nama Tenant</div>
              <div className="mt-0.5 font-semibold text-slate-900">{activeTenant.nama}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">No HP / WA Tenant</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {activeTenant.noWhatsapp || "-"}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Sampai Kapan Sewanya</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {activeTenant.tanggalMulaiKontrak
                  ? formatIndonesianDate(activeTenant.tanggalMulaiKontrak)
                  : "-"}{" "}
                s.d.{" "}
                {activeTenant.tanggalSelesaiKontrak
                  ? formatIndonesianDate(activeTenant.tanggalSelesaiKontrak)
                  : "-"}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Harga Sewa / Bulan</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                Rp {parseMoney(activeTenant.hargaSewa).toLocaleString("id-ID")} (
                {activeTenant.status})
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-xs font-medium text-emerald-800">
            Unit milik owner ini sedang kosong / tersedia untuk disewakan.
          </div>
        )}
      </div>
    </div>
  );
}

export default function MasterOwnerDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Memuat detail owner...
        </div>
      }
    >
      <OwnerDetailContent />
    </Suspense>
  );
}
