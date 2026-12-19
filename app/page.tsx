"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  CalendarCheck,
  ClipboardList,
  Package,
  PlusCircle,
  Receipt,
  UserCheck,
  Wrench,
} from "lucide-react";
import { useShowUnits } from "@/lib/show-unit-store";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import { useFinance } from "@/lib/finance-store";
import { useWorkOrders } from "@/lib/maintenance-store";
import { useAdditionalRequests } from "@/lib/additional-store";
import { useMaterials } from "@/lib/material-store";
import { formatIndonesianDate, getPicLabel } from "@/lib/types";

function formatRp(n: number): string {
  return "Rp " + Math.round(n || 0).toLocaleString("id-ID");
}

export default function DashboardPage() {
  const { requests } = useShowUnits();
  const { surveys } = useOwnerShowUnits();
  const { invoices } = useFinance();
  const { workOrders } = useWorkOrders();
  const { items: additionalItems } = useAdditionalRequests();
  const { stocks } = useMaterials();

  // 1. Req Show Unit Tenant yang akan datang
  const upcomingTenantShow = requests.filter((r) => r.status === "Terjadwal");

  // 2. Penagihan ke Tenant yang telat / belum lunas
  const overdueInvoices = invoices.filter(
    (inv) => inv.status === "Overdue" || inv.status === "Partial" || inv.status === "Unpaid"
  );

  // 3. Jadwal Show Unit Owner
  const upcomingOwnerShow = surveys.filter((s) => s.status === "Terjadwal");

  // 4. Work Order aktif / hari ini
  const activeWorkOrders = workOrders.filter(
    (w) => w.statusPekerjaan !== "Selesai" && w.statusPekerjaan !== "Batal"
  );

  // 5. List Request (Additional & Parkir) yang diproses / aktif
  const activeRequests = additionalItems.filter((i) => i.status === "Diproses");

  // 6. Stok material di bawah / sama dengan 2
  const criticalStocks = stocks.filter((s) => s.stok <= 2);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            Dashboard Operasional
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Fokus pada agenda penting hari ini: show unit, penagihan telat, work order, request, dan stok kritis.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/maintenance/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Wrench className="w-4 h-4 text-[#EA580C]" />
            Buat Work Order
          </Link>
          <Link
            href="/show-unit/create"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#EA580C] hover:bg-[#C2410C] text-white text-[13px] font-semibold transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            Create Show Unit
          </Link>
        </div>
      </div>

      {/* 6 Quick Priority Counters */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
        <Link
          href="/show-unit"
          className="rounded-xl border border-slate-200 bg-white p-4 hover:border-[#EA580C]/50 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500">Show Unit Tenant</span>
            <CalendarCheck className="w-4 h-4 text-[#EA580C]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {upcomingTenantShow.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">Akan datang</div>
        </Link>

        <Link
          href="/finance/invoices"
          className="rounded-xl border border-slate-200 bg-white p-4 hover:border-rose-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500">Tagihan Telat</span>
            <Receipt className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-rose-600">
            {overdueInvoices.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">Perlu ditagih</div>
        </Link>

        <Link
          href="/owner-show-unit"
          className="rounded-xl border border-slate-200 bg-white p-4 hover:border-blue-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500">Show Unit Owner</span>
            <UserCheck className="w-4 h-4 text-blue-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {upcomingOwnerShow.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">Terjadwal</div>
        </Link>

        <Link
          href="/maintenance"
          className="rounded-xl border border-slate-200 bg-white p-4 hover:border-amber-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500">Work Order</span>
            <Wrench className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {activeWorkOrders.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">Aktif / Berjalan</div>
        </Link>

        <Link
          href="/additional-request"
          className="rounded-xl border border-slate-200 bg-white p-4 hover:border-sky-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500">List Request</span>
            <ClipboardList className="w-4 h-4 text-sky-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {activeRequests.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">Diproses</div>
        </Link>

        <Link
          href="/material/stock"
          className="rounded-xl border border-slate-200 bg-white p-4 hover:border-rose-300 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold text-slate-500">Stok &le; 2</span>
            <Package className="w-4 h-4 text-rose-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-rose-600">
            {criticalStocks.length}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-400">Perlu restock</div>
        </Link>
      </div>

      {/* 6 Focused Operational Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 1. Req Show Unit Tenant yang Akan Datang */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-[#EA580C]" />
              <h2 className="text-sm font-bold text-slate-900">
                Req Show Unit Tenant Akan Datang
              </h2>
            </div>
            <Link
              href="/show-unit"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingTenantShow.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                Tidak ada jadwal show unit tenant yang akan datang.
              </p>
            ) : (
              upcomingTenantShow.slice(0, 4).map((item) => (
                <Link
                  key={item.id}
                  href={`/show-unit/edit?id=${encodeURIComponent(item.id)}`}
                  className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {item.nama}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {item.kodeProperty} • {item.typeUnit || "-"} • PIC:{" "}
                      {getPicLabel(item.kodePic)}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-semibold text-[#EA580C]">
                      {formatIndonesianDate(item.tanggalShowUnit)}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {item.jamShowUnit} WIB
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* 2. Penagihan ke Tenant yang Telat */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Receipt className="w-4 h-4 text-rose-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Penagihan Tenant Telat / Belum Lunas
              </h2>
            </div>
            <Link
              href="/finance/invoices"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {overdueInvoices.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                Semua tagihan tenant sudah lunas.
              </p>
            ) : (
              overdueInvoices.slice(0, 4).map((inv) => {
                const sisa = Math.max(0, inv.jumlahTagihan - inv.terbayar);
                return (
                  <Link
                    key={inv.id}
                    href={`/finance/invoices/edit?id=${encodeURIComponent(inv.id)}`}
                    className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">
                        {inv.namaPenyewa}
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        {inv.kodeProperty} • {inv.nomorProperty} • JT{" "}
                        {formatIndonesianDate(inv.jatuhTempo)}
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-bold text-rose-600">
                        {formatRp(sisa)}
                      </div>
                      <span className="inline-block rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                        {inv.status}
                      </span>
                    </div>
                  </Link>
                );
              })
            )}
          </div>
        </div>

        {/* 3. Jadwal Show Unit Owner */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-blue-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Jadwal Show Unit Owner
              </h2>
            </div>
            <Link
              href="/owner-show-unit"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {upcomingOwnerShow.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                Tidak ada jadwal survey show unit owner yang terjadwal.
              </p>
            ) : (
              upcomingOwnerShow.slice(0, 4).map((s) => (
                <Link
                  key={s.id}
                  href={`/owner-show-unit/edit?id=${encodeURIComponent(s.id)}`}
                  className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {s.namaPemilik}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {s.kodeProperty} • {s.noUnit} • PIC {s.picSurvey}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-semibold text-blue-600">
                      {formatIndonesianDate(s.tanggalSurvey)}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {s.jamSurvey || "--:--"} WIB
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* 4. Work Order Per Hari Ini / Aktif */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-amber-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Work Order Aktif / Hari Ini
              </h2>
            </div>
            <Link
              href="/maintenance"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {activeWorkOrders.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                Tidak ada work order aktif saat ini.
              </p>
            ) : (
              activeWorkOrders.slice(0, 4).map((wo) => (
                <Link
                  key={wo.id}
                  href={`/maintenance/work-order?id=${encodeURIComponent(wo.id)}`}
                  className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {wo.pekerjaan}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                      {wo.kodeProperty} • {wo.nomorProperty} • {wo.namaPetugas}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                      {wo.statusPekerjaan}
                    </span>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {formatIndonesianDate(wo.tanggalPengerjaan)}
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* 5. List Request (Additional & Parkir) */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-sky-600" />
              <h2 className="text-sm font-bold text-slate-900">
                List Request Diproses
              </h2>
            </div>
            <Link
              href="/additional-request"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Lihat Semua <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {activeRequests.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                Tidak ada request tambahan yang menunggu diproses.
              </p>
            ) : (
              activeRequests.slice(0, 4).map((req) => (
                <Link
                  key={req.id}
                  href="/additional-request"
                  className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {req.jenisRequest || "Member Parkir"} — {req.nama}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {req.noUnit} • {req.tagihKe || req.jenisKendaraan}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-bold text-slate-900">
                      Rp {req.biaya}
                    </div>
                    <span className="inline-block rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-700">
                      {req.status}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>

        {/* 6. Stok Material di Bawah 2 */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              <h2 className="text-sm font-bold text-slate-900">
                Stok Material Menipis (Stok &le; 2)
              </h2>
            </div>
            <Link
              href="/material/stock"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Cek Gudang <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {criticalStocks.length === 0 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                Semua stok material gudang dalam kondisi aman (&gt; 2).
              </p>
            ) : (
              criticalStocks.slice(0, 4).map((st) => (
                <Link
                  key={st.id}
                  href="/material/stock"
                  className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {st.namaMaterial}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {st.kodeMaterial} • {st.kategori}
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-flex rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-bold text-rose-700">
                      Sisa {st.stok} {st.satuan}
                    </span>
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
