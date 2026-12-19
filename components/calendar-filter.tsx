"use client";

import React, { useEffect, useRef, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, X } from "lucide-react";
import { formatIndonesianDate, formatMonthLabel } from "@/lib/types";

const MONTHS_SHORT = [
  "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
  "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
];

const DAYS_SHORT = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

interface CalendarFilterProps {
  mode: "month" | "date";
  value: string; // "Semua" | "YYYY-MM" | "YYYY-MM-DD"
  onChange: (val: string) => void;
  /** Optional list of YYYY-MM or YYYY-MM-DD strings that have records (shown with an indicator dot) */
  highlightedValues?: string[];
  className?: string;
}

export function CalendarFilter({
  mode,
  value,
  onChange,
  highlightedValues = [],
  className = "",
}: CalendarFilterProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const initialYear =
    value !== "Semua" && /^\d{4}/.test(value) ? Number(value.slice(0, 4)) : 2026;
  const initialMonth =
    value !== "Semua" && /^\d{4}-\d{2}/.test(value)
      ? Number(value.slice(5, 7)) - 1
      : 11;

  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth); // 0..11
  const [todayIso, setTodayIso] = useState<string>("");
  const currentYm = todayIso ? todayIso.slice(0, 7) : "";

  const handleToggleOpen = () => {
    if (!open) {
      const now = new Date();
      const iso = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
      setTodayIso(iso);
      if (value === "Semua") {
        setViewYear(now.getFullYear());
        setViewMonth(now.getMonth());
      }
    }
    setOpen((prev) => !prev);
  };

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const highlightSet = new Set(highlightedValues);

  const displayLabel =
    value === "Semua"
      ? mode === "month"
        ? "Semua Bulan"
        : "Semua Tanggal"
      : mode === "month"
      ? formatMonthLabel(value)
      : formatIndonesianDate(value);

  // Build calendar grid for Date mode
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay(); // 0=Sun..6=Sat
  const startOffset = (firstDayOfMonth + 6) % 7; // Monday = 0
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const currentMonthYm = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      <div className="flex items-center">
        <button
          type="button"
          onClick={handleToggleOpen}
          className={`inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
            value !== "Semua"
              ? "border-[#EA580C]/40 bg-[#FFF7ED] text-[#C2410C]"
              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
          }`}
        >
          <Calendar
            className={`h-3.5 w-3.5 shrink-0 ${
              value !== "Semua" ? "text-[#EA580C]" : "text-slate-400"
            }`}
          />
          <span>{displayLabel}</span>
          {value !== "Semua" && (
            <span
              role="button"
              tabIndex={0}
              aria-label="Reset filter"
              onClick={(e) => {
                e.stopPropagation();
                onChange("Semua");
                setOpen(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.stopPropagation();
                  onChange("Semua");
                  setOpen(false);
                }
              }}
              className="ml-0.5 rounded-full p-0.5 hover:bg-orange-200/60"
            >
              <X className="h-3 w-3" />
            </span>
          )}
        </button>
      </div>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg">
          {mode === "month" ? (
            <div>
              {/* Year Header */}
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setViewYear((y) => y - 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-sm font-bold text-slate-900">{viewYear}</span>
                <button
                  type="button"
                  onClick={() => setViewYear((y) => y + 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* 3x4 Month Grid */}
              <div className="grid grid-cols-3 gap-1.5">
                {MONTHS_SHORT.map((label, idx) => {
                  const ym = `${viewYear}-${String(idx + 1).padStart(2, "0")}`;
                  const isSelected = value === ym;
                  const isCurrentMonth = ym === currentYm;
                  const hasData = highlightSet.has(ym);
                  return (
                    <button
                      key={ym}
                      type="button"
                      onClick={() => {
                        onChange(ym);
                        setOpen(false);
                      }}
                      className={`relative flex h-9 flex-col items-center justify-center rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#EA580C] text-white"
                          : isCurrentMonth
                          ? "bg-[#FFF7ED] text-[#C2410C] ring-1 ring-[#EA580C]/60"
                          : "text-slate-700 hover:bg-[#FFF7ED] hover:text-[#C2410C]"
                      }`}
                    >
                      <span>{label}</span>
                      {hasData && (
                        <span
                          className={`mt-0.5 h-1 w-1 rounded-full ${
                            isSelected ? "bg-white" : "bg-[#EA580C]"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
                <span>Bulan ini:</span>
                <span className="font-bold text-[#C2410C]">
                  {formatMonthLabel(currentYm)}
                </span>
              </div>

              <div className="mt-2.5 flex gap-2 border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onChange(currentYm);
                    setOpen(false);
                  }}
                  className="flex-1 rounded-lg bg-[#FFF7ED] py-1.5 text-xs font-semibold text-[#C2410C] hover:bg-orange-100"
                >
                  Bulan Ini
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange("Semua");
                    setOpen(false);
                  }}
                  className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Semua
                </button>
              </div>
            </div>
          ) : (
            <div>
              {/* Month & Year Header */}
              <div className="mb-3 flex items-center justify-between">
                <button
                  type="button"
                  onClick={handlePrevMonth}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-bold text-slate-900">
                  {formatMonthLabel(currentMonthYm)}
                </span>
                <button
                  type="button"
                  onClick={handleNextMonth}
                  className="flex h-7 w-7 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              {/* Weekday Labels */}
              <div className="mb-1 grid grid-cols-7 text-center text-[10px] font-semibold text-slate-400">
                {DAYS_SHORT.map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              {/* Day Grid */}
              <div className="grid grid-cols-7 gap-1">
                {Array.from({ length: startOffset }).map((_, i) => (
                  <div key={`empty-${i}`} />
                ))}
                {Array.from({ length: daysInMonth }).map((_, idx) => {
                  const day = idx + 1;
                  const iso = `${currentMonthYm}-${String(day).padStart(2, "0")}`;
                  const isSelected = value === iso;
                  const isToday = iso === todayIso;
                  const hasData = highlightSet.has(iso);
                  return (
                    <button
                      key={iso}
                      type="button"
                      onClick={() => {
                        onChange(iso);
                        setOpen(false);
                      }}
                      className={`relative flex h-8 flex-col items-center justify-center rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[#EA580C] font-bold text-white"
                          : isToday
                          ? "bg-[#FFF7ED] font-bold text-[#C2410C] ring-1 ring-[#EA580C]/60"
                          : "text-slate-700 hover:bg-[#FFF7ED] hover:text-[#C2410C]"
                      }`}
                    >
                      <span>{day}</span>
                      {hasData && (
                        <span
                          className={`h-1 w-1 rounded-full ${
                            isSelected ? "bg-white" : "bg-[#EA580C]"
                          }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="mt-2.5 flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5 text-[11px] text-slate-600">
                <span>Hari ini:</span>
                <span className="font-bold text-[#C2410C]">
                  {formatIndonesianDate(todayIso)}
                </span>
              </div>

              <div className="mt-2.5 flex gap-2 border-t border-slate-100 pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onChange(todayIso);
                    setOpen(false);
                  }}
                  className="flex-1 rounded-lg bg-[#FFF7ED] py-1.5 text-xs font-semibold text-[#C2410C] hover:bg-orange-100"
                >
                  Hari Ini
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onChange("Semua");
                    setOpen(false);
                  }}
                  className="flex-1 rounded-lg border border-slate-200 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Semua
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
