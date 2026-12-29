"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import { AdmissionStatus, TenantAdmission } from "./types";

const STORAGE_KEY = "fhl_tenant_admissions_clean_v2";

const INITIAL_ADMISSIONS: TenantAdmission[] = [];

interface AdmissionContextValue {
  admissions: TenantAdmission[];
  addAdmission: (
    data: Omit<TenantAdmission, "id" | "status" | "createdAt"> & {
      status?: AdmissionStatus;
    }
  ) => TenantAdmission;
  updateAdmission: (id: string, data: Partial<TenantAdmission>) => void;
  updateAdmissionStatus: (id: string, status: AdmissionStatus) => void;
  deleteAdmission: (id: string) => void;
}

const AdmissionContext = createContext<AdmissionContextValue | null>(null);

let cachedRaw: string | null = null;
let cachedParsed: TenantAdmission[] = INITIAL_ADMISSIONS;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  const onCustom = () => listener();
  window.addEventListener("storage", onStorage);
  window.addEventListener("fhl_admission_updated", onCustom);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("fhl_admission_updated", onCustom);
  };
}

function getSnapshot(): TenantAdmission[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as TenantAdmission[];
      if (Array.isArray(parsed)) {
        cachedParsed = parsed;
        return cachedParsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_ADMISSIONS;
}

function getServerSnapshot(): TenantAdmission[] {
  return INITIAL_ADMISSIONS;
}

function writeSnapshot(next: TenantAdmission[]) {
  const serialized = JSON.stringify(next);
  cachedRaw = serialized;
  cachedParsed = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Ignore storage errors
  }
  listeners.forEach((l) => l());
}

export function AdmissionProvider({ children }: { children: React.ReactNode }) {
  const admissions = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const addAdmission = useCallback(
    (
      data: Omit<TenantAdmission, "id" | "status" | "createdAt"> & {
        status?: AdmissionStatus;
      }
    ) => {
      const current = getSnapshot();
      const nextNum = current.length + 1;
      const padded = String(nextNum).padStart(3, "0");
      const created: TenantAdmission = {
        ...data,
        id: `ADM-2026-${padded}`,
        status: data.status ?? (data.signedContractFile ? "Aktif" : "Menunggu TTD"),
        createdAt: new Date().toISOString(),
      };
      writeSnapshot([created, ...current]);
      return created;
    },
    []
  );

  const updateAdmission = useCallback(
    (id: string, data: Partial<TenantAdmission>) => {
      const current = getSnapshot();
      writeSnapshot(
        current.map((item) => (item.id === id ? { ...item, ...data } : item))
      );
    },
    []
  );

  const updateAdmissionStatus = useCallback(
    (id: string, status: AdmissionStatus) => {
      const current = getSnapshot();
      writeSnapshot(
        current.map((item) => (item.id === id ? { ...item, status } : item))
      );
    },
    []
  );

  const deleteAdmission = useCallback((id: string) => {
    const current = getSnapshot();
    writeSnapshot(current.filter((item) => item.id !== id));
  }, []);

  return (
    <AdmissionContext.Provider
      value={{
        admissions,
        addAdmission,
        updateAdmission,
        updateAdmissionStatus,
        deleteAdmission,
      }}
    >
      {children}
    </AdmissionContext.Provider>
  );
}

export function useAdmissions() {
  const ctx = useContext(AdmissionContext);
  if (!ctx) {
    throw new Error("useAdmissions must be used within an AdmissionProvider");
  }
  return ctx;
}
