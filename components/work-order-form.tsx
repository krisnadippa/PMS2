"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Save, X } from "lucide-react";
import { useWorkOrders } from "@/lib/maintenance-store";
import { useMasterData } from "@/lib/master-data-store";
import { useMaterials } from "@/lib/material-store";
import { Time24hInput } from "@/components/time-24h-input";
import {
  PaymentStatus,
  VENDOR_CODES,
  WAREHOUSE_MATERIALS,
  WORK_JOB_CODES,
  WorkOrderMaterial,
  WorkOrderRequest,
  WorkOrderStatus,
  formatCurrencyInput,
} from "@/lib/types";

interface WorkOrderFormProps {
  initialRecord?: WorkOrderRequest;
}

function parseCurrency(val: string): number {
  const digits = val.replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function formatNumber(n: number): string {
  return String(Math.max(0, Math.round(n))).replace(
    /\B(?=(\d{3})+(?!\d))/g,
    "."
  );
}

export function WorkOrderForm({ initialRecord }: WorkOrderFormProps) {
  const router = useRouter();
  const { properties, units } = useMasterData();
  const { vendors } = useMaterials();
  const activeProperties = properties.filter((p) => p.status === "Aktif");
  const { addWorkOrder, updateWorkOrder } = useWorkOrders();
  const isEdit = Boolean(initialRecord);

  const [kodeProperty, setKodeProperty] = useState(
    initialRecord?.kodeProperty ?? ""
  );
  const effectiveKodeProperty = activeProperties.some((p) => p.code === kodeProperty)
    ? kodeProperty
    : activeProperties[0]?.code || kodeProperty;
  const [nomorProperty, setNomorProperty] = useState(
    initialRecord?.nomorProperty ?? ""
  );
  const [requestOleh, setRequestOleh] = useState(
    initialRecord?.requestOleh ?? "FHL"
  );
  const [keluhan, setKeluhan] = useState(initialRecord?.keluhan ?? "");
  const [tanggalPengerjaan, setTanggalPengerjaan] = useState(
    initialRecord?.tanggalPengerjaan ?? "2026-12-18"
  );
  const [jamMulai, setJamMulai] = useState(initialRecord?.jamMulai ?? "10:00");
  const [jamSelesai, setJamSelesai] = useState(
    initialRecord?.jamSelesai ?? "11:00"
  );
  const [kodePekerjaan, setKodePekerjaan] = useState(
    initialRecord?.kodePekerjaan ?? "Teknis"
  );
  const [kodeVendor, setKodeVendor] = useState(
    initialRecord?.kodeVendor ?? "Int"
  );
  const [namaPetugas, setNamaPetugas] = useState(
    initialRecord?.namaPetugas ?? ""
  );
  const [pekerjaan, setPekerjaan] = useState(initialRecord?.pekerjaan ?? "");
  const [quantityStr, setQuantityStr] = useState<string>(
    String(initialRecord?.quantity ?? 1)
  );
  const quantity = Math.max(1, Number(quantityStr) || 1);
  const [satuan, setSatuan] = useState(initialRecord?.satuan ?? "Unit");
  const [materials, setMaterials] = useState<WorkOrderMaterial[]>(
    initialRecord?.materials && initialRecord.materials.length > 0
      ? initialRecord.materials
      : [{ id: "mat-1", materialName: "", qty: 1 }]
  );
  const [hargaSatuan, setHargaSatuan] = useState(
    initialRecord?.hargaSatuan ?? "90.000"
  );
  const [biayaAdmin, setBiayaAdmin] = useState(
    initialRecord?.biayaAdmin ?? "0"
  );
  const [statusPekerjaan, setStatusPekerjaan] = useState<WorkOrderStatus>(
    initialRecord?.statusPekerjaan ?? "Baru"
  );
  const [statusPembayaran, setStatusPembayaran] = useState<PaymentStatus>(
    initialRecord?.statusPembayaran ?? "Unpaid"
  );
  const [kodePembayaran, setKodePembayaran] = useState(
    initialRecord?.kodePembayaran ?? "Owner"
  );
  const [catatanPekerjaan, setCatatanPekerjaan] = useState(
    initialRecord?.catatanPekerjaan ?? ""
  );

  const [formError, setFormError] = useState<string | null>(null);

  const availableUnits = units.filter(
    (u) => u.kodeProperty === effectiveKodeProperty
  );

  const hargaTotalFormatted = useMemo(() => {
    const unitPrice = parseCurrency(hargaSatuan);
    const adminFee = parseCurrency(biayaAdmin);
    const qty = Math.max(1, quantity || 1);
    return formatNumber(qty * unitPrice + adminFee);
  }, [hargaSatuan, biayaAdmin, quantity]);

  const handlePropertyChange = (nextProp: string) => {
    setKodeProperty(nextProp);
    const valid = new Set(
      units.filter((u) => u.kodeProperty === nextProp).map((u) => u.unitNo)
    );
    if (!valid.has(nomorProperty)) setNomorProperty("");
  };

  const handleAddMaterial = () => {
    setMaterials((prev) => [
      ...prev,
      {
        id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        materialName: "",
        qty: 1,
      },
    ]);
  };

  const handleUpdateMaterial = (
    id: string,
    patch: Partial<WorkOrderMaterial>
  ) => {
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m))
    );
  };

  const handleRemoveMaterial = (id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !effectiveKodeProperty ||
      !nomorProperty ||
      !keluhan.trim() ||
      !tanggalPengerjaan ||
      !jamMulai ||
      !jamSelesai ||
      !namaPetugas.trim() ||
      !pekerjaan.trim()
    ) {
      setFormError("Mohon lengkapi seluruh field bertanda * pada Work Order.");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    setFormError(null);
    const cleanedMaterials = materials.filter((m) => m.materialName !== "");
    const payload = {
      kodeProperty: effectiveKodeProperty,
      nomorProperty,
      requestOleh,
      keluhan: keluhan.trim(),
      tanggalPengerjaan,
      jamMulai,
      jamSelesai,
      kodePekerjaan,
      kodeVendor,
      namaPetugas: namaPetugas.trim(),
      pekerjaan: pekerjaan.trim(),
      quantity: Math.max(1, quantity || 1),
      satuan,
      materials: cleanedMaterials,
      hargaSatuan: hargaSatuan || "0",
      biayaAdmin: biayaAdmin || "0",
      hargaTotal: hargaTotalFormatted,
      statusPekerjaan,
      statusPembayaran,
      kodePembayaran,
      catatanPekerjaan: catatanPekerjaan.trim(),
    };

    if (isEdit && initialRecord) {
      updateWorkOrder(initialRecord.id, payload);
      router.push(
        `/maintenance?updated=${encodeURIComponent(initialRecord.id)}`
      );
    } else {
      const created = addWorkOrder(payload);
      router.push(`/maintenance?created=${encodeURIComponent(created.id)}`);
    }
  };

  const inputBase =
    "h-10 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 transition-colors";
  const groupWrap =
    "flex h-10 w-full rounded-xl border border-slate-200 bg-white overflow-hidden focus-within:border-[#EA580C] focus-within:ring-2 focus-within:ring-orange-100 transition-colors";
  const groupInput =
    "flex-1 min-w-0 px-3 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none bg-transparent";

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link
          href="/maintenance"
          className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-slate-50 transition-colors shrink-0"
          aria-label="Kembali ke List Work Order"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-[22px] font-bold text-slate-900 tracking-tight">
            {isEdit
              ? `Edit Work Order — ${initialRecord?.id}`
              : "Work Order Request"}
          </h1>
          <p className="text-[13px] text-slate-500 mt-0.5">
            Catat keluhan, jadwal pengerjaan teknisi/vendor, material gudang, dan
            biaya work order.
          </p>
        </div>
      </div>

      {formError && (
        <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-medium text-rose-700">
          {formError}
        </div>
      )}

      {/* Main Card */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
        {/* Baris 1: Property, Unit, Request Oleh */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kode Property <span className="text-rose-500">*</span>
            </label>
            <select
              value={effectiveKodeProperty}
              onChange={(e) => handlePropertyChange(e.target.value)}
              className={inputBase}
            >
              {activeProperties.map((p) => (
                <option key={p.id} value={p.code}>
                  {p.code} — {p.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nomor Property <span className="text-rose-500">*</span>
            </label>
            <select
              value={nomorProperty}
              onChange={(e) => setNomorProperty(e.target.value)}
              className={inputBase}
            >
              <option value="">Pilih</option>
              {availableUnits.map((u) => (
                <option key={u.id} value={u.unitNo}>
                  {u.unitId ? `${u.unitId} — ` : ""}
                  {u.unitNo} ({u.type})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Request Oleh <span className="text-rose-500">*</span>
            </label>
            <select
              value={requestOleh}
              onChange={(e) => setRequestOleh(e.target.value)}
              className={inputBase}
            >
              <option value="FHL">FHL</option>
              <option value="Tenant">Tenant</option>
              <option value="Owner">Owner</option>
              <option value="Security">Security</option>
              <option value="Management">Management</option>
            </select>
          </div>
        </div>

        {/* Keluhan / Order * */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Keluhan / Order <span className="text-rose-500">*</span>
            </label>
            <span className="text-[11px] text-slate-400 tabular-nums">
              {keluhan.length}/100
            </span>
          </div>
          <input
            type="text"
            maxLength={100}
            value={keluhan}
            onChange={(e) => setKeluhan(e.target.value)}
            placeholder="Ketik keluhan atau order"
            className={inputBase}
          />
        </div>

        {/* Baris 2: Jadwal Pengerjaan & Kode */}
        <div className="pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Tanggal Pengerjaan <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              value={tanggalPengerjaan}
              onChange={(e) => setTanggalPengerjaan(e.target.value)}
              className={inputBase}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Jam Mulai <span className="text-rose-500">*</span>
            </label>
            <div className={groupWrap}>
              <Time24hInput
                value={jamMulai}
                onChange={setJamMulai}
                className="border-0 rounded-none h-full"
              />
              <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-l border-slate-200">
                WIB
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Jam Selesai <span className="text-rose-500">*</span>
            </label>
            <div className={groupWrap}>
              <Time24hInput
                value={jamSelesai}
                onChange={setJamSelesai}
                className="border-0 rounded-none h-full"
              />
              <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-l border-slate-200">
                WIB
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kode Pekerjaan <span className="text-rose-500">*</span>
            </label>
            <select
              value={kodePekerjaan}
              onChange={(e) => setKodePekerjaan(e.target.value)}
              className={inputBase}
            >
              {WORK_JOB_CODES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Baris 3: Vendor, Petugas, Pekerjaan, Qty & Satuan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kode Vendor <span className="text-rose-500">*</span>
            </label>
            <select
              value={kodeVendor}
              onChange={(e) => {
                const val = e.target.value;
                setKodeVendor(val);
                const found = vendors.find((v) => v.id === val);
                if (found && !namaPetugas.trim()) {
                  setNamaPetugas(found.namaVendor);
                }
              }}
              className={inputBase}
            >
              {VENDOR_CODES.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
              {vendors.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.id} — {v.namaVendor}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Nama Petugas <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={namaPetugas}
              onChange={(e) => setNamaPetugas(e.target.value)}
              placeholder="Ketik Nama"
              className={inputBase}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Pekerjaan <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={pekerjaan}
              onChange={(e) => setPekerjaan(e.target.value)}
              placeholder="Contoh: Cuci AC / Daftar Parkir"
              className={inputBase}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Quantity <span className="text-rose-500">*</span>
            </label>
            <div className={groupWrap}>
              <input
                type="text"
                inputMode="numeric"
                value={quantityStr}
                onChange={(e) =>
                  setQuantityStr(e.target.value.replace(/\D/g, ""))
                }
                placeholder="1"
                className={groupInput}
              />
              <select
                aria-label="Satuan"
                value={satuan}
                onChange={(e) => setSatuan(e.target.value)}
                className="px-2.5 bg-slate-50 text-xs font-semibold text-slate-700 border-l border-slate-200 focus:outline-none"
              >
                <option value="Unit">Unit</option>
                <option value="Pcs">Pcs</option>
                <option value="Set">Set</option>
                <option value="Titik">Titik</option>
                <option value="Lot">Lot</option>
              </select>
            </div>
          </div>
        </div>

        {/* Material Gudang (Opsional) */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              Material Gudang (Opsional)
            </span>
            <button
              type="button"
              onClick={handleAddMaterial}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-orange-200 bg-[#FFF7ED] hover:bg-orange-100/70 text-[#EA580C] text-xs font-semibold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Material
            </button>
          </div>

          {materials.length > 0 && (
            <div className="space-y-2.5">
              {materials.map((mat) => (
                <div
                  key={mat.id}
                  className="grid grid-cols-12 gap-3 items-center"
                >
                  <div className="col-span-8 sm:col-span-9">
                    <select
                      value={mat.materialName}
                      onChange={(e) =>
                        handleUpdateMaterial(mat.id, {
                          materialName: e.target.value,
                        })
                      }
                      className={inputBase}
                    >
                      <option value="">-- Pilih Material --</option>
                      {WAREHOUSE_MATERIALS.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-3 sm:col-span-2">
                    <input
                      type="number"
                      min={1}
                      value={mat.qty}
                      onChange={(e) =>
                        handleUpdateMaterial(mat.id, {
                          qty: Number(e.target.value) || 1,
                        })
                      }
                      className={inputBase}
                    />
                  </div>
                  <div className="col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => handleRemoveMaterial(mat.id)}
                      className="w-9 h-9 rounded-lg border border-slate-200 text-rose-500 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
                      aria-label="Hapus material"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Biaya & Status (2 baris x 3 kolom sejajar) */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Harga Satuan <span className="text-rose-500">*</span>
              </label>
              <div className={groupWrap}>
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={hargaSatuan}
                  onChange={(e) =>
                    setHargaSatuan(formatCurrencyInput(e.target.value))
                  }
                  placeholder="90.000"
                  className={groupInput}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Biaya Admin <span className="text-rose-500">*</span>
              </label>
              <div className={groupWrap}>
                <span className="px-3 flex items-center bg-slate-50 text-xs font-semibold text-slate-600 border-r border-slate-200">
                  Rp
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={biayaAdmin}
                  onChange={(e) =>
                    setBiayaAdmin(formatCurrencyInput(e.target.value))
                  }
                  placeholder="0"
                  className={groupInput}
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Harga Total <span className="text-rose-500">*</span>
              </label>
              <div className="flex h-10 w-full rounded-xl border border-orange-200 bg-[#FFF7ED] px-3.5 items-center justify-between">
                <span className="text-xs font-semibold text-slate-600">Rp</span>
                <span className="text-sm font-bold text-[#EA580C] tabular-nums">
                  {hargaTotalFormatted}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Status Pekerjaan <span className="text-rose-500">*</span>
              </label>
              <select
                value={statusPekerjaan}
                onChange={(e) =>
                  setStatusPekerjaan(e.target.value as WorkOrderStatus)
                }
                className={inputBase}
              >
                <option value="Baru">Baru</option>
                <option value="Pengecekan">Pengecekan</option>
                <option value="Pengerjaan">Pengerjaan</option>
                <option value="Selesai">Selesai</option>
                <option value="Batal">Batal</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Status Pembayaran <span className="text-rose-500">*</span>
              </label>
              <select
                value={statusPembayaran}
                onChange={(e) =>
                  setStatusPembayaran(e.target.value as PaymentStatus)
                }
                className={inputBase}
              >
                <option value="Unpaid">Unpaid</option>
                <option value="Paid">Paid</option>
                <option value="Partial">Partial</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Kode Pembayaran <span className="text-rose-500">*</span>
              </label>
              <select
                value={kodePembayaran}
                onChange={(e) => setKodePembayaran(e.target.value)}
                className={inputBase}
              >
                <option value="Owner">Owner</option>
                <option value="Tenant">Tenant</option>
                <option value="Management">Management</option>
              </select>
            </div>
          </div>
        </div>

        {/* Catatan Pekerjaan */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            Catatan Pekerjaan
          </label>
          <textarea
            rows={3}
            value={catatanPekerjaan}
            onChange={(e) => setCatatanPekerjaan(e.target.value)}
            placeholder="Catatan tambahan terkait pekerjaan atau temuan di lapangan..."
            className="w-full rounded-xl border border-slate-200 bg-white p-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:border-[#EA580C] focus:outline-none focus:ring-2 focus:ring-orange-100 resize-none"
          />
        </div>

        {/* Submit Bar */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
          <Link
            href="/maintenance"
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 transition-colors"
          >
            Batal
          </Link>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {isEdit ? "Simpan Perubahan" : "Simpan Work Order"}
          </button>
        </div>
      </div>
    </form>
  );
}
