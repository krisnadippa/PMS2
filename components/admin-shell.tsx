"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  LayoutDashboard,
  CalendarCheck,
  FileSignature,
  ClipboardPlus,
  Car,
  Wrench,
  Package,
  Boxes,
  CreditCard,
  Store,
  Wallet,
  CalendarClock,
  Landmark,
  Send,
  ShieldCheck,
  UserCheck,
  PlusCircle,
  List,
  Receipt,
  ChevronDown,
  Menu,
  Bell,
  Moon,
  LogOut,
  X,
  Clock,
  Database,
  DoorOpen,
  UserCog,
  Users,
  BarChart3,
  TrendingUp,
  Layers,
  FileSpreadsheet,
} from "lucide-react";
import { useShowUnits } from "@/lib/show-unit-store";
import { formatIndonesianDate } from "@/lib/types";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { requests } = useShowUnits();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showUnitOpen, setShowUnitOpen] = useState(true);
  const [ownerShowUnitOpen, setOwnerShowUnitOpen] = useState(true);
  const [additionalOpen, setAdditionalOpen] = useState(true);
  const [maintenanceOpen, setMaintenanceOpen] = useState(true);
  const [materialOpen, setMaterialOpen] = useState(true);
  const [financeOpen, setFinanceOpen] = useState(true);
  const [ownerFinanceOpen, setOwnerFinanceOpen] = useState(true);
  const [masterDataOpen, setMasterDataOpen] = useState(true);
  const [reportOpen, setReportOpen] = useState(true);
  const [notifOpen, setNotifOpen] = useState(false);
  const [signOutNotice, setSignOutNotice] = useState(false);

  const scheduledRequests = requests.filter((r) => r.status === "Terjadwal");
  const isShowUnitActive =
    pathname.startsWith("/show-unit") || pathname.startsWith("/admission");
  const isOwnerShowUnitActive =
    pathname.startsWith("/owner-show-unit") ||
    pathname.startsWith("/owner-admission");
  const isAdditionalActive = pathname.startsWith("/additional-request");
  const isMaintenanceActive = pathname.startsWith("/maintenance");
  const isMaterialActive = pathname.startsWith("/material");
  const isFinanceActive = pathname.startsWith("/finance/");
  const isOwnerFinanceActive = pathname.startsWith("/finance-owner");
  const isMasterDataActive = pathname.startsWith("/master-data");
  const isReportActive = pathname.startsWith("/report");

  const closeMobile = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 lg:hidden"
          onClick={closeMobile}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex flex-col bg-white border-r border-slate-200 transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 ${
          mobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
        } ${sidebarCollapsed ? "lg:w-[76px]" : "w-[250px]"}`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-200">
          <Link
            href="/"
            onClick={closeMobile}
            className="flex items-center gap-3 overflow-hidden"
          >
            <div className="w-9 h-9 shrink-0 rounded-lg bg-[#EA580C] flex items-center justify-center text-white">
              <Building2 className="w-5 h-5" />
            </div>
            {!sidebarCollapsed && (
              <div className="leading-tight truncate">
                <div className="font-bold text-[15px] text-slate-900 tracking-tight">
                  FamilHaus
                </div>
                <div className="text-[11px] text-slate-500">Admin Panel</div>
              </div>
            )}
          </Link>

          <button
            type="button"
            onClick={closeMobile}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 lg:hidden"
            aria-label="Tutup menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
          {!sidebarCollapsed && (
            <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
              Menu
            </div>
          )}

          {/* Dashboard */}
          <Link
            href="/"
            onClick={closeMobile}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors ${
              pathname === "/"
                ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <LayoutDashboard
              className={`w-[18px] h-[18px] shrink-0 ${
                pathname === "/" ? "text-[#EA580C]" : "text-slate-400"
              }`}
            />
            {!sidebarCollapsed && <span>Dashboard</span>}
          </Link>

          {/* Tenant Show Unit Group */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => {
                if (sidebarCollapsed) {
                  setSidebarCollapsed(false);
                  setShowUnitOpen(true);
                } else {
                  setShowUnitOpen((prev) => !prev);
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                isShowUnitActive
                  ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <CalendarCheck
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isShowUnitActive ? "text-[#EA580C]" : "text-slate-400"
                  }`}
                />
                {!sidebarCollapsed && (
                  <span className="truncate">Tenant Show Unit</span>
                )}
              </span>
              {!sidebarCollapsed && (
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    showUnitOpen
                      ? "rotate-180 text-[#EA580C]"
                      : "text-slate-400"
                  }`}
                />
              )}
            </button>

            {!sidebarCollapsed && showUnitOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-1">
                <Link
                  href="/show-unit/create"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/show-unit/create"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <PlusCircle
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/show-unit/create"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Create Show Unit</span>
                </Link>

                <Link
                  href="/show-unit"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/show-unit"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <List
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/show-unit"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>List Show Unit</span>
                </Link>

                <Link
                  href="/admission"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname.startsWith("/admission")
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <FileSignature
                    className={`w-4 h-4 shrink-0 ${
                      pathname.startsWith("/admission")
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Tenant Admission</span>
                </Link>

                <Link
                  href="/show-unit/riwayat"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/show-unit/riwayat"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Clock
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/show-unit/riwayat"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Riwayat Show Unit</span>
                </Link>
              </div>
            )}
          </div>

          {/* Owner Show Unit Group */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => {
                if (sidebarCollapsed) {
                  setSidebarCollapsed(false);
                  setOwnerShowUnitOpen(true);
                } else {
                  setOwnerShowUnitOpen((prev) => !prev);
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                isOwnerShowUnitActive
                  ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <UserCheck
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isOwnerShowUnitActive ? "text-[#EA580C]" : "text-slate-400"
                  }`}
                />
                {!sidebarCollapsed && (
                  <span className="truncate">Owner Show Unit</span>
                )}
              </span>
              {!sidebarCollapsed && (
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    ownerShowUnitOpen
                      ? "rotate-180 text-[#EA580C]"
                      : "text-slate-400"
                  }`}
                />
              )}
            </button>

            {!sidebarCollapsed && ownerShowUnitOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-1">
                <Link
                  href="/owner-show-unit/create"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/owner-show-unit/create"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <PlusCircle
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/owner-show-unit/create"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Create Show Unit</span>
                </Link>

                <Link
                  href="/owner-show-unit"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/owner-show-unit" ||
                    pathname === "/owner-show-unit/edit"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <List
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/owner-show-unit" ||
                      pathname === "/owner-show-unit/edit"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>List Show Unit</span>
                </Link>

                <Link
                  href="/owner-admission"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname.startsWith("/owner-admission")
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <FileSignature
                    className={`w-4 h-4 shrink-0 ${
                      pathname.startsWith("/owner-admission")
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Owner Admission</span>
                </Link>

                <Link
                  href="/owner-show-unit/riwayat"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/owner-show-unit/riwayat"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Clock
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/owner-show-unit/riwayat"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Riwayat Show Unit</span>
                </Link>
              </div>
            )}
          </div>

          {/* Additional & Request Group */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => {
                if (sidebarCollapsed) {
                  setSidebarCollapsed(false);
                  setAdditionalOpen(true);
                } else {
                  setAdditionalOpen((prev) => !prev);
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                isAdditionalActive
                  ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <ClipboardPlus
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isAdditionalActive ? "text-[#EA580C]" : "text-slate-400"
                  }`}
                />
                {!sidebarCollapsed && (
                  <span className="truncate">Additional & Request</span>
                )}
              </span>
              {!sidebarCollapsed && (
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    additionalOpen
                      ? "rotate-180 text-[#EA580C]"
                      : "text-slate-400"
                  }`}
                />
              )}
            </button>

            {!sidebarCollapsed && additionalOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-1">
                <Link
                  href="/additional-request/create"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/additional-request/create"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <PlusCircle
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/additional-request/create"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Create Request</span>
                </Link>

                <Link
                  href="/additional-request/parking/create"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/additional-request/parking/create"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Car
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/additional-request/parking/create"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Member Parkir</span>
                </Link>

                <Link
                  href="/additional-request"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/additional-request"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <List
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/additional-request"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>List Request</span>
                </Link>
              </div>
            )}
          </div>

          {/* Request & Maintenance Group */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => {
                if (sidebarCollapsed) {
                  setSidebarCollapsed(false);
                  setMaintenanceOpen(true);
                } else {
                  setMaintenanceOpen((prev) => !prev);
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                isMaintenanceActive
                  ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Wrench
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isMaintenanceActive ? "text-[#EA580C]" : "text-slate-400"
                  }`}
                />
                {!sidebarCollapsed && (
                  <span className="truncate">Request & Maintenance</span>
                )}
              </span>
              {!sidebarCollapsed && (
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    maintenanceOpen
                      ? "rotate-180 text-[#EA580C]"
                      : "text-slate-400"
                  }`}
                />
              )}
            </button>

            {!sidebarCollapsed && maintenanceOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-1">
                <Link
                  href="/maintenance/create"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/maintenance/create"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <PlusCircle
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/maintenance/create"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Create Work Order</span>
                </Link>

                <Link
                  href="/maintenance"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/maintenance"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <List
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/maintenance"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>List Work Order</span>
                </Link>
              </div>
            )}
          </div>

          {/* Material Group */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => {
                if (sidebarCollapsed) {
                  setSidebarCollapsed(false);
                  setMaterialOpen(true);
                } else {
                  setMaterialOpen((prev) => !prev);
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                isMaterialActive
                  ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Package
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isMaterialActive ? "text-[#EA580C]" : "text-slate-400"
                  }`}
                />
                {!sidebarCollapsed && <span className="truncate">Material</span>}
              </span>
              {!sidebarCollapsed && (
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    materialOpen
                      ? "rotate-180 text-[#EA580C]"
                      : "text-slate-400"
                  }`}
                />
              )}
            </button>

            {!sidebarCollapsed && materialOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-1">
                <Link
                  href="/material/create"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/material/create"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <PlusCircle
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/material/create"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Create Transaksi</span>
                </Link>

                <Link
                  href="/material"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/material"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <List
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/material"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>List Transaksi</span>
                </Link>

                <Link
                  href="/material/stock"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/material/stock"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Boxes
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/material/stock"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Stok Material</span>
                </Link>

                <Link
                  href="/material/vendor-payment"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/material/vendor-payment"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <CreditCard
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/material/vendor-payment"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Pembayaran Vendor</span>
                </Link>

                <Link
                  href="/material/vendors"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname.startsWith("/material/vendors")
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Store
                    className={`w-4 h-4 shrink-0 ${
                      pathname.startsWith("/material/vendors")
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>List Vendor</span>
                </Link>
              </div>
            )}
          </div>

          {/* Finance Tracking Group */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => {
                if (sidebarCollapsed) {
                  setSidebarCollapsed(false);
                  setFinanceOpen(true);
                } else {
                  setFinanceOpen((prev) => !prev);
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                isFinanceActive
                  ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Wallet
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isFinanceActive ? "text-[#EA580C]" : "text-slate-400"
                  }`}
                />
                {!sidebarCollapsed && (
                  <span className="truncate">Penagihan</span>
                )}
              </span>
              {!sidebarCollapsed && (
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    financeOpen
                      ? "rotate-180 text-[#EA580C]"
                      : "text-slate-400"
                  }`}
                />
              )}
            </button>

            {!sidebarCollapsed && financeOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-1">
                <Link
                  href="/finance/invoices/create"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/finance/invoices/create"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <PlusCircle
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/finance/invoices/create"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Create Penagihan</span>
                </Link>

                <Link
                  href="/finance/invoices"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/finance/invoices" ||
                    pathname === "/finance/invoices/edit"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Receipt
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/finance/invoices" ||
                      pathname === "/finance/invoices/edit"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>List Invoice</span>
                </Link>

                <Link
                  href="/finance/jtps"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/finance/jtps"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <CalendarClock
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/finance/jtps"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>JTPS Tracking</span>
                </Link>
              </div>
            )}
          </div>

          {/* Finance Group (DSP & Transfer Owner) */}
          <div className="pt-0.5">
            <button
              type="button"
              onClick={() => {
                if (sidebarCollapsed) {
                  setSidebarCollapsed(false);
                  setOwnerFinanceOpen(true);
                } else {
                  setOwnerFinanceOpen((prev) => !prev);
                }
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors cursor-pointer ${
                isOwnerFinanceActive
                  ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Landmark
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isOwnerFinanceActive ? "text-[#EA580C]" : "text-slate-400"
                  }`}
                />
                {!sidebarCollapsed && <span className="truncate">Finance</span>}
              </span>
              {!sidebarCollapsed && (
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    ownerFinanceOpen
                      ? "rotate-180 text-[#EA580C]"
                      : "text-slate-400"
                  }`}
                />
              )}
            </button>

            {!sidebarCollapsed && ownerFinanceOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-1">
                <Link
                  href="/finance-owner/dsp"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/finance-owner/dsp"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Landmark
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/finance-owner/dsp"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>DSP</span>
                </Link>

                <Link
                  href="/finance-owner/transfer"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/finance-owner/transfer"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Send
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/finance-owner/transfer"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Transfer Owner</span>
                </Link>

                <Link
                  href="/finance-owner/transfer-list"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/finance-owner/transfer-list"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <List
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/finance-owner/transfer-list"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>List Transfer Owner</span>
                </Link>

                <Link
                  href="/finance-owner/deposit"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/finance-owner/deposit"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <ShieldCheck
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/finance-owner/deposit"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Deposit</span>
                </Link>
              </div>
            )}
          </div>

          {/* Master Data */}
          <div>
            <button
              type="button"
              onClick={() => setMasterDataOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors ${
                isMasterDataActive
                  ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Database
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isMasterDataActive ? "text-[#EA580C]" : "text-slate-400"
                  }`}
                />
                {!sidebarCollapsed && <span className="truncate">Master Data</span>}
              </span>
              {!sidebarCollapsed && (
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    masterDataOpen ? "rotate-180 text-[#EA580C]" : "text-slate-400"
                  }`}
                />
              )}
            </button>

            {!sidebarCollapsed && masterDataOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-1">
                <Link
                  href="/master-data/property"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/master-data/property"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Building2
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/master-data/property"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Data Property</span>
                </Link>

                <Link
                  href="/master-data/unit"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/master-data/unit"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <DoorOpen
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/master-data/unit"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Data Unit</span>
                </Link>

                <Link
                  href="/master-data/owner"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/master-data/owner"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <UserCheck
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/master-data/owner"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Data Owner</span>
                </Link>

                <Link
                  href="/master-data/tenant"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/master-data/tenant"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Users
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/master-data/tenant"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Data Tenant</span>
                </Link>

                <Link
                  href="/master-data/pic"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/master-data/pic"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <UserCog
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/master-data/pic"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Data PIC</span>
                </Link>
              </div>
            )}
          </div>

          {/* Report */}
          <div>
            <button
              type="button"
              onClick={() => setReportOpen((prev) => !prev)}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-[13.5px] font-medium transition-colors ${
                isReportActive
                  ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <BarChart3
                  className={`w-[18px] h-[18px] shrink-0 ${
                    isReportActive ? "text-[#EA580C]" : "text-slate-400"
                  }`}
                />
                {!sidebarCollapsed && <span className="truncate">Report</span>}
              </span>
              {!sidebarCollapsed && (
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
                    reportOpen ? "rotate-180 text-[#EA580C]" : "text-slate-400"
                  }`}
                />
              )}
            </button>

            {!sidebarCollapsed && reportOpen && (
              <div className="mt-1 ml-4 pl-3 border-l border-slate-200 space-y-1">
                <Link
                  href="/report/revenue"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/report/revenue"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <TrendingUp
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/report/revenue"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Revenue</span>
                </Link>

                <Link
                  href="/report/tiering"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/report/tiering"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <Layers
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/report/tiering"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Ringkasan &amp; Tiering</span>
                </Link>

                <Link
                  href="/report/cs-tr"
                  onClick={closeMobile}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors ${
                    pathname === "/report/cs-tr"
                      ? "bg-[#FFF7ED] text-[#EA580C] font-semibold"
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <FileSpreadsheet
                    className={`w-4 h-4 shrink-0 ${
                      pathname === "/report/cs-tr"
                        ? "text-[#EA580C]"
                        : "text-slate-400"
                    }`}
                  />
                  <span>Laporan Bulanan CS TR</span>
                </Link>
              </div>
            )}
          </div>

        </nav>

        {/* Sign Out */}
        <div className="p-3 border-t border-slate-100">
          <button
            type="button"
            onClick={() => {
              setSignOutNotice(true);
              setTimeout(() => setSignOutNotice(false), 3000);
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13.5px] font-medium text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="w-[18px] h-[18px] shrink-0" />
            {!sidebarCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <button
            type="button"
            onClick={() => {
              if (window.innerWidth < 1024) {
                setMobileMenuOpen(true);
              } else {
                setSidebarCollapsed((prev) => !prev);
              }
            }}
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((prev) => !prev)}
                className="relative p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Notifikasi"
              >
                <Bell className="w-[18px] h-[18px]" />
                {scheduledRequests.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#EA580C]" />
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl border border-slate-200 shadow-lg p-3 z-50">
                  <div className="flex items-center justify-between px-2 pb-2 border-b border-slate-100">
                    <span className="text-xs font-semibold text-slate-800">
                      Jadwal Show Unit Aktif ({scheduledRequests.length})
                    </span>
                    <Link
                      href="/show-unit"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-medium text-[#EA580C] hover:underline"
                    >
                      Lihat Semua
                    </Link>
                  </div>
                  <div className="mt-2 space-y-1 max-h-60 overflow-y-auto">
                    {scheduledRequests.length === 0 ? (
                      <p className="text-xs text-slate-400 text-center py-4">
                        Tidak ada jadwal show unit aktif.
                      </p>
                    ) : (
                      scheduledRequests.slice(0, 4).map((item) => (
                        <Link
                          key={item.id}
                          href="/show-unit"
                          onClick={() => setNotifOpen(false)}
                          className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-slate-50 transition-colors"
                        >
                          <div className="w-7 h-7 rounded-lg bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center shrink-0 mt-0.5">
                            <Clock className="w-3.5 h-3.5" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-800 truncate">
                              {item.nama}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {formatIndonesianDate(item.tanggalShowUnit)} •{" "}
                              {item.jamShowUnit} WIB ({item.kodeProperty})
                            </p>
                          </div>
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
              aria-label="Tema"
            >
              <Moon className="w-[18px] h-[18px]" />
            </button>

            {/* User Profile */}
            <div className="flex items-center gap-2.5 pl-2">
              <div className="w-9 h-9 rounded-full bg-[#FFEDD5] text-[#C2410C] flex items-center justify-center font-semibold text-sm">
                A
              </div>
              <div className="hidden sm:block leading-tight">
                <div className="text-[13px] font-semibold text-slate-800">
                  Admin FHL
                </div>
                <div className="text-[11px] text-slate-400">Admin</div>
              </div>
            </div>
          </div>
        </header>

        {signOutNotice && (
          <div className="mx-4 sm:mx-8 mt-4 px-4 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium flex items-center justify-between">
            <span>
              Mode demo aktif — autentikasi login akan dihubungkan pada tahap
              berikutnya.
            </span>
            <button
              type="button"
              onClick={() => setSignOutNotice(false)}
              className="text-amber-700 hover:text-amber-900 font-semibold"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-8 max-w-[1400px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
