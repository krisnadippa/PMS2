"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import { AdditionalItemStatus, AdditionalRequestItem } from "./types";

const STORAGE_KEY = "fhl_additional_requests_v2";

const INITIAL_ITEMS: AdditionalRequestItem[] = [
  {
    id: "REQ-2026-001",
    category: "request",
    kodeProperty: "FHL-01",
    noUnit: "FHL01 - 101",
    nama: "Clarissa Wijaya",
    jenisRequest: "Extra Access Card",
    tagihKe: "Tenant",
    biaya: "150.000",
    keterangan: "Kartu akses tambahan untuk anggota keluarga.",
    status: "Selesai",
    createdAt: "2026-12-10T08:00:00.000Z",
  },
  {
    id: "PRK-2026-001",
    category: "parkir",
    noUnit: "FHL02 - A01",
    platNomor: "B 4512 KLM",
    jenisKendaraan: "MOTOR",
    nama: "Dimas Anggara",
    email: "dimas.a@email.com",
    biaya: "150.000",
    status: "Aktif",
    createdAt: "2026-12-14T09:30:00.000Z",
  },
  {
    id: "REQ-2026-002",
    category: "request",
    kodeProperty: "FHL-03",
    noUnit: "FHL03 - 02B",
    nama: "Nadia Kusuma",
    jenisRequest: "Deep Cleaning",
    tagihKe: "Owner",
    biaya: "350.000",
    keterangan: "Pembersihan menyeluruh sebelum serah terima unit.",
    status: "Diproses",
    createdAt: "2026-12-18T10:00:00.000Z",
  },
];

interface AdditionalContextValue {
  items: AdditionalRequestItem[];
  addItem: (
    data: Omit<AdditionalRequestItem, "id" | "status" | "createdAt">
  ) => AdditionalRequestItem;
  updateItemStatus: (id: string, status: AdditionalItemStatus) => void;
  deleteItem: (id: string) => void;
}

const AdditionalContext = createContext<AdditionalContextValue | null>(null);

let cachedRaw: string | null = null;
let cachedParsed: AdditionalRequestItem[] = INITIAL_ITEMS;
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

function getSnapshot(): AdditionalRequestItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as AdditionalRequestItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedParsed = parsed;
        return cachedParsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_ITEMS;
}

function getServerSnapshot(): AdditionalRequestItem[] {
  return INITIAL_ITEMS;
}

function writeSnapshot(next: AdditionalRequestItem[]) {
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

export function AdditionalProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const items = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const addItem = useCallback(
    (data: Omit<AdditionalRequestItem, "id" | "status" | "createdAt">) => {
      const current = getSnapshot();
      const sameCategoryCount =
        current.filter((i) => i.category === data.category).length + 1;
      const prefix = data.category === "parkir" ? "PRK" : "REQ";
      const padded = String(sameCategoryCount).padStart(3, "0");
      const created: AdditionalRequestItem = {
        ...data,
        id: `${prefix}-2026-${padded}`,
        status: data.category === "parkir" ? "Aktif" : "Menunggu",
        createdAt: new Date().toISOString(),
      };
      writeSnapshot([created, ...current]);
      return created;
    },
    []
  );

  const updateItemStatus = useCallback(
    (id: string, status: AdditionalItemStatus) => {
      const current = getSnapshot();
      writeSnapshot(
        current.map((item) => (item.id === id ? { ...item, status } : item))
      );
    },
    []
  );

  const deleteItem = useCallback((id: string) => {
    const current = getSnapshot();
    writeSnapshot(current.filter((item) => item.id !== id));
  }, []);

  return (
    <AdditionalContext.Provider
      value={{ items, addItem, updateItemStatus, deleteItem }}
    >
      {children}
    </AdditionalContext.Provider>
  );
}

export function useAdditionalRequests() {
  const ctx = useContext(AdditionalContext);
  if (!ctx) {
    throw new Error(
      "useAdditionalRequests must be used within an AdditionalProvider"
    );
  }
  return ctx;
}
