"use client";

import { useDialog } from "@/components/confirm-dialog";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Edit3,
  FileCheck2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import {
  OwnerAdmissionStatus,
  formatIndonesianDate,
} from "@/lib/types";

const STATUS_TABS: ("Semua" | OwnerAdmissionStatus)[] = [
  "Semua",
  "Draft",
  "Menunggu PKS",
  "Aktif",
  "Selesai",
];

const STATUS_BADGE: Record<OwnerAdmissionStatus, string> = {
  Draft: "bg-slate-100 text-slate-700 border-slate-200",
  "Menunggu PKS": "bg-amber-50 text-amber-700 border-amber-200",
  Aktif: "bg-emerald-50 text-emerald-700 border-emerald-200",
  Selesai: "bg-blue-50 text-blue-700 border-blue-200",
};

export default function OwnerAdmissionListPage() {
  const dialog = useDialog();
  const { admissions, updateOwnerAdmissionStatus, deleteOwnerAdmission } =
    useOwnerShowUnits();

  const [activeTab, setActiveTab] = useState<"Semua" | OwnerAdmissionStatus>("Semua");
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const q = search.trim().toLowerCase();
  const filtered = admissions.filter((item) => {
    const matchTab = activeTab === "Semua" || item.status === activeTab;
    if (!matchTab) return false;
    if (!q) return true;
    return (
      item.namaPemilik.toLowerCase().includes(q) ||
      item.kodeProperty.toLowerCase().includes(q) ||
      item.noUnit.toLowerCase().includes(q) ||
      item.noWhatsapp.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q)
    );
  });

  const handleCopyRekening = (id: string, noRek: string) => {
    if (!noRek) return;
    navigator.clipboard?.writeText(noRek);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">List Owner Admission</h1>
          <p className="text-xs text-slate-500">
            Daftar pemilik unit yang sudah deal survey, kelengkapan PKS, rekening DSP, dan dokumentasi awal unit.
          </p>
        </div>

        <Link
          href="/owner-admission/create"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B417] px-4 text-sm font-semibold text-[#18181B] transition-colors hover:bg-[#E0A312]"
        >
          <Plus className="h-4 w-4" />
          Create Owner Admission
        </Link>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-wrap items-center gap-1.5">
          {STATUS_TABS.map((tab) => {
            const count =
              tab === "Semua"
                ? admissions.length
                : admissions.filter((a) => a.status === tab).length;
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-amber-50 text-[#B47B00] ring-1 ring-[#F5B417]/30"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                    active ? "bg-[#F5B417] text-[#18181B]" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {count}
                </span>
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
            placeholder="Cari nama owner, properti, unit..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#F5B417]"
          />
        </div>
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Owner &amp; Kontak</th>
                <th className="px-4 py-3">Property / Unit</th>
                <th className="px-4 py-3">Periode PKS</th>
                <th className="px-4 py-3">Deal Owner</th>
                <th className="px-4 py-3">Rekening DSP</th>
                <th className="px-4 py-3">Dokumen</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-500">
                    Belum ada data Owner Admission yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const unitPhotosCount = item.unitPhotos.filter(Boolean).length;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{item.namaPemilik}</div>
                        {(!item.noKtp || !item.noRekening || !item.tanggalMulaiPks) && (
                          <span className="mt-1 inline-flex rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                            Data belum lengkap
                          </span>
                        )}
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {item.noWhatsapp} • {item.id}
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                          {item.kodeProperty}
                        </span>
                        <div className="mt-1 font-medium text-slate-800">{item.noUnit}</div>
                      </td>

                      <td className="px-4 py-3.5 text-slate-700">
                        <div>{formatIndonesianDate(item.tanggalMulaiPks)}</div>
                        <div className="text-[11px] text-slate-400">
                          s.d. {formatIndonesianDate(item.tanggalSelesaiPks)} ({item.masaKerjaSama}{" "}
                          bln)
                        </div>
                      </td>

                      <td className="px-4 py-3.5 font-semibold text-slate-900">
                        Rp {Number(String(item.dealOwner || "0").replace(/\D/g, "")).toLocaleString("id-ID")}
                        <span className="block text-[10px] font-normal text-slate-400">
                          / bulan
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <div className="font-medium text-slate-800">{item.namaBank}</div>
                        {item.noRekening ? (
                          <button
                            type="button"
                            onClick={() => handleCopyRekening(item.id, item.noRekening)}
                            className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-[#D49700]"
                            title="Salin nomor rekening"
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

                      <td className="px-4 py-3.5">
                        <div className="flex flex-col gap-1 text-[11px]">
                          <span
                            className={`inline-flex items-center gap-1 ${
                              item.ktpOwnerPhoto ? "text-emerald-700" : "text-slate-400"
                            }`}
                          >
                            <FileCheck2 className="h-3 w-3" />
                            KTP: {item.ktpOwnerPhoto ? "Ada" : "Belum"}
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              item.pksSignedFile ? "text-emerald-700" : "text-slate-400"
                            }`}
                          >
                            <FileCheck2 className="h-3 w-3" />
                            PKS: {item.pksSignedFile ? "Signed" : "Belum"} ({unitPhotosCount}/3 foto)
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <select
                          value={item.status}
                          onChange={(e) =>
                            updateOwnerAdmissionStatus(
                              item.id,
                              e.target.value as OwnerAdmissionStatus
                            )
                          }
                          className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold outline-none ${
                            STATUS_BADGE[item.status]
                          }`}
                        >
                          <option value="Draft">Draft</option>
                          <option value="Menunggu PKS">Menunggu PKS</option>
                          <option value="Aktif">Aktif</option>
                          <option value="Selesai">Selesai</option>
                        </select>
                      </td>

                      <td className="px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <Link
                            href={`/owner-admission/edit?id=${item.id}`}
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
                    message: `Hapus data Owner Admission untuk ${item.namaPemilik}?`,
                    confirmText: "Ya, Hapus",
                    variant: "danger",
                  })
                ) {
                  deleteOwnerAdmission(item.id);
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
    </div>
  );
}
