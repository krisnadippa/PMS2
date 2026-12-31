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
} from "lucide-react";
import { useAdmissions } from "@/lib/admission-store";
import { syncAllMasterStores } from "@/lib/master-sync";
import {
  AdmissionStatus,
  formatIndonesianDate,
  getPropertyLabel,
} from "@/lib/types";

const STATUS_TABS: ("Semua" | AdmissionStatus)[] = [
  "Semua",
  "Draft",
  "Menunggu TTD",
  "Aktif",
  "Selesai",
];

const STATUS_BADGE: Record<AdmissionStatus, string> = {
  Draft: "bg-slate-100 text-slate-700 border-slate-200",
  "Menunggu TTD": "bg-amber-50 text-amber-700 border-amber-200",
  Aktif: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Selesai: "bg-sky-50 text-sky-700 border-sky-200",
};

function AdmissionBanner() {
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
              ? "Perubahan Tenant Admission berhasil disimpan"
              : "Tenant Admission berhasil dibuat"}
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

export default function AdmissionListPage() {
  const dialog = useDialog();
  const { admissions, updateAdmissionStatus, deleteAdmission } =
    useAdmissions();

  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("Semua");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return admissions.filter((item) => {
      const matchesStatus =
        statusFilter === "Semua" || item.status === statusFilter;
      const matchesSearch =
        !q ||
        item.nama.toLowerCase().includes(q) ||
        item.noWhatsapp.toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q) ||
        item.contractNumber.toLowerCase().includes(q) ||
        item.nomorProperty.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [admissions, searchQuery, statusFilter]);

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <AdmissionBanner />
      </Suspense>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            List Tenant Admission
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Daftar tenant deal, kontrak sewa, deposit, dan kelengkapan dokumen.
          </p>
        </div>

        <Link
          href="/admission/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5B417] hover:bg-[#E0A312] text-[#18181B] text-[13px] font-semibold transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Create Admission
        </Link>
      </div>

      {/* Filter Tabs & Search */}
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
                    ? "bg-[#E0A312] text-white font-semibold"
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
            placeholder="Cari kode, nama, no kontrak, unit..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#F5B417] focus:outline-none focus:ring-2 focus:ring-amber-100"
          />
        </div>
      </div>

      {/* Table Card */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-5">Kode & Kontrak</th>
                <th className="py-3.5 px-4">Tenant</th>
                <th className="py-3.5 px-4">Property & Unit</th>
                <th className="py-3.5 px-4">Periode Kontrak</th>
                <th className="py-3.5 px-4">Harga & Deposit</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="py-14 text-center text-xs text-slate-400"
                  >
                    Belum ada data Tenant Admission.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    {/* Kode & Kontrak */}
                    <td className="py-4 px-5 align-top whitespace-nowrap">
                      <div className="font-mono text-xs font-semibold text-slate-800">
                        {item.id}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        SPS - {item.contractNumber}
                      </div>
                    </td>

                    {/* Tenant */}
                    <td className="py-4 px-4 align-top">
                      <div className="font-semibold text-slate-900">
                        {item.nama}
                      </div>
                      <a
                        href={formatWaHref(item.noWhatsapp)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-[#D49700] hover:underline mt-0.5"
                      >
                        <Phone className="w-3 h-3" />
                        {item.noWhatsapp}
                      </a>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {item.idType}: {item.noId}
                      </div>
                    </td>

                    {/* Property & Unit */}
                    <td className="py-4 px-4 align-top">
                      <div className="font-medium text-slate-800">
                        {getPropertyLabel(item.kodeProperty)}
                      </div>
                      <div className="text-xs font-semibold text-[#D49700] mt-0.5">
                        Unit: {item.nomorProperty}
                      </div>
                    </td>

                    {/* Periode Kontrak */}
                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <div className="text-xs font-medium text-slate-800">
                        {formatIndonesianDate(item.tanggalMulaiKontrak)} —{" "}
                        {formatIndonesianDate(item.tanggalSelesaiKontrak)}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {item.masaSewa} Bulan (Bayar per {item.periodePembayaran}{" "}
                        Bln)
                      </div>
                    </td>

                    {/* Harga & Deposit */}
                    <td className="py-4 px-4 align-top whitespace-nowrap">
                      <div className="text-xs font-semibold text-slate-900">
                        Sewa: Rp {item.hargaSewa}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Deposit: Rp {item.depositSewa}
                        {item.lunasDiAwal ? " (Lunas)" : ""}
                      </div>
                    </td>

                    {/* Status */}
                    <td className="py-4 px-4 align-top">
                      <div className="flex flex-col gap-1.5 items-start">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                            STATUS_BADGE[item.status]
                          }`}
                        >
                          {item.status}
                        </span>
                        <select
                          aria-label={`Ubah status ${item.nama}`}
                          value={item.status}
                          onChange={(e) => {
                            updateAdmissionStatus(
                              item.id,
                              e.target.value as AdmissionStatus
                            );
                            syncAllMasterStores();
                          }}
                          className="text-[11px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-600 focus:border-[#F5B417] focus:outline-none"
                        >
                          {(
                            ["Draft", "Menunggu TTD", "Aktif", "Selesai"] as const
                          ).map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>

                    {/* Aksi: Edit & Hapus */}
                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admission/edit?id=${encodeURIComponent(
                            item.id
                          )}`}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#D49700] hover:border-amber-200 transition-colors"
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
                  deleteAdmission(item.id);
                  syncAllMasterStores();
                }
              }}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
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
