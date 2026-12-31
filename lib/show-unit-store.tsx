"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import { ShowUnitRequest, ShowUnitStatus } from "./types";

const STORAGE_KEY = "fhl_show_unit_requests_clean_v5";

const INITIAL_SHOW_UNITS: ShowUnitRequest[] = [];

interface ShowUnitContextValue {
  requests: ShowUnitRequest[];
  addRequest: (
    data: Omit<ShowUnitRequest, "id" | "status" | "createdAt">
  ) => ShowUnitRequest;
  updateRequest: (id: string, data: Partial<ShowUnitRequest>) => void;
  updateStatus: (id: string, status: ShowUnitStatus) => void;
  deleteRequest: (id: string) => void;
}

const ShowUnitContext = createContext<ShowUnitContextValue | null>(null);

let cachedRaw: string | null = null;
let cachedParsed: ShowUnitRequest[] = INITIAL_SHOW_UNITS;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): ShowUnitRequest[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as ShowUnitRequest[];
      if (Array.isArray(parsed)) {
        cachedParsed = parsed;
        return cachedParsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_SHOW_UNITS;
}

function getServerSnapshot(): ShowUnitRequest[] {
  return INITIAL_SHOW_UNITS;
}

function writeSnapshot(next: ShowUnitRequest[]) {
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

export function ShowUnitProvider({ children }: { children: React.ReactNode }) {
  const requests = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const addRequest = useCallback(
    (data: Omit<ShowUnitRequest, "id" | "status" | "createdAt">) => {
      const current = getSnapshot();
      const nextNum = current.length + 1;
      const padded = String(nextNum).padStart(3, "0");
      const created: ShowUnitRequest = {
        ...data,
        id: `SU-2026-${padded}`,
        status: "Terjadwal",
        createdAt: new Date().toISOString(),
      };
      writeSnapshot([created, ...current]);
      return created;
    },
    []
  );

  const updateRequest = useCallback(
    (id: string, data: Partial<ShowUnitRequest>) => {
      const current = getSnapshot();
      writeSnapshot(
        current.map((item) => (item.id === id ? { ...item, ...data } : item))
      );
    },
    []
  );

  const updateStatus = useCallback(
    (id: string, status: ShowUnitStatus) => {
      const current = getSnapshot();
      writeSnapshot(
        current.map((item) => (item.id === id ? { ...item, status } : item))
      );
    },
    []
  );

  const deleteRequest = useCallback((id: string) => {
    const current = getSnapshot();
    writeSnapshot(current.filter((item) => item.id !== id));
  }, []);

  return (
    <ShowUnitContext.Provider
      value={{
        requests,
        addRequest,
        updateRequest,
        updateStatus,
        deleteRequest,
      }}
    >
      {children}
    </ShowUnitContext.Provider>
  );
}

export function useShowUnits() {
  const ctx = useContext(ShowUnitContext);
  if (!ctx) {
    throw new Error("useShowUnits must be used within a ShowUnitProvider");
  }
  return ctx;
}
