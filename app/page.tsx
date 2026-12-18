"use client";

import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  Building2,
  Receipt,
  PlusCircle,
  ArrowRight,
  Phone,
  UserCheck,
} from "lucide-react";
import { useShowUnits } from "@/lib/show-unit-store";
import {
  PROPERTY_OPTIONS,
  formatIndonesianDate,
  getPicLabel,
  getPropertyLabel,
} from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";

export default function DashboardPage() {
  const { requests } = useShowUnits();

  const totalRequests = requests.length;
  const scheduledCount = requests.filter(
    (r) => r.status === "Terjadwal"
  ).length;
  const dealCount = requests.filter((r) => r.status === "Deal").length;

  const totalUnits = PROPERTY_OPTIONS.reduce((acc, p) => acc + p.totalUnits, 0);
  const occupiedUnits = PROPERTY_OPTIONS.reduce(
    (acc, p) => acc + p.occupiedUnits,
    0
  );
  const occupancyRate = Math.round((occupiedUnits / totalUnits) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            Dashboard
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Ringkasan operasional manajemen apartemen, jadwal show unit, dan
            penagihan.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/show-unit"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-[13px] font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            List Show Unit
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Show Unit
            </span>
            <div className="w-9 h-9 rounded-lg bg-[#FFFBEB] text-[#D97706] flex items-center justify-center">
              <CalendarCheck className="w-[18px] h-[18px]" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {totalRequests}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            <span className="font-semibold text-emerald-600">
              {dealCount} Deal
            </span>{" "}
            dari seluruh request
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Jadwal Terjadwal
            </span>
            <div className="w-9 h-9 rounded-lg bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
              <Clock className="w-[18px] h-[18px]" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {scheduledCount}
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Menunggu kunjungan calon tenant
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Okupansi Unit
            </span>
            <div className="w-9 h-9 rounded-lg bg-[#FFFBEB] text-[#D97706] flex items-center justify-center">
              <Building2 className="w-[18px] h-[18px]" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            {occupancyRate}%
          </div>
          <p className="mt-1 text-xs text-slate-500">
            <span className="font-semibold text-slate-700">
              {occupiedUnits}/{totalUnits}
            </span>{" "}
            unit terisi
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Tagihan Berjalan
            </span>
            <div className="w-9 h-9 rounded-lg bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
              <Receipt className="w-[18px] h-[18px]" />
            </div>
          </div>
          <div className="mt-3 text-2xl font-bold text-slate-900 tabular-nums">
            Rp 48.500.000
          </div>
          <p className="mt-1 text-xs text-slate-500">
            <span className="font-semibold text-[#EA580C]">6 Invoice</span>{" "}
            menunggu pembayaran
          </p>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Show Unit */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-[15px] font-bold text-slate-900">
                Request Show Unit Terbaru
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Daftar kunjungan calon tenant yang baru masuk
              </p>
            </div>
            <Link
              href="/show-unit"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Semua Data
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {requests.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="font-semibold text-sm text-slate-900">
                      {item.nama}
                    </span>
                    <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {item.id}
                    </span>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {item.noWhatsapp}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-slate-400" />
                      {getPropertyLabel(item.kodeProperty)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                      {getPicLabel(item.kodePic)}
                    </span>
                  </div>
                </div>

                <div className="sm:text-right shrink-0">
                  <div className="text-xs font-semibold text-slate-800">
                    {formatIndonesianDate(item.tanggalShowUnit)} •{" "}
                    {item.jamShowUnit} WIB
                  </div>
                  <div className="text-[11px] text-slate-500 mt-0.5">
                    {item.typeUnit || "Unit Fleksibel"} •{" "}
                    {item.rangeBudget ? `Rp ${item.rangeBudget}` : "-"}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-[15px] font-bold text-slate-900">
                Okupansi Properti
              </h2>
              <Link
                href="/properties"
                className="text-xs font-semibold text-[#EA580C] hover:underline"
              >
                Detail
              </Link>
            </div>
            <div className="space-y-4">
              {PROPERTY_OPTIONS.map((prop) => {
                const pct = Math.round(
                  (prop.occupiedUnits / prop.totalUnits) * 100
                );
                return (
                  <div key={prop.code} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-700">
                        {prop.code} — {prop.name}
                      </span>
                      <span className="font-semibold text-slate-900 tabular-nums">
                        {prop.occupiedUnits}/{prop.totalUnits} ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#F59E0B]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6">
            <h3 className="text-[14px] font-bold text-slate-900">
              Penagihan & Invoice
            </h3>
            <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
              Pantau tagihan sewa bulanan, status lunas, dan jatuh tempo tenant
              apartemen.
            </p>
            <Link
              href="/finance/invoices"
              className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Buka List Invoice
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
