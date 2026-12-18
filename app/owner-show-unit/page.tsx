"use client";

import { useDialog } from "@/components/confirm-dialog";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  FileSignature,
  Pencil,
  Phone,
  PlusCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import {
  OWNER_SURVEY_PICS,
  OwnerSurveyStatus,
  formatIndonesianDate,
  getPropertyLabel,
} from "@/lib/types";

const STATUS_BADGE: Record<OwnerSurveyStatus, string> = {
  Terjadwal: "bg-amber-50 text-amber-700 border-amber-200",
  Selesai: "bg-sky-50 text-sky-700 border-sky-200",
  Deal: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Batal: "bg-rose-50 text-rose-700 border-rose-200",
};

function OwnerSurveyBanner() {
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
              ? "Perubahan Survey Owner berhasil disimpan"
              : "Request Survey Owner berhasil dibuat"}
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

export default function OwnerShowUnitListPage() {
  const dialog = useDialog();
  const { surveys, deleteSurvey, updateSurveyStatus } = useOwnerShowUnits();
  const [statusFilter, setStatusFilter] = useState<string>("Semua");
  const [searchQuery, setSearchQuery] = useState("");

  const q = searchQuery.trim().toLowerCase();
  const filtered = surveys.filter((s) => {
    const matchesTab = statusFilter === "Semua" || s.status === statusFilter;
    const matchesSearch =
      !q ||
      s.id.toLowerCase().includes(q) ||
      s.namaPemilik.toLowerCase().includes(q) ||
      s.noUnit.toLowerCase().includes(q) ||
      s.kodeProperty.toLowerCase().includes(q);
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <OwnerSurveyBanner />
      </Suspense>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            List Owner Show Unit
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Daftar jadwal survey & standardisasi unit milik owner.
          </p>
        </div>

        <Link
          href="/owner-show-unit/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-[13px] font-semibold transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Create Show Unit
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1 flex-wrap">
          {(["Semua", "Terjadwal", "Selesai", "Deal", "Batal"] as const).map(
            (tab) => {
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
            }
          )}
        </div>

        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kode, nama pemilik, unit..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100"
          />
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-5">Kode</th>
                <th className="py-3.5 px-4">Pemilik Unit</th>
                <th className="py-3.5 px-4">Property & Unit</th>
                <th className="py-3.5 px-4">Jadwal Survey</th>
                <th className="py-3.5 px-4">PIC Survey</th>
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
                    Belum ada data Owner Show Unit.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const pic = OWNER_SURVEY_PICS.find(
                    (p) => p.code === item.picSurvey
                  );
                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/70 transition-colors"
                    >
                      <td className="py-3.5 px-5 font-mono text-xs font-semibold text-slate-800 whitespace-nowrap">
                        {item.id}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-900">
                          {item.namaPemilik}
                        </div>
                        {item.noWhatsapp && (
                          <a
                            href={formatWaHref(item.noWhatsapp)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#EA580C] hover:underline mt-0.5"
                          >
                            <Phone className="w-3 h-3" />
                            {item.noWhatsapp}
                          </a>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-medium text-slate-800">
                          {getPropertyLabel(item.kodeProperty)}
                        </div>
                        <div className="text-xs font-semibold text-[#EA580C]">
                          {item.noUnit}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="text-xs font-medium text-slate-800">
                          {item.tanggalSurvey
                            ? formatIndonesianDate(item.tanggalSurvey)
                            : "-"}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {item.jamSurvey ? `${item.jamSurvey} WIB` : "-"}
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-xs text-slate-700">
                        <span className="font-semibold">{item.picSurvey}</span>
                        {pic ? ` — ${pic.name}` : ""}
                      </td>

                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                            STATUS_BADGE[item.status]
                          }`}
                        >
                          {item.status}
                        </span>
                        <select
                          aria-label={`Ubah status ${item.namaPemilik}`}
                          value={item.status}
                          onChange={(e) =>
                            updateSurveyStatus(
                              item.id,
                              e.target.value as OwnerSurveyStatus
                            )
                          }
                          className="mt-1.5 block text-[11px] rounded-lg border border-slate-200 bg-white px-2 py-1 text-slate-600 focus:border-[#EA580C] focus:outline-none"
                        >
                          <option value="Terjadwal">Terjadwal</option>
                          <option value="Selesai">Selesai</option>
                          <option value="Deal">Deal</option>
                          <option value="Batal">Batal</option>
                        </select>
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/owner-admission/create?surveyId=${encodeURIComponent(
                              item.id
                            )}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-orange-200 bg-[#FFF7ED] text-xs font-semibold text-[#EA580C] hover:bg-orange-100/80 transition-colors"
                          >
                            <FileSignature className="w-3.5 h-3.5" />
                            Admission
                          </Link>
                          <Link
                            href={`/owner-show-unit/edit?id=${encodeURIComponent(
                              item.id
                            )}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#EA580C] transition-colors"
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
                  deleteSurvey(item.id);
                }
              }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-rose-600 hover:bg-rose-50 hover:border-rose-200 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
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
    </div>
  );
}
