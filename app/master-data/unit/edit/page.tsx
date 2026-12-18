"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, ExternalLink, Save, UserCheck } from "lucide-react";
import { useMasterData } from "@/lib/master-data-store";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";
import { useDialog } from "@/components/confirm-dialog";
import {
  MasterUnit,
  MasterUnitStatus,
  formatCurrencyInput,
  getPropertyLabel,
} from "@/lib/types";

const UNIT_TYPES = ["Studio", "1 BR", "2 BR", "3 BR", "Penthouse"];

function EditUnitForm({ unit }: { unit: MasterUnit }) {
  const router = useRouter();
  const dialog = useDialog();
  const { updateUnit } = useMasterData();
  const { admissions, addOwnerAdmission } = useOwnerShowUnits();

  const [unitNo, setUnitNo] = useState(unit.unitNo);
  const [type, setType] = useState(unit.type);
  const [floor, setFloor] = useState(unit.floor);
  const [luasSqm, setLuasSqm] = useState(String(unit.luasSqm || ""));
  const [harga, setHarga] = useState(
    unit.hargaSewaStandar ? formatCurrencyInput(String(unit.hargaSewaStandar)) : ""
  );
  const [status, setStatus] = useState<MasterUnitStatus>(unit.status);
  const [catatan, setCatatan] = useState(unit.catatan);

  const [ownerAdmissionId, setOwnerAdmissionId] = useState(unit.ownerAdmissionId || "");
  const [ownerName, setOwnerName] = useState(unit.ownerName || "");
  const [error, setError] = useState("");

  const selectedOwner = admissions.find((a) => a.id === ownerAdmissionId);

  const handlePickOwner = (id: string) => {
    setOwnerAdmissionId(id);
    const found = admissions.find((a) => a.id === id);
    if (found) setOwnerName(found.namaPemilik);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unitNo.trim()) {
      await dialog.notify({
        title: "Data belum lengkap",
        message: "Nomor Unit wajib diisi.",
      });
      return;
    }
    let finalOwnerId = ownerAdmissionId;
    const typedName = ownerName.trim();
    if (typedName && !selectedOwner) {
      const ok = await dialog.confirm({
        title: "Simpan sebagai Owner baru?",
        message: `Owner "${typedName}" belum ada di Data Owner. Data akan masuk ke Owner Admission berstatus Draft (belum lengkap) dan bisa dilengkapi kemudian.`,
        confirmText: "Ya, Simpan Owner & Unit",
      });
      if (!ok) return;
      const created = addOwnerAdmission({
        namaPemilik: typedName,
        email: "",
        noWhatsapp: "",
        noKtp: "",
        alamat: "",
        kodeProperty: unit.kodeProperty,
        noUnit: unitNo.trim(),
        tanggalSurvey: "",
        picSurvey: "",
        tanggalMulaiPks: "",
        tanggalSelesaiPks: "",
        masaKerjaSama: "12",
        dealOwner: "0",
        namaBank: "",
        noRekening: "",
        atasNamaRekening: typedName,
        catatanStandardisasi: "",
        tipeUnit: type,
        lantai: floor.trim(),
        ktpOwnerPhoto: null,
        pksSignedFile: null,
        unitPhotos: [null, null, null],
      });
      finalOwnerId = created.id;
    } else {
      const okSave = await dialog.confirm({
        title: "Simpan perubahan unit?",
        message: `Perubahan data unit ${unitNo.trim()} akan disimpan.`,
        confirmText: "Ya, Simpan",
      });
      if (!okSave) return;
    }
    updateUnit(unit.id, {
      unitNo: unitNo.trim(),
      type,
      floor: floor.trim() || "-",
      luasSqm: Number(luasSqm) || 0,
      hargaSewaStandar: Number(harga.replace(/\D/g, "")) || 0,
      status,
      catatan: catatan.trim(),
      ownerName: ownerName.trim() || undefined,
      ownerAdmissionId: finalOwnerId || undefined,
    });
    router.push("/master-data/unit");
  };

  const inputCls =
    "h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-[#EA580C] focus:ring-2 focus:ring-[#EA580C]/15";
  const labelCls = "mb-1.5 block text-xs font-semibold text-slate-700";

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/master-data/unit"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Edit Master Unit</h1>
            <p className="text-xs text-slate-500">
              {getPropertyLabel(unit.kodeProperty)} • {unit.unitNo}
            </p>
          </div>
        </div>
        <button
          type="submit"
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#EA580C] px-5 text-sm font-semibold text-white hover:bg-[#C2410C]"
        >
          <Save className="h-4 w-4" />
          Simpan Perubahan
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {/* Data Unit */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-5 border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
          Data Unit
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div>
            <label className={labelCls}>Property</label>
            <input
              type="text"
              value={getPropertyLabel(unit.kodeProperty)}
              disabled
              className={`${inputCls} bg-slate-50 text-slate-500`}
            />
          </div>
          <div>
            <label className={labelCls}>
              Nomor Unit <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={unitNo}
              onChange={(e) => setUnitNo(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Tipe Unit</label>
            <select value={type} onChange={(e) => setType(e.target.value)} className={inputCls}>
              {!UNIT_TYPES.includes(type) && <option value={type}>{type}</option>}
              {UNIT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Lantai</label>
            <input
              type="text"
              value={floor}
              onChange={(e) => setFloor(e.target.value)}
              placeholder="Lt. 5"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Luas (m²)</label>
            <input
              type="number"
              value={luasSqm}
              onChange={(e) => setLuasSqm(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Harga Sewa Standar / Bln</label>
            <div className="flex h-10 overflow-hidden rounded-lg border border-slate-200">
              <span className="flex items-center border-r border-slate-200 bg-slate-50 px-2.5 text-xs font-medium text-slate-600">
                Rp
              </span>
              <input
                type="text"
                value={harga}
                onChange={(e) => setHarga(formatCurrencyInput(e.target.value))}
                className="w-full px-3 text-sm text-slate-800 outline-none"
              />
            </div>
          </div>
          <div>
            <label className={labelCls}>Status Unit</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as MasterUnitStatus)}
              className={inputCls}
            >
              <option value="Tersedia">Tersedia</option>
              <option value="Terisi">Terisi</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
          <div className="md:col-span-4">
            <label className={labelCls}>Fasilitas / Catatan Unit</label>
            <textarea
              rows={2}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Kelengkapan furniture, kondisi AC, dll..."
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-[#EA580C]"
            />
          </div>
        </div>
      </div>

      {/* Owner */}
      <div className="rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="mb-5 flex items-center gap-2 border-b border-slate-100 pb-3 text-base font-bold text-slate-900">
          <UserCheck className="h-4 w-4 text-[#EA580C]" />
          Owner Unit
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelCls}>Pilih dari Data Owner (Owner Admission)</label>
            <select
              value={ownerAdmissionId}
              onChange={(e) => handlePickOwner(e.target.value)}
              className={inputCls}
            >
              <option value="">— Belum dipilih —</option>
              {admissions.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.namaPemilik} ({a.kodeProperty} • {a.noUnit})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Nama Owner</label>
            <input
              type="text"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              placeholder="Ketik nama owner jika belum ada di Owner Admission"
              className={inputCls}
            />
          </div>
        </div>

        {selectedOwner ? (
          <div className="mt-4 grid grid-cols-2 gap-3 text-xs md:grid-cols-4">
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">WhatsApp</div>
              <div className="mt-0.5 font-semibold text-slate-900">{selectedOwner.noWhatsapp}</div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Periode PKS</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {selectedOwner.tanggalMulaiPks} – {selectedOwner.tanggalSelesaiPks}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Rekening DSP</div>
              <div className="mt-0.5 font-semibold text-slate-900">
                {selectedOwner.namaBank} {selectedOwner.noRekening || "-"}
              </div>
            </div>
            <div className="rounded-lg bg-slate-50 p-3">
              <div className="text-slate-500">Status PKS</div>
              <div className="mt-0.5 font-semibold text-slate-900">{selectedOwner.status}</div>
            </div>
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            <span>
              Owner belum terhubung ke Owner Admission. Jika mengetik nama owner baru lalu menyimpan, owner otomatis masuk ke Data Owner sebagai Draft (belum lengkap) dan bisa dilengkapi di Owner Admission.
            </span>
            <Link
              href="/owner-admission/create"
              className="inline-flex items-center gap-1.5 font-semibold text-[#C2410C] hover:underline"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Buka Owner Admission
            </Link>
          </div>
        )}
      </div>
    </form>
  );
}

function Content() {
  const params = useSearchParams();
  const id = params.get("id");
  const { units } = useMasterData();
  const unit = units.find((u) => u.id === id);

  if (!unit) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-700">Data unit tidak ditemukan.</p>
        <Link
          href="/master-data/unit"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C2410C]"
        >
          Kembali ke Data Unit
        </Link>
      </div>
    );
  }
  return <EditUnitForm key={unit.id} unit={unit} />;
}

export default function EditMasterUnitPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Memuat data unit...
        </div>
      }
    >
      <Content />
    </Suspense>
  );
}
