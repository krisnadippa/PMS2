"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useSyncExternalStore,
} from "react";
import {
  MasterPic,
  MasterProperty,
  MasterUnit,
  MasterUnitStatus,
  OWNER_SURVEY_PICS,
  PIC_OPTIONS,
  PROPERTY_OPTIONS,
} from "./types";

const STORAGE_KEY = "fhl_master_data_v2";

interface MasterDataState {
  properties: MasterProperty[];
  units: MasterUnit[];
  pics: MasterPic[];
}

function buildInitialState(): MasterDataState {
  const addresses: Record<string, string> = {
    "FHL-01": "Jl. Jend. Sudirman Kav. 52-53, Jakarta Selatan",
    "FHL-02": "Jl. Kemang Raya No. 88, Jakarta Selatan",
    "FHL-03": "Jl. Imam Bonjol No. 45, Menteng, Jakarta Pusat",
    "FHL-04": "Jl. BSD Green Office Park, Tangerang Selatan",
    "FHL-05": "Jl. HR Rasuna Said Kav. C-11, Jakarta Selatan",
  };
  const ipls: Record<string, number> = {
    "FHL-01": 18000,
    "FHL-02": 16500,
    "FHL-03": 20000,
    "FHL-04": 15000,
    "FHL-05": 17500,
  };
  const managers: Record<string, string> = {
    "FHL-01": "MAP - Muhammad Arif Pratama",
    "FHL-02": "SAM - Samuel Wijaya",
    "FHL-03": "BDW - Budi Darmawan",
    "FHL-04": "KDP - Karina Dwi Putri",
    "FHL-05": "KRS - Krisna Pradipa",
  };

  const properties: MasterProperty[] = PROPERTY_OPTIONS.slice(0, 3).map((p, idx) => ({
    id: `MPROP-${String(idx + 1).padStart(3, "0")}`,
    code: p.code,
    name: p.name,
    location: p.location,
    address: addresses[p.code] || p.location,
    iplDefault: ipls[p.code] || 550000,
    picManager: managers[p.code] || "MAP - Muhammad Arif Pratama",
    status: "Aktif",
    createdAt: "2026-12-01T08:00:00.000Z",
  }));

  const units: MasterUnit[] = [
    {
      id: "MUNIT-001",
      unitId: "UNT-001",
      kodeProperty: "FHL-01",
      apartemen: "FamilHaus Sudirman",
      alamat: "Jl. Jend. Sudirman Kav. 45, Jakarta Selatan",
      tower: "Tower A",
      blok: "Blok A",
      unitNo: "FHL01 - 101",
      type: "Studio",
      floor: "Lt. 1",
      luasSqm: 28,
      ipl: 504000,
      kondisiUnit: "Fully Furnished (Baik)",
      hargaSewaStandar: 4800000,
      status: "Terisi",
      catatan: "Fully Furnished, AC, Water Heater, Kitchen Set",
      ownerName: "Hendra Kusuma",
      ownerAdmissionId: "OADM-2026-001",
      createdAt: "2026-12-01T08:00:00.000Z",
    },
    {
      id: "MUNIT-002",
      unitId: "UNT-002",
      kodeProperty: "FHL-02",
      apartemen: "FamilHaus Kemang",
      alamat: "Jl. Kemang Raya No. 18, Jakarta Selatan",
      tower: "Tower B",
      blok: "Blok A",
      unitNo: "FHL02 - A01",
      type: "1 BR",
      floor: "Lt. 1",
      luasSqm: 38,
      ipl: 684000,
      kondisiUnit: "Fully Furnished (Baik)",
      hargaSewaStandar: 5800000,
      status: "Terisi",
      catatan: "Fully Furnished, Balkon, Smart TV",
      ownerName: "Dewi Kartika",
      ownerAdmissionId: "OADM-2026-002",
      createdAt: "2026-12-08T08:00:00.000Z",
    },
    {
      id: "MUNIT-003",
      unitId: "UNT-003",
      kodeProperty: "FHL-03",
      apartemen: "FamilHaus Menteng",
      alamat: "Jl. HOS. Cokroaminoto No. 88, Jakarta Pusat",
      tower: "Tower North",
      blok: "Blok B",
      unitNo: "FHL03 - 02B",
      type: "2 BR",
      floor: "Lt. 2",
      luasSqm: 56,
      ipl: 1008000,
      kondisiUnit: "Fully Furnished (Siap Huni)",
      hargaSewaStandar: 8500000,
      status: "Tersedia",
      catatan: "Fully Furnished, 2 Kamar Mandi, Kitchen Set",
      ownerName: "Bambang Sutrisno",
      ownerAdmissionId: "OADM-2026-003",
      createdAt: "2026-12-14T08:00:00.000Z",
    },
  ];

  return { properties, units, pics: buildInitialPics() };
}

