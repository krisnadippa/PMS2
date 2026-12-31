"use client";

import { useDialog } from "@/components/confirm-dialog";

import React, { useState } from "react";
import { Edit3, FileSpreadsheet, Plus, Search, Trash2, UserCog, UserCheck, UserX, X } from "lucide-react";
import { ExcelImportModal, ImportFieldDef } from "@/components/excel-import-modal";
import { useMasterData } from "@/lib/master-data-store";
import { MasterPic } from "@/lib/types";

export default function MasterPicPage() {
  const dialog = useDialog();
  const { pics, addPic, updatePic, deletePic } = useMasterData();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | "Aktif" | "Non-Aktif">("Semua");
  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState<MasterPic | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [noWhatsapp, setNoWhatsapp] = useState("");
  const [status, setStatus] = useState<"Aktif" | "Non-Aktif">("Aktif");
  const [errorMsg, setErrorMsg] = useState("");

  const q = search.trim().toLowerCase();
  const filtered = pics.filter((p) => {
    if (statusFilter !== "Semua" && p.status !== statusFilter) return false;
    if (!q) return true;
    return (
      p.code.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.role.toLowerCase().includes(q)
    );
  });

  const activeCount = pics.filter((p) => p.status === "Aktif").length;

  const openCreate = () => {
    setEditing(null);
    setCode("");
    setName("");
    setRole("");
    setNoWhatsapp("");
    setStatus("Aktif");
    setErrorMsg("");
    setModalOpen(true);
  };

  const openEdit = (item: MasterPic) => {
    setEditing(item);
    setCode(item.code);
    setName(item.name);
    setRole(item.role);
    setNoWhatsapp(item.noWhatsapp);
    setStatus(item.status);
    setErrorMsg("");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim()) {
      await dialog.notify({
        title: "Data belum lengkap",
        message: "Kode PIC dan Nama PIC wajib diisi.",
      });
      return;
    }
    const upperCode = code.trim().toUpperCase();
    const duplicate = pics.some((p) => p.code === upperCode && p.id !== editing?.id);
    if (duplicate) {
      await dialog.notify({
        title: "Kode PIC sudah dipakai",
        message: `Kode PIC ${upperCode} sudah terdaftar. Gunakan kode lain.`,
      });
      return;
    }
    const okSave = await dialog.confirm({
      title: editing ? "Simpan perubahan PIC?" : "Tambah PIC baru?",
      message: `Data PIC ${upperCode} — ${name.trim()} akan disimpan.`,
      confirmText: "Ya, Simpan",
    });
    if (!okSave) return;
    const payload = {
      code: upperCode,
      name: name.trim(),
      role: role.trim() || "PIC",
      noWhatsapp: noWhatsapp.trim(),
      status,
    };
    if (editing) {
      updatePic(editing.id, payload);
    } else {
      addPic(payload);
    }
    setModalOpen(false);
  };

  const inputCls =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#F5B417] focus:ring-2 focus:ring-[#F5B417]/15";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Master Data PIC</h1>
          <p className="text-xs text-slate-500">
            Daftar PIC / karyawan yang dipakai di dropdown PIC Survey, Owner Admission, dan PIC pengelola property.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setImportOpen(true)}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
            Import Excel
          </button>
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#F5B417] px-4 text-sm font-semibold text-[#18181B] transition-colors hover:bg-[#E0A312]"
          >
            <Plus className="h-4 w-4" />
            Tambah PIC
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total PIC</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-[#D49700]">
              <UserCog className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{pics.length}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">PIC Aktif</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <UserCheck className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-700">{activeCount}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">PIC Non-Aktif</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
              <UserX className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{pics.length - activeCount}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-1.5">
          {(["Semua", "Aktif", "Non-Aktif"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === tab
                  ? "bg-amber-50 text-[#B47B00] ring-1 ring-[#F5B417]/30"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode, nama, jabatan..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#F5B417]"
          />
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama PIC</th>
                <th className="px-4 py-3">Jabatan / Peran</th>
                <th className="px-4 py-3">No. WhatsApp</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500">
                    Tidak ada data PIC yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3.5">
                      <span className="inline-flex rounded-md bg-amber-50 px-2.5 py-1 text-xs font-bold text-[#B47B00]">
                        {item.code}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-slate-900">{item.name}</td>
                    <td className="px-4 py-3.5 text-slate-700">{item.role}</td>
                    <td className="px-4 py-3.5 text-slate-700">{item.noWhatsapp || "-"}</td>
                    <td className="px-4 py-3.5">
                      <span
                        className={`inline-flex rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          item.status === "Aktif"
                            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                            : "border-slate-200 bg-slate-100 text-slate-600"
                        }`}
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-[#F5B417] hover:text-[#D49700]"
                        >
                          <Edit3 className="h-3 w-3" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                if (
                  await dialog.confirm({
                    title: "Hapus data ini?",
                    message: `Hapus PIC ${item.code} — ${item.name}?`,
                    confirmText: "Ya, Hapus",
                    variant: "danger",
                  })
                ) {
                  deletePic(item.id);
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
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                {editing ? "Edit PIC" : "Tambah PIC Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Kode PIC <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Contoh: ABC"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as "Aktif" | "Non-Aktif")}
                    className={inputCls}
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Non-Aktif">Non-Aktif</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Nama PIC <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nama lengkap"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Jabatan / Peran
                </label>
                <input
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Contoh: Leasing Specialist"
                  className={inputCls}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  No. WhatsApp
                </label>
                <input
                  type="text"
                  value={noWhatsapp}
                  onChange={(e) => setNoWhatsapp(e.target.value)}
                  placeholder="0812-xxxx-xxxx"
                  className={inputCls}
                />
              </div>
              <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="h-9 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-[#F5B417] px-4 text-xs font-semibold text-[#18181B] hover:bg-[#E0A312]"
                >
                  {editing ? "Simpan Perubahan" : "Simpan PIC"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ExcelImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Excel — Data PIC"
        templateFilename="Template_Master_PIC.xlsx"
        fields={PIC_IMPORT_FIELDS}
        onImport={(rows) => {
          let count = 0;
          rows.forEach((r) => {
            const picCode = (r.code || "").trim().toUpperCase();
            const picName = (r.name || "").trim();
            if (!picCode || !picName) return;
            const st =
              (r.status || "").toLowerCase().includes("non") ? "Non-Aktif" : "Aktif";
            addPic({
              code: picCode,
              name: picName,
              role: (r.role || "Staff Operasional").trim(),
              noWhatsapp: (r.noWhatsapp || "").trim(),
              status: st,
            });
            count++;
          });
          return count;
        }}
      />
    </div>
  );
}

const PIC_IMPORT_FIELDS: ImportFieldDef[] = [
  {
    key: "code",
    label: "Kode PIC",
    required: true,
    synonyms: ["kode", "code", "kode pic", "inisial"],
    example: "KDP",
  },
  {
    key: "name",
    label: "Nama PIC",
    required: true,
    synonyms: ["nama", "name", "nama pic", "nama lengkap"],
    example: "Karina Dwi Putri",
  },
  {
    key: "role",
    label: "Jabatan / Role",
    synonyms: ["jabatan", "role", "posisi", "divisi"],
    example: "Field Supervisor",
  },
  {
    key: "noWhatsapp",
    label: "No. WhatsApp",
    synonyms: ["wa", "whatsapp", "no wa", "no whatsapp", "hp", "telp", "no hp"],
    example: "081234567890",
  },
  {
    key: "status",
    label: "Status (Aktif / Non-Aktif)",
    synonyms: ["status", "aktif"],
    example: "Aktif",
  },
];
