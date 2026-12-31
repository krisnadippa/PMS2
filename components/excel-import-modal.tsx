"use client";

import React, { useRef, useState } from "react";
import * as XLSX from "xlsx";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Upload,
  X,
} from "lucide-react";
import { useDialog } from "@/components/confirm-dialog";

export interface ImportFieldDef {
  key: string;
  label: string;
  required?: boolean;
  synonyms: string[];
  example?: string;
}

interface ExcelImportModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  templateFilename: string;
  fields: ImportFieldDef[];
  onImport: (rows: Record<string, string>[]) => number;
}

function normalizeHeader(h: string): string {
  return h
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function autoMapColumns(
  headers: string[],
  fields: ImportFieldDef[]
): Record<string, string> {
  const mapping: Record<string, string> = {};
  const normalizedHeaders = headers.map((h) => ({
    raw: h,
    norm: normalizeHeader(h),
  }));

  for (const field of fields) {
    const candidates = [
      normalizeHeader(field.label),
      normalizeHeader(field.key),
      ...field.synonyms.map(normalizeHeader),
    ];

    const exact = normalizedHeaders.find((h) => candidates.includes(h.norm));
    if (exact) {
      mapping[field.key] = exact.raw;
      continue;
    }

    const partial = normalizedHeaders.find((h) =>
      candidates.some((c) => c && (h.norm.includes(c) || c.includes(h.norm)))
    );
    mapping[field.key] = partial ? partial.raw : "";
  }
  return mapping;
}

export function ExcelImportModal({
  open,
  onClose,
  title,
  templateFilename,
  fields,
  onImport,
}: ExcelImportModalProps) {
  const dialog = useDialog();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fileName, setFileName] = useState("");
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState("");
  const [headers, setHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);
  const [mapping, setMapping] = useState<Record<string, string>>({});

  if (!open) return null;

  const loadSheet = (wb: XLSX.WorkBook, sheetName: string) => {
    const ws = wb.Sheets[sheetName];
    if (!ws) return;
    const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
      raw: false,
      defval: "",
    });
    const rawTypedRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, {
      raw: true,
      defval: "",
    });
    const cleanRows = rows
      .map((r, rowIdx) => {
        const obj: Record<string, string> = {};
        const rawTyped = rawTypedRows[rowIdx] || {};
        Object.entries(r).forEach(([k, v]) => {
          let str = String(v ?? "").trim();
          const rawVal = rawTyped[k];
          if (
            typeof rawVal === "number" &&
            Number.isFinite(rawVal) &&
            /[eE]\+/.test(str)
          ) {
            str = rawVal.toLocaleString("fullwide", { useGrouping: false });
          }
          obj[String(k)] = str;
        });
        return obj;
      })
      .filter((r) => Object.values(r).some((v) => v !== ""));

    const colSet = new Set<string>();
    cleanRows.forEach((r) => Object.keys(r).forEach((k) => colSet.add(k)));
    const cols = Array.from(colSet).filter((c) => !c.startsWith("__EMPTY"));

    setSelectedSheet(sheetName);
    setHeaders(cols);
    setRawRows(cleanRows);
    setMapping(autoMapColumns(cols, fields));
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const wb = XLSX.read(buf, { type: "array" });
      if (!wb.SheetNames.length) {
        await dialog.notify({
          title: "File kosong",
          message: "Sheet di dalam file Excel tidak ditemukan.",
        });
        return;
      }
      setFileName(file.name);
      setWorkbook(wb);
      setSheetNames(wb.SheetNames);
      loadSheet(wb, wb.SheetNames[0]);
    } catch {
      await dialog.notify({
        title: "Gagal membaca Excel",
        message: "Pastikan file berformat .xlsx, .xls, atau .csv yang valid.",
      });
    }
  };

  const handleDownloadTemplate = () => {
    const sampleRow: Record<string, string> = {};
    fields.forEach((f) => {
      sampleRow[f.label] = f.example || "";
    });
    const ws = XLSX.utils.json_to_sheet([sampleRow]);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Template");
    XLSX.writeFile(wb, templateFilename);
  };

  const mappedRows = rawRows.map((row) => {
    const out: Record<string, string> = {};
    fields.forEach((f) => {
      const col = mapping[f.key];
      out[f.key] = col ? (row[col] ?? "").trim() : "";
    });
    return out;
  });

  const requiredFields = fields.filter((f) => f.required);
  const validRows = mappedRows.filter((row) =>
    requiredFields.every((f) => Boolean(row[f.key]))
  );
  const invalidCount = mappedRows.length - validRows.length;

  const handleConfirmImport = async () => {
    if (validRows.length === 0) {
      await dialog.notify({
        title: "Tidak ada baris valid",
        message:
          "Pastikan kolom wajib sudah dipetakan dengan benar dan berisi data.",
      });
      return;
    }
    const ok = await dialog.confirm({
      title: `Import ${validRows.length} data?`,
      message:
        invalidCount > 0
          ? `${validRows.length} baris valid akan dimasukkan, sedangkan ${invalidCount} baris yang kolom wajibnya kosong akan dilewati.`
          : `Sebanyak ${validRows.length} baris data akan ditambahkan ke Master Data.`,
      confirmText: "Ya, Import Sekarang",
    });
    if (!ok) return;

    const inserted = onImport(validRows);
    await dialog.notify({
      title: "Import Berhasil",
      message: `${inserted} data berhasil diimpor dari ${fileName}.`,
      variant: "success",
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50 text-[#D49700]">
              <FileSpreadsheet className="h-5 w-5" />
            </span>
            <div>
              <h2 className="text-base font-bold text-slate-900">{title}</h2>
              <p className="text-xs text-slate-500">
                Upload sheet client apa adanya (.xlsx / .xls / .csv), lalu sesuaikan pemetaan kolomnya.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 hover:border-[#F5B417] hover:text-[#D49700]"
            >
              <Download className="h-3.5 w-3.5" />
              Template .xlsx
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {/* File Dropzone */}
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => {
                handleFileChange(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-5 text-center transition-colors hover:border-[#F5B417] hover:bg-amber-50"
            >
              <Upload className="mb-1.5 h-5 w-5 text-[#D49700]" />
              <span className="text-xs font-bold text-slate-800">
                {fileName ? `File terpilih: ${fileName}` : "Klik untuk pilih file Excel / CSV"}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-500">
                Diproses langsung di browser — aman &amp; tidak memakan request server
              </span>
            </button>
          </div>

          {workbook && (
            <>
              {/* Sheet selector */}
              {sheetNames.length > 1 && (
                <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
                  <span className="font-semibold text-slate-700">Pilih Sheet:</span>
                  {sheetNames.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => loadSheet(workbook, s)}
                      className={`rounded-lg px-3 py-1 font-semibold transition-colors ${
                        selectedSheet === s
                          ? "bg-[#F5B417] text-[#18181B]"
                          : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {/* Column Mapping */}
              <div className="rounded-xl border border-slate-200 p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold uppercase tracking-wide text-slate-700">
                    Pemetaan Kolom Excel ke Sistem
                  </h3>
                  <span className="text-[11px] text-slate-500">
                    Kolom Excel lain yang tidak dipilih akan otomatis diabaikan.
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {fields.map((f) => (
                    <div key={f.key}>
                      <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                        {f.label}{" "}
                        {f.required && <span className="text-rose-500">*</span>}
                      </label>
                      <select
                        value={mapping[f.key] || ""}
                        onChange={(e) =>
                          setMapping((prev) => ({
                            ...prev,
                            [f.key]: e.target.value,
                          }))
                        }
                        className="h-9 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs text-slate-800 outline-none focus:border-[#F5B417]"
                      >
                        <option value="">— Abaikan / Kosong —</option>
                        {headers.map((h) => (
                          <option key={h} value={h}>
                            {h}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                </div>
              </div>

              {/* Preview Table */}
              <div className="overflow-hidden rounded-xl border border-slate-200">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
                  <span className="font-bold text-slate-800">
                    Pratinjau Data ({mappedRows.length} baris ditemukan)
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {validRows.length} Valid
                    </span>
                    {invalidCount > 0 && (
                      <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {invalidCount} Dilewati (kolom wajib kosong)
                      </span>
                    )}
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-slate-200 bg-white text-[11px] font-semibold text-slate-500">
                      <tr>
                        <th className="px-3 py-2">#</th>
                        {fields.slice(0, 6).map((f) => (
                          <th key={f.key} className="px-3 py-2">
                            {f.label}
                          </th>
                        ))}
                        <th className="px-3 py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {mappedRows.slice(0, 8).map((row, idx) => {
                        const isValid = requiredFields.every((f) =>
                          Boolean(row[f.key])
                        );
                        return (
                          <tr key={idx} className="hover:bg-slate-50/70">
                            <td className="px-3 py-2 text-slate-400">{idx + 1}</td>
                            {fields.slice(0, 6).map((f) => (
                              <td
                                key={f.key}
                                className="max-w-[160px] truncate px-3 py-2 text-slate-800"
                              >
                                {row[f.key] || (
                                  <span className="text-slate-300">-</span>
                                )}
                              </td>
                            ))}
                            <td className="px-3 py-2">
                              {isValid ? (
                                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                                  Siap
                                </span>
                              ) : (
                                <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-semibold text-rose-700">
                                  Kurang
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!workbook || validRows.length === 0}
            onClick={handleConfirmImport}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#F5B417] px-4 text-xs font-semibold text-[#18181B] hover:bg-[#E0A312] disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Upload className="h-3.5 w-3.5" />
            Import {validRows.length > 0 ? `${validRows.length} Data` : ""}
          </button>
        </div>
      </div>
    </div>
  );
}