function buildInitialPics(): MasterPic[] {
  const owners: MasterPic[] = OWNER_SURVEY_PICS.map((p, i) => ({
    id: `MPIC-O${i + 1}`,
    code: p.code,
    name: p.name,
    role: "Owner Relations & Survey",
    noWhatsapp: "",
    status: "Aktif",
    createdAt: "2026-01-10T08:00:00.000Z",
  }));
  const tenants: MasterPic[] = PIC_OPTIONS.map((p, i) => ({
    id: `MPIC-T${i + 1}`,
    code: p.code,
    name: p.name,
    role: p.role,
    noWhatsapp: "",
    status: "Aktif",
    createdAt: "2026-01-10T08:00:00.000Z",
  }));
  return [...owners, ...tenants];
}

const INITIAL_STATE: MasterDataState = buildInitialState();

let cachedRaw: string | null = null;
let cachedSnapshot: MasterDataState = INITIAL_STATE;

function readStorage(): MasterDataState {
  if (typeof window === "undefined") return INITIAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
      cachedRaw = null;
      cachedSnapshot = INITIAL_STATE;
      return INITIAL_STATE;
    }
    if (raw === cachedRaw) return cachedSnapshot;
    const parsed = JSON.parse(raw) as Partial<MasterDataState>;
    cachedRaw = raw;
    cachedSnapshot = {
      properties: Array.isArray(parsed.properties) ? parsed.properties : INITIAL_STATE.properties,
      units: Array.isArray(parsed.units) ? parsed.units : INITIAL_STATE.units,
      pics: Array.isArray(parsed.pics) ? parsed.pics : INITIAL_STATE.pics,
    };
    return cachedSnapshot;
  } catch {
    return INITIAL_STATE;
  }
}

function writeStorage(next: MasterDataState) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next);
    cachedRaw = serialized;
    cachedSnapshot = next;
    window.localStorage.setItem(STORAGE_KEY, serialized);
    window.dispatchEvent(new Event("fhl_master_data_change"));
  } catch {
    // ignore storage quota errors
  }
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) callback();
  };
  const onCustom = () => callback();
  window.addEventListener("storage", onStorage);
  window.addEventListener("fhl_master_data_change", onCustom);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("fhl_master_data_change", onCustom);
  };
}

function getServerSnapshot(): MasterDataState {
  return INITIAL_STATE;
}

interface MasterDataContextValue {
  properties: MasterProperty[];
  units: MasterUnit[];
  pics: MasterPic[];
  addPic: (data: Omit<MasterPic, "id" | "createdAt">) => void;
  updatePic: (id: string, data: Partial<MasterPic>) => void;
  deletePic: (id: string) => void;
  linkOwnerUnit: (data: {
    kodeProperty: string;
    unitNo: string;
    type: string;
    floor: string;
    ownerName: string;
    ownerAdmissionId: string;
  }) => void;
  addProperty: (data: Omit<MasterProperty, "id" | "createdAt">) => MasterProperty;
  updateProperty: (id: string, data: Partial<MasterProperty>) => void;
  deleteProperty: (id: string) => void;
  addUnit: (data: Omit<MasterUnit, "id" | "createdAt">) => MasterUnit;
  updateUnit: (id: string, data: Partial<MasterUnit>) => void;
  updateUnitStatus: (id: string, status: MasterUnitStatus) => void;
  deleteUnit: (id: string) => void;
}

const MasterDataContext = createContext<MasterDataContextValue | null>(null);

