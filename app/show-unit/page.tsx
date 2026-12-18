"use client";

import { useDialog } from "@/components/confirm-dialog";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  PlusCircle,
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  Phone,
  FileSignature,
} from "lucide-react";
import { useShowUnits } from "@/lib/show-unit-store";
import {
  ShowUnitStatus,
  formatIndonesianDate,
  getPicLabel,
  getPropertyLabel,
} from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";

const STATUS_TABS: ("Semua" | ShowUnitStatus)[] = [
  "Semua",
  "Terjadwal",
  "Selesai",
  "Deal",
  "Dibatalkan",
];

const STATUS_OPTIONS: ShowUnitStatus[] = [
  "Terjadwal",
  "Selesai",
  "Deal",
  "Dibatalkan",
];

function CreatedBanner() {
  const searchParams = useSearchParams();
  const createdId = searchParams.get("created");
  const updatedId = searchParams.get("updated");
  const [dismissed, setDismissed] = useState(false);

  const activeId = createdId || updatedId;
  if (!activeId || dismissed) return null;

  return (
    <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 text-sm text-[#065F46]">
        <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />
        <span>
          <span className="font-semibold">
            {updatedId
              ? "Perubahan Show Unit berhasil disimpan"
              : "Request Show Unit berhasil disimpan"}
          </span>{" "}
          (<span className="font-mono font-semibold">{activeId}</span>).
        </span>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        className="p-1 rounded-lg text-[#059669] hover:bg-emerald-100 transition-colors"
        aria-label="Tutup notifikasi"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function formatWaHref(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) return `https://wa.me/62${digits.slice(1)}`;
  return `https://wa.me/${digits}`;
}

export default function ShowUnitListPage() {
  const dialog = useDialog();
  const { requests, updateStatus, deleteRequest } = useShowUnits();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("Semua");

  const filteredRequests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return requests.filter((item) => {
      const matchesStatus =
        statusFilter === "Semua" || item.status === statusFilter;
      const matchesSearch =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.noWhatsapp.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.namaReferral.toLowerCase().includes(q) ||
        item.kodeProperty.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [requests, searchQuery, statusFilter]);

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <CreatedBanner />
      </Suspense>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            List Tenant Show Unit
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Kelola jadwal kunjungan calon tenant, PIC, dan hasil show unit
            apartemen.
          </p>
        </div>

        <Link
          href="/show-unit/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-[13px] font-semibold transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Create Show Unit
        </Link>
      </div>

      {/* Filter Tabs & Search Bar Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                  active
                    ? "bg-[#C2410C] text-white font-semibold"
                    : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 font-medium"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode, nama, no WA, property..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100"
          />
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-5">Kode</th>
                <th className="py-3.5 px-4">Calon Tenant</th>
                <th className="py-3.5 px-4">Property & Jadwal</th>
                <th className="py-3.5 px-4">PIC & Referral</th>
                <th className="py-3.5 px-4">Unit & Budget</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-14 text-center text-xs text-slate-400"
                  >
                    Belum ada data show unit yang sesuai.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    {/* Kode */}
                    <td className="py-4 px-5 align-top whitespace-nowrap">
                      <span className="font-mono text-xs font-semibold text-slate-700">
                        {item.id}
                      </span>
                    </td>

                    {/* Calon Tenant */}
                    <td className="py-4 px-4 align-top">
                      <div className="font-semibold text-slate-900">
                        {item.nama}
                      </div>
                      <a
                        href={formatWaHref(item.noWhatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#EA580C] hover:underline mt-0.5"
                      >
                        <Phone className="w-3 h-3" />
                        {item.noWhatsapp}
                      </a>
                    </td>

                    {/* Property & Jadwal */}
                    <td className="py-4 px-4 align-top">
                      <div className="font-medium text-slate-800">
                        {getPropertyLabel(item.kodeProperty)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {formatIndonesianDate(item.tanggalShowUnit)} •{" "}
                        {item.jamShowUnit} WIB
                      </div>
                      {item.rencanaCheckIn && (
                        <div className="text-[11px] text-slate-400 mt-0.5">
                          Check-in: {formatIndonesianDate(item.rencanaCheckIn)}
                        </div>
                      )}
                    </td>

                    {/* PIC & Referral */}
                    <td className="py-4 px-4 align-top">
                      <div className="text-xs font-medium text-slate-800">
                        {getPicLabel(item.kodePic)}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {item.referral || "Direct"}
                        {item.namaReferral ? ` (${item.namaReferral})` : ""}
                      </div>
                    </td>

                    {/* Unit & Budget */}
                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <div className="font-medium text-slate-800">
                        {item.typeUnit || "Fleksibel"}
                      </div>
                      <div className="text-xs font-semibold text-[#EA580C] mt-0.5">
                        {item.rangeBudget ? `Rp ${item.rangeBudget}` : "-"}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4 align-top">
                      <div className="flex flex-col gap-1.5 items-start">
                        <StatusBadge status={item.status} />
                        <select
                          aria-label={`Ubah status ${item.nama}`}
                          value={item.status}
                          onChange={(e) =>
                            updateStatus(
                              item.id,
                              e.target.value as ShowUnitStatus
                            )
                          }
                          className="text-[11px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-600 focus:border-[#EA580C] focus:outline-none"
                        >
                          {STATUS_OPTIONS.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    {/* Aksi: Admission, Edit & Hapus */}
                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admission/create?showUnitId=${encodeURIComponent(
                            item.id
                          )}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-orange-200 bg-[#FFF7ED] text-xs font-semibold text-[#EA580C] hover:bg-orange-100/80 transition-colors"
                          title="Proses ke Tenant Admission"
                        >
                          <FileSignature className="w-3.5 h-3.5" />
                          Admission
                        </Link>
                        <Link
                          href={`/show-unit/edit?id=${encodeURIComponent(
                            item.id
                          )}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#EA580C] hover:border-orange-200 transition-colors"
                          title="Edit Show Unit"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={async () => {
                if (
                  await dialog.confirm({
                    title: "Hapus data ini?",
                    message: "Data akan dihapus permanen dan tidak bisa dikembalikan.",
                    confirmText: "Ya, Hapus",
                    variant: "danger",
                  })
                ) {
                  deleteRequest(item.id);
                }
              }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
