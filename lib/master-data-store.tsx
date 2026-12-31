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
  purgeLegacyFhlStorage,
} from "./types";

const STORAGE_KEY = "fhl_master_data_clean_v5";

interface MasterDataState {
  properties: MasterProperty[];
  units: MasterUnit[];
  pics: MasterPic[];
}

const INITIAL_STATE: MasterDataState = {
  properties: [],
  units: [],
  pics: [],
};

let cachedRaw: string | null = null;
let cachedSnapshot: MasterDataState = INITIAL_STATE;

function readStorage(): MasterDataState {
  if (typeof window === "undefined") return INITIAL_STATE;
  purgeLegacyFhlStorage();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_STATE));
      } catch {
        // Ignore quota error on empty init
      }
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
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedSnapshot = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    purgeLegacyFhlStorage();
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
      // ignore storage quota errors
    }
  }
  window.dispatchEvent(new Event("fhl_master_data_change"));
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
  importUnitsBulk: (
    newProperties: Omit<MasterProperty, "id" | "createdAt">[],
    newUnits: Omit<MasterUnit, "id" | "createdAt">[]
  ) => void;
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

  const importUnitsBulk = useCallback(
    (
      newProperties: Omit<MasterProperty, "id" | "createdAt">[],
      newUnits: Omit<MasterUnit, "id" | "createdAt">[]
    ) => {
      const current = readStorage();
      const nowIso = new Date().toISOString();
      const stamp = Date.now().toString().slice(-4);
      const createdProps: MasterProperty[] = newProperties.map((p, idx) => ({
        ...p,
        id: `MPROP-${String(current.properties.length + idx + 1).padStart(3, "0")}-${stamp}${idx}`,
        createdAt: nowIso,
      }));
      const createdUnits: MasterUnit[] = newUnits.map((u, idx) => {
        const padded = String(current.units.length + idx + 1).padStart(3, "0");
        return {
          ...u,
          unitId: u.unitId?.trim() || `UNT-${padded}`,
          id: `MUNIT-${padded}-${stamp}${idx}`,
          createdAt: nowIso,
        };
      });
      writeStorage({
        ...current,
        properties: [...createdProps.reverse(), ...current.properties],
        units: [...createdUnits.reverse(), ...current.units],
      });
    },
    []
  );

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
        importUnitsBulk,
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
