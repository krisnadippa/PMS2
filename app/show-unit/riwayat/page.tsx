"use client";

import { useState } from "react";
import {
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Printer,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { useShowUnits } from "@/lib/show-unit-store";
import { usePdfPreview } from "@/components/pdf-preview-modal";
import { CalendarFilter } from "@/components/calendar-filter";
import { buildPdfHtml, escapePdfHtml } from "@/lib/pdf-template";
import {
  ShowUnitRequest,
  formatIndonesianDate,
  getPicLabel,
  getPropertyLabel,
} from "@/lib/types";

export default function TenantRiwayatShowUnitPage() {
  const { requests } = useShowUnits();
  const { openPdfPreview } = usePdfPreview();

  const [statusFilter, setStatusFilter] = useState<"Semua" | "Selesai" | "Dibatalkan">("Semua");
  const [monthFilter, setMonthFilter] = useState<string>("Semua");
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<ShowUnitRequest | null>(null);
  const [enlargedPhoto, setEnlargedPhoto] = useState<string | null>(null);

  const historyItems = requests.filter(
    (r) => r.status === "Selesai" || r.status === "Dibatalkan"
  );

  const monthOptions = historyItems
    .map((r) => (r.tanggalShowUnit || "").slice(0, 7))
    .filter((m) => /^\d{4}-\d{2}$/.test(m));

  const q = search.trim().toLowerCase();
  const filtered = historyItems.filter((item) => {
    if (monthFilter !== "Semua" && (item.tanggalShowUnit || "").slice(0, 7) !== monthFilter) {
      return false;
    }
    if (statusFilter !== "Semua" && item.status !== statusFilter) return false;
    if (!q) return true;
    return (
      item.nama.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.kodeProperty.toLowerCase().includes(q) ||
      item.noWhatsapp.toLowerCase().includes(q)
    );
  });

  const selesaiCount = historyItems.filter((r) => r.status === "Selesai").length;
  const batalCount = historyItems.filter((r) => r.status === "Dibatalkan").length;

  const handlePrintPdf = (item: ShowUnitRequest) => {
    const entries = item.doneShowUnits || [];
    const totalPhotos = entries.reduce(
      (acc, e) => acc + e.photos.filter(Boolean).length,
      0
    );

    const photosHtml =
      totalPhotos === 0
        ? `<div class="empty-box">Tidak ada dokumentasi foto yang diunggah pada show unit ini.</div>`
        : entries
            .map((entry, idx) => {
              const validPhotos = entry.photos.filter(Boolean) as string[];
              if (validPhotos.length === 0) return "";
              return `
                <div class="unit-photo-block">
                  <div class="unit-photo-title">Unit #${idx + 1}: ${escapePdfHtml(
                    entry.unitNo || "Belum dipilih"
                  )} (${validPhotos.length} Foto)</div>
                  <div class="photo-grid">
                    ${validPhotos
                      .map(
                        (src, pIdx) => `
                        <div class="photo-card">
                          <img src="${src}" alt="Foto ${pIdx + 1}" />
                        </div>`
                      )
                      .join("")}
                  </div>
                </div>`;
            })
            .join("");

    const bodyHtml = `
      <table class="kv-table">
        <tr>
          <th>Nama Calon Tenant</th><td>${escapePdfHtml(item.nama)}</td>
          <th>No. WhatsApp</th><td>${escapePdfHtml(item.noWhatsapp || "-")}</td>
        </tr>
        <tr>
          <th>Tanggal Show Unit</th><td>${formatIndonesianDate(item.tanggalShowUnit)}</td>
          <th>Jam Show Unit</th><td>${escapePdfHtml(item.jamShowUnit || "-")} WIB</td>
        </tr>
        <tr>
          <th>Rencana Check-in</th><td>${formatIndonesianDate(item.rencanaCheckIn)}</td>
          <th>Properti</th><td>${escapePdfHtml(getPropertyLabel(item.kodeProperty))}</td>
        </tr>
        <tr>
          <th>PIC Show Unit</th><td>${escapePdfHtml(getPicLabel(item.kodePic))}</td>
          <th>Tipe &amp; Budget</th><td>${escapePdfHtml(item.typeUnit || "-")} • Rp ${escapePdfHtml(item.rangeBudget || "-")}</td>
        </tr>
        <tr>
          <th>Referral</th><td>${escapePdfHtml(item.referral || "-")}</td>
          <th>Nama Referral</th><td>${escapePdfHtml(item.namaReferral || "-")}</td>
        </tr>
        <tr>
          <th>Catatan Awal</th>
          <td colspan="3">${escapePdfHtml(item.catatanAwal || "-")}</td>
        </tr>
      </table>

      <div class="section-title">Dokumentasi Foto Hasil Show Unit</div>
      ${photosHtml}
    `;

    openPdfPreview({
      title: `Riwayat Show Unit — ${item.nama}`,
      subtitle: `${item.id} • ${getPropertyLabel(item.kodeProperty)}`,
      html: buildPdfHtml({
        docTitle: "Laporan Riwayat Tenant Show Unit",
        docSubtitle: "Arsip Pelaksanaan & Dokumentasi Show Unit Tenant",
        docCode: item.id,
        statusLabel: `Status: ${item.status}`,
        statusTone: item.status === "Selesai" ? "emerald" : "rose",
        bodyHtml,
      }),
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-slate-900">
          Riwayat Tenant Show Unit
        </h1>
        <p className="text-xs text-slate-500">
          Arsip show unit calon tenant yang sudah berstatus Selesai atau Batal (hanya lihat &amp; unduh laporan PDF).
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Riwayat</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-[#D49700]">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {historyItems.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">Selesai &amp; Batal</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Show Unit Selesai</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{selesaiCount}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Telah dilaksanakan</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Show Unit Batal</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-600">
              <XCircle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-rose-700">{batalCount}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Dibatalkan</div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-1.5">
          {(["Semua", "Selesai", "Dibatalkan"] as const).map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-amber-50 text-[#B47B00] ring-1 ring-[#F5B417]/30"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <CalendarFilter
            mode="month"
            value={monthFilter}
            onChange={setMonthFilter}
            highlightedValues={monthOptions}
          />
          <div className="relative flex-1 sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama tenant, ID, properti..."
              className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#F5B417]"
            />
          </div>
        </div>
      </div>

      {/* Read-only Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">ID &amp; Calon Tenant</th>
                <th className="px-4 py-3">Jadwal Show Unit</th>
                <th className="px-4 py-3">Properti &amp; Tipe</th>
                <th className="px-4 py-3">PIC</th>
                <th className="px-4 py-3">Dokumentasi</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                    Belum ada riwayat show unit berstatus Selesai atau Batal.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const photoCount = (item.doneShowUnits || []).reduce(
                    (acc, e) => acc + e.photos.filter(Boolean).length,
                    0
                  );
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <div className="font-mono text-[11px] font-semibold text-[#D49700]">
                          {item.id}
                        </div>
                        <div className="mt-0.5 font-semibold text-slate-900">
                          {item.nama}
                        </div>
                        <div className="text-[11px] text-slate-500">{item.noWhatsapp}</div>
                      </td>

                      <td className="px-4 py-3.5 text-slate-700">
                        <div className="font-medium">
                          {formatIndonesianDate(item.tanggalShowUnit)}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {item.jamShowUnit} WIB
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                          {item.kodeProperty}
                        </span>
                        <div className="mt-1 text-slate-700">
                          {item.typeUnit || "-"} • Rp {item.rangeBudget || "-"}
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-slate-700">
                        {getPicLabel(item.kodePic)}
                      </td>

                      <td className="px-4 py-3.5 text-slate-700">
                        {photoCount > 0 ? (
                          <span className="inline-flex rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">
                            {photoCount} Foto
                          </span>
                        ) : (
                          <span className="text-[11px] text-slate-400">Belum ada foto</span>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            item.status === "Selesai"
                              ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                              : "border-rose-200 bg-rose-50 text-rose-700"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setSelected(item)}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#F5B417] hover:text-[#D49700]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Lihat
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePrintPdf(item)}
                            title="Download / Cetak Laporan PDF"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-semibold text-red-700 hover:bg-red-100"
                          >
                            <FileText className="h-3.5 w-3.5" />
                            PDF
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

      {/* Read-only Detail Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-slate-200 bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#D49700]">
                    {selected.id}
                  </span>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                      selected.status === "Selesai"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                        : "border-rose-200 bg-rose-50 text-rose-700"
                    }`}
                  >
                    {selected.status}
                  </span>
                </div>
                <h2 className="mt-1 text-lg font-bold text-slate-900">
                  {selected.nama}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">No. WhatsApp</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.noWhatsapp}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Jadwal Show Unit</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {formatIndonesianDate(selected.tanggalShowUnit)} • {selected.jamShowUnit} WIB
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Rencana Check-in</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {formatIndonesianDate(selected.rencanaCheckIn)}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Properti</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {getPropertyLabel(selected.kodeProperty)}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">PIC Show Unit</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {getPicLabel(selected.kodePic)}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <div className="text-slate-500">Tipe &amp; Budget</div>
                <div className="mt-0.5 font-semibold text-slate-900">
                  {selected.typeUnit || "-"} • Rp {selected.rangeBudget || "-"}
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 sm:col-span-3">
                <div className="text-slate-500">
                  Referral: {selected.referral || "-"} ({selected.namaReferral || "-"})
                </div>
                <div className="mt-1 font-medium text-slate-800">
                  Catatan: {selected.catatanAwal || "-"}
                </div>
              </div>
            </div>

            <div className="mt-5">
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wide text-slate-500">
                Dokumentasi Foto Show Unit
              </h3>
              {(selected.doneShowUnits || []).every((e) =>
                e.photos.every((p) => !p)
              ) ? (
                <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50 p-6 text-center text-xs text-slate-400">
                  Tidak ada foto hasil show unit.
                </div>
              ) : (
                <div className="space-y-4">
                  {(selected.doneShowUnits || []).map((entry, idx) => {
                    const photos = entry.photos.filter(Boolean) as string[];
                    if (photos.length === 0) return null;
                    return (
                      <div
                        key={entry.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                      >
                        <div className="mb-2.5 text-xs font-bold text-slate-800">
                          Unit #{idx + 1}: {entry.unitNo || "Belum dipilih"}
                        </div>
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                          {photos.map((src, pIdx) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={pIdx}
                              src={src}
                              alt={`Foto Unit ${pIdx + 1}`}
                              onClick={() => setEnlargedPhoto(src)}
                              className="h-24 w-full cursor-zoom-in rounded-lg border border-slate-200 object-cover"
                            />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => handlePrintPdf(selected)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F5B417] px-4 text-xs font-semibold text-[#18181B] hover:bg-[#E0A312]"
              >
                <Printer className="h-3.5 w-3.5" />
                Download / Cetak PDF
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {enlargedPhoto && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/75 p-4"
          onClick={() => setEnlargedPhoto(null)}
        >
          <div
            className="relative max-w-3xl rounded-xl bg-white p-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setEnlargedPhoto(null)}
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/70 text-white hover:bg-slate-900"
            >
              <X className="h-4 w-4" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={enlargedPhoto}
              alt="Preview Foto"
              className="max-h-[82vh] w-auto rounded-lg object-contain"
            />
          </div>
        </div>
      )}
    </div>
  );
}
