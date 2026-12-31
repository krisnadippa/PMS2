"use client";

import { useDialog } from "@/components/confirm-dialog";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  Pencil,
  Trash2,
  CheckCircle2,
  X,
  PlusCircle,
} from "lucide-react";
import { useMaterials } from "@/lib/material-store";

function VendorBanner() {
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
              ? "Data vendor berhasil diperbarui"
              : "Vendor baru berhasil ditambahkan"}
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

export default function VendorListPage() {
  const dialog = useDialog();
  const { vendors, deleteVendor } = useMaterials();
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return vendors.filter(
      (v) =>
        !q ||
        v.id.toLowerCase().includes(q) ||
        v.namaVendor.toLowerCase().includes(q) ||
        v.kategori.toLowerCase().includes(q) ||
        v.noRekening.toLowerCase().includes(q)
    );
  }, [vendors, searchQuery]);

  return (
    <div className="space-y-5">
      <Suspense fallback={null}>
        <VendorBanner />
      </Suspense>

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            List Vendor
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Daftar supplier & vendor material beserta informasi rekening
            pembayaran.
          </p>
        </div>

        <Link
          href="/material/vendors/create"
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5B417] hover:bg-[#E0A312] text-[#18181B] text-[13px] font-semibold transition-colors"
        >
          <PlusCircle className="w-4 h-4" />
          Create Vendor
        </Link>
      </div>

      {/* Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2.5 flex items-center justify-between gap-3">
        <div className="px-2 text-xs font-semibold text-slate-500">
          Total Vendor: <span className="text-slate-900">{vendors.length}</span>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama vendor, kategori, no rekening..."
            className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:border-[#F5B417] focus:outline-none focus:ring-2 focus:ring-amber-100"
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
                <th className="py-3.5 px-4">Nama Vendor & Kategori</th>
                <th className="py-3.5 px-4">Kontak & Alamat</th>
                <th className="py-3.5 px-4">Rekening Bank</th>
                <th className="py-3.5 px-5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="py-14 text-center text-xs text-slate-400"
                  >
                    Belum ada data vendor.
                  </td>
                </tr>
              ) : (
                filtered.map((vendor) => (
                  <tr
                    key={vendor.id}
                    className="hover:bg-slate-50/70 transition-colors"
                  >
                    <td className="py-4 px-5 align-top whitespace-nowrap font-mono text-xs font-semibold text-slate-700">
                      {vendor.id}
                    </td>

                    <td className="py-4 px-4 align-top">
                      <div className="font-semibold text-slate-900">
                        {vendor.namaVendor}
                      </div>
                      <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700">
                        {vendor.kategori || "Umum"}
                      </span>
                    </td>

                    <td className="py-4 px-4 align-top">
                      <div className="text-xs font-medium text-slate-800">
                        {vendor.noTelepon || "No. Telp belum diisi"}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {vendor.email || "-"}
                      </div>
                      {vendor.alamat && (
                        <div className="text-[11px] text-slate-400 mt-0.5 max-w-xs truncate">
                          {vendor.alamat}
                        </div>
                      )}
                    </td>

                    <td className="py-4 px-4 align-top">
                      {vendor.noRekening ? (
                        <>
                          <div className="text-xs font-bold text-slate-900">
                            {vendor.namaBank} —{" "}
                            <span className="font-mono">
                              {vendor.noRekening}
                            </span>
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            a.n. {vendor.atasNamaRekening || vendor.namaVendor}
                          </div>
                        </>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-medium bg-amber-50 text-amber-700 border border-amber-200">
                          Rekening belum dilengkapi
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-5 align-top text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/material/vendors/edit?id=${encodeURIComponent(
                            vendor.id
                          )}`}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-[#D49700] transition-colors"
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
                  deleteVendor(vendor.id);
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