export function MasterDataProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(subscribe, readStorage, getServerSnapshot);

  const addProperty = useCallback((data: Omit<MasterProperty, "id" | "createdAt">) => {
    const current = readStorage();
    const nextNum = current.properties.length + 1;
    const item: MasterProperty = {
      ...data,
      id: `MPROP-${String(nextNum).padStart(3, "0")}-${Date.now().toString().slice(-3)}`,
      createdAt: new Date().toISOString(),
    };
    writeStorage({ ...current, properties: [item, ...current.properties] });
    return item;
  }, []);

  const updateProperty = useCallback((id: string, data: Partial<MasterProperty>) => {
    const current = readStorage();
    writeStorage({
      ...current,
      properties: current.properties.map((p) => (p.id === id ? { ...p, ...data } : p)),
    });
  }, []);

  const deleteProperty = useCallback((id: string) => {
    const current = readStorage();
    writeStorage({
      ...current,
      properties: current.properties.filter((p) => p.id !== id),
    });
  }, []);

  const addUnit = useCallback((data: Omit<MasterUnit, "id" | "createdAt">) => {
    const current = readStorage();
    const nextNum = current.units.length + 1;
    const padded = String(nextNum).padStart(3, "0");
    const item: MasterUnit = {
      ...data,
      unitId: data.unitId?.trim() || `UNT-${padded}`,
      id: `MUNIT-${padded}-${Date.now().toString().slice(-3)}`,
      createdAt: new Date().toISOString(),
    };
    writeStorage({ ...current, units: [item, ...current.units] });
    return item;
  }, []);

  const updateUnit = useCallback((id: string, data: Partial<MasterUnit>) => {
    const current = readStorage();
    writeStorage({
      ...current,
      units: current.units.map((u) => (u.id === id ? { ...u, ...data } : u)),
    });
  }, []);

  const updateUnitStatus = useCallback((id: string, status: MasterUnitStatus) => {
    const current = readStorage();
    writeStorage({
      ...current,
      units: current.units.map((u) => (u.id === id ? { ...u, status } : u)),
    });
  }, []);

  const deleteUnit = useCallback((id: string) => {
    const current = readStorage();
    writeStorage({
      ...current,
      units: current.units.filter((u) => u.id !== id),
    });
  }, []);

  const addPic = useCallback((data: Omit<MasterPic, "id" | "createdAt">) => {
    const current = readStorage();
    const item: MasterPic = {
      ...data,
      id: `MPIC-${Date.now().toString().slice(-6)}`,
      createdAt: new Date().toISOString(),
    };
    writeStorage({ ...current, pics: [...current.pics, item] });
  }, []);

  const updatePic = useCallback((id: string, data: Partial<MasterPic>) => {
    const current = readStorage();
    writeStorage({
      ...current,
      pics: current.pics.map((p) => (p.id === id ? { ...p, ...data } : p)),
    });
  }, []);

  const deletePic = useCallback((id: string) => {
    const current = readStorage();
    writeStorage({ ...current, pics: current.pics.filter((p) => p.id !== id) });
  }, []);

  const linkOwnerUnit = useCallback(
    (data: {
      kodeProperty: string;
      unitNo: string;
      type: string;
      floor: string;
      ownerName: string;
      ownerAdmissionId: string;
    }) => {
      const current = readStorage();
      const unitNo = data.unitNo.trim();
      const existing = current.units.find(
        (u) =>
          u.kodeProperty === data.kodeProperty &&
          u.unitNo.toLowerCase() === unitNo.toLowerCase()
      );
      if (existing) {
        writeStorage({
          ...current,
          units: current.units.map((u) =>
            u.id === existing.id
              ? {
                  ...u,
                  type: data.type || u.type,
                  floor: data.floor || u.floor,
                  ownerName: data.ownerName,
                  ownerAdmissionId: data.ownerAdmissionId,
                }
              : u
          ),
        });
        return;
      }
      const item: MasterUnit = {
        id: `MUNIT-${Date.now().toString().slice(-6)}`,
        kodeProperty: data.kodeProperty,
        unitNo,
        type: data.type || "Studio",
        floor: data.floor || "-",
        luasSqm: 0,
        hargaSewaStandar: 0,
        status: "Tersedia",
        catatan: "",
        ownerName: data.ownerName,
        ownerAdmissionId: data.ownerAdmissionId,
        createdAt: new Date().toISOString(),
      };
      writeStorage({ ...current, units: [item, ...current.units] });
    },
    []
  );

  return (
    <MasterDataContext.Provider
      value={{
        properties: state.properties,
        units: state.units,
        pics: state.pics,
        addPic,
        updatePic,
        deletePic,
        linkOwnerUnit,
        addProperty,
        updateProperty,
        deleteProperty,
        addUnit,
        updateUnit,
        updateUnitStatus,
        deleteUnit,
      }}
    >
      {children}
    </MasterDataContext.Provider>
  );
}

export function useMasterData() {
  const ctx = useContext(MasterDataContext);
  if (!ctx) {
    throw new Error("useMasterData must be used within a MasterDataProvider");
  }
  return ctx;
}
