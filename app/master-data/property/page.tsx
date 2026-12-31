"use client";

import { useDialog } from "@/components/confirm-dialog";

import React, { useState } from "react";
import {
  Building2,
  CheckCircle2,
  Edit3,
  FileSpreadsheet,
  MapPin,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { ExcelImportModal, ImportFieldDef } from "@/components/excel-import-modal";
import { useMasterData } from "@/lib/master-data-store";
import {
  MasterProperty,
  formatCurrencyInput,
} from "@/lib/types";

export default function MasterPropertyPage() {
  const dialog = useDialog();
  const { properties, units, pics, addProperty, updateProperty, deleteProperty } =
    useMasterData();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"Semua" | "Aktif" | "Non-Aktif">(
    "Semua"
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState<MasterProperty | null>(null);

  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [address, setAddress] = useState("");
  const [iplDefault, setIplDefault] = useState("18.000");
  const [picManager, setPicManager] = useState("MAP - Muhammad Arif Pratama");
  const [status, setStatus] = useState<"Aktif" | "Non-Aktif">("Aktif");
  const [errorMsg, setErrorMsg] = useState("");

  const q = search.trim().toLowerCase();
  const filtered = properties.filter((p) => {
    const matchStatus = statusFilter === "Semua" || p.status === statusFilter;
    if (!matchStatus) return false;
    if (!q) return true;
    return (
      p.code.toLowerCase().includes(q) ||
      p.name.toLowerCase().includes(q) ||
      p.location.toLowerCase().includes(q) ||
      p.picManager.toLowerCase().includes(q)
    );
  });

  const activeCount = properties.filter((p) => p.status === "Aktif").length;
  const totalUnits = units.length;
  const occupiedUnits = units.filter((u) => u.status === "Terisi").length;

  const openCreate = () => {
    setEditing(null);
    setCode("");
    setName("");
    setLocation("");
    setAddress("");
    setIplDefault("18.000");
    setPicManager("MAP - Muhammad Arif Pratama");
    setStatus("Aktif");
    setErrorMsg("");
    setModalOpen(true);
  };

  const openEdit = (item: MasterProperty) => {
    setEditing(item);
    setCode(item.code);
    setName(item.name);
    setLocation(item.location);
    setAddress(item.address);
    setIplDefault(formatCurrencyInput(String(item.iplDefault)));
    setPicManager(item.picManager);
    setStatus(item.status);
    setErrorMsg("");
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim() || !name.trim() || !location.trim()) {
      await dialog.notify({
        title: "Data belum lengkap",
        message: "Kode Property, Nama Property, dan Lokasi wajib diisi.",
      });
      return;
    }
    const okSave = await dialog.confirm({
      title: editing ? "Simpan perubahan property?" : "Tambah property baru?",
      message: `Data property ${code.trim().toUpperCase()} — ${name.trim()} akan disimpan.`,
      confirmText: "Ya, Simpan",
    });
    if (!okSave) return;
    const iplNum = Number(iplDefault.replace(/\D/g, "")) || 0;
    const payload = {
      code: code.trim().toUpperCase(),
      name: name.trim(),
      location: location.trim(),
      address: address.trim() || location.trim(),
      iplDefault: iplNum,
      picManager: picManager.trim(),
      status,
    };

    if (editing) {
      updateProperty(editing.id, payload);
    } else {
      addProperty(payload);
    }
    setModalOpen(false);
  };

  const inputCls =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#F5B417] focus:ring-2 focus:ring-[#F5B417]/15";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Master Data Property</h1>
          <p className="text-xs text-slate-500">
            Kelola daftar apartemen/gedung, tarif IPL default, alamat, dan PIC pengelola properti.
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
            Tambah Property
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Property</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-50 text-[#D49700]">
              <Building2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{properties.length}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">{activeCount} property aktif</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Unit Terdaftar</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
              <MapPin className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">{totalUnits}</div>
          <div className="mt-0.5 text-[11px] text-slate-500">Tersebar di semua properti</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Okupansi Unit</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900">
            {occupiedUnits} / {totalUnits}
          </div>
          <div className="mt-0.5 text-[11px] text-slate-500">
            {totalUnits > 0 ? Math.round((occupiedUnits / totalUnits) * 100) : 0}% unit terisi
          </div>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex items-center gap-1.5">
          {(["Semua", "Aktif", "Non-Aktif"] as const).map((tab) => {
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

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari kode, nama property, lokasi..."
            className="h-9 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 text-xs text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#F5B417]"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Kode</th>
                <th className="px-4 py-3">Nama Property &amp; Alamat</th>
                <th className="px-4 py-3">Wilayah</th>
                <th className="px-4 py-3">Unit (Terisi)</th>
                <th className="px-4 py-3">IPL / m²</th>
                <th className="px-4 py-3">PIC Pengelola</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center text-sm text-slate-500">
                    Tidak ada data property yang sesuai.
                  </td>
                </tr>
              ) : (
                filtered.map((item) => {
                  const propUnits = units.filter((u) => u.kodeProperty === item.code);
                  const propOccupied = propUnits.filter((u) => u.status === "Terisi").length;
                  return (
                    <tr key={item.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3.5">
                        <span className="inline-flex rounded-md bg-amber-50 px-2.5 py-1 text-xs font-bold text-[#B47B00]">
                          {item.code}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-semibold text-slate-900">{item.name}</div>
                        <div className="mt-0.5 text-[11px] text-slate-500">{item.address}</div>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{item.location}</td>
                      <td className="px-4 py-3.5">
                        <span className="font-semibold text-slate-900">{propUnits.length}</span>{" "}
                        <span className="text-slate-500">({propOccupied} terisi)</span>
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-slate-800">
                        Rp {item.iplDefault.toLocaleString("id-ID")} <span className="text-[11px] font-normal text-slate-400">/ m²</span>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700">{item.picManager}</td>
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
                    message: `Hapus property ${item.code} — ${item.name}?`,
                    confirmText: "Ya, Hapus",
                    variant: "danger",
                  })
                ) {
                  deleteProperty(item.id);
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

      {/* Modal Tambah / Edit Property */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setModalOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <h2 className="text-base font-bold text-slate-900">
                {editing ? "Edit Master Property" : "Tambah Property Baru"}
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
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Kode Property <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value)}
                    placeholder="Contoh: FHL-06"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Status
                  </label>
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
                  Nama Property <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: FamilHaus Senopati"
                  className={inputCls}
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    Wilayah / Kota <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Jakarta Selatan"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                    IPL / m²
                  </label>
                  <div className="flex h-10 overflow-hidden rounded-lg border border-slate-200">
                    <span className="flex items-center border-r border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-600">
                      Rp
                    </span>
                    <input
                      type="text"
                      value={iplDefault}
                      onChange={(e) => setIplDefault(formatCurrencyInput(e.target.value))}
                      className="w-full px-3 text-sm text-slate-800 outline-none"
                    />
                    <span className="flex items-center border-l border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-500">
                      / m²
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Alamat Lengkap
                </label>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Jalan, nomor, kecamatan..."
                  className={inputCls}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  PIC Pengelola Property
                </label>
                <select
                  value={picManager}
                  onChange={(e) => setPicManager(e.target.value)}
                  className={inputCls}
                >
                  {pics.filter((p) => p.status === "Aktif").map((pic) => {
                    const label = `${pic.code} - ${pic.name}`;
                    return (
                      <option key={pic.code} value={label}>
                        {label}
                      </option>
                    );
                  })}
                </select>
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
                  {editing ? "Simpan Perubahan" : "Simpan Property"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ExcelImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Excel — Data Property"
        templateFilename="Template_Master_Property.xlsx"
        fields={PROPERTY_IMPORT_FIELDS}
        onImport={(rows) => {
          let count = 0;
          rows.forEach((r) => {
            const propCode = (r.code || "").trim().toUpperCase();
            const propName = (r.name || "").trim();
            if (!propCode || !propName) return;
            const iplNum = Number((r.iplDefault || "").replace(/[^\d]/g, "")) || 0;
            const st =
              (r.status || "").toLowerCase().includes("non") ? "Non-Aktif" : "Aktif";
            addProperty({
              code: propCode,
              name: propName,
              location: (r.location || "Jakarta").trim(),
              address: (r.address || "").trim(),
              iplDefault: iplNum,
              picManager: (r.picManager || "MAP - Muhammad Arif Pratama").trim(),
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

const PROPERTY_IMPORT_FIELDS: ImportFieldDef[] = [
  {
    key: "code",
    label: "Kode Property",
    required: true,
    synonyms: ["kode", "code", "kode property", "kode properti", "property code"],
    example: "FHL-05",
  },
  {
    key: "name",
    label: "Nama Property",
    required: true,
    synonyms: ["nama", "name", "nama property", "nama properti", "apartemen", "gedung"],
    example: "FamilHaus Sudirman",
  },
  {
    key: "location",
    label: "Wilayah / Kota",
    synonyms: ["wilayah", "kota", "location", "city", "area"],
    example: "Jakarta Selatan",
  },
  {
    key: "address",
    label: "Alamat Lengkap",
    synonyms: ["alamat", "address", "alamat lengkap", "lokasi"],
    example: "Jl. Jend. Sudirman Kav. 10",
  },
  {
    key: "iplDefault",
    label: "IPL Default / m2 (Rp)",
    synonyms: ["ipl", "ipl default", "tarif ipl", "ipl m2", "ipl/m2"],
    example: "18000",
  },
  {
    key: "picManager",
    label: "PIC Pengelola",
    synonyms: ["pic", "pic pengelola", "manager", "penanggung jawab"],
    example: "MAP - Muhammad Arif Pratama",
  },
  {
    key: "status",
    label: "Status (Aktif / Non-Aktif)",
    synonyms: ["status", "aktif"],
    example: "Aktif",
  },
];
