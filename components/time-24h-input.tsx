"use client";

import React from "react";

const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, "0"));
const MINUTES = [
  "00",
  "05",
  "10",
  "15",
  "20",
  "25",
  "30",
  "35",
  "40",
  "45",
  "50",
  "55",
];

interface Time24hInputProps {
  id?: string;
  value: string; // "HH:mm" or "HH.mm" or ""
  onChange: (val: string) => void;
  className?: string;
  hasError?: boolean;
}

export function Time24hInput({
  id,
  value,
  onChange,
  className = "",
  hasError = false,
}: Time24hInputProps) {
  const normalized = (value || "").replace(".", ":");
  const parts = normalized.split(":");
  const hour = parts[0] && HOURS.includes(parts[0]) ? parts[0] : "";
  const rawMin = parts[1] ? parts[1].padStart(2, "0") : "";
  const minuteOptions =
    rawMin && !MINUTES.includes(rawMin)
      ? [...MINUTES, rawMin].sort()
      : MINUTES;
  const minute = rawMin || (hour ? "00" : "");

  const handleHourChange = (nextHour: string) => {
    if (!nextHour) {
      onChange("");
      return;
    }
    onChange(`${nextHour}:${minute || "00"}`);
  };

  const handleMinuteChange = (nextMin: string) => {
    const h = hour || "09";
    onChange(`${h}:${nextMin || "00"}`);
  };

  return (
    <div
      className={`flex h-10 w-full items-center rounded-xl border bg-white px-2 text-sm text-slate-800 transition-colors focus-within:border-[#EA580C] focus-within:ring-2 focus-within:ring-orange-100 ${
        hasError ? "border-rose-400" : "border-slate-200"
      } ${className}`}
    >
      <select
        id={id}
        aria-label="Jam (24 jam)"
        value={hour}
        onChange={(e) => handleHourChange(e.target.value)}
        className="flex-1 bg-transparent text-center text-sm font-medium text-slate-800 outline-none cursor-pointer"
      >
        <option value="">--</option>
        {HOURS.map((h) => (
          <option key={h} value={h}>
            {h}
          </option>
        ))}
      </select>
      <span className="px-0.5 font-bold text-slate-400 select-none">.</span>
      <select
        aria-label="Menit"
        value={minute}
        onChange={(e) => handleMinuteChange(e.target.value)}
        className="flex-1 bg-transparent text-center text-sm font-medium text-slate-800 outline-none cursor-pointer"
      >
        {!hour && <option value="">--</option>}
        {minuteOptions.map((m) => (
          <option key={m} value={m}>
            {m}
          </option>
        ))}
      </select>
    </div>
  );
}
