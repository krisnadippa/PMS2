"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import { ShowUnitRequest, ShowUnitStatus } from "./types";

const STORAGE_KEY = "fhl_show_unit_requests_v2";

const INITIAL_SHOW_UNITS: ShowUnitRequest[] = [
  {
    id: "SU-2026-001",
    nama: "Clarissa Wijaya",
    noWhatsapp: "0812 - 8801 - 1001",
    tanggalShowUnit: "2026-12-06",
    jamShowUnit: "14:00",
    rencanaCheckIn: "2026-12-10",
    referral: "Agen",
    namaReferral: "Properti Kita (Rendy)",
    kodeProperty: "FHL-01",
    kodePic: "PIC-01",
    typeUnit: "Studio",
    rangeBudget: "4.800.000",
    catatanAwal: "Cari unit Studio siap huni dekat lift.",
    status: "Deal",
    createdAt: "2026-12-05T10:00:00.000Z",
    doneShowUnits: [
      { id: "done-1", unitNo: "FHL01 - 101", photos: [null, null, null, null] },
    ],
  },
  {
    id: "SU-2026-002",
    nama: "Dimas Anggara",
    noWhatsapp: "0857 - 9902 - 2002",
    tanggalShowUnit: "2026-12-12",
    jamShowUnit: "11:00",
    rencanaCheckIn: "2026-12-20",
    referral: "Media Sosial",
    namaReferral: "Instagram @familhausliving",
    kodeProperty: "FHL-02",
    kodePic: "PIC-02",
    typeUnit: "1 BR",
    rangeBudget: "5.800.000",
    catatanAwal: "Survey unit 1 BR untuk kontrak 6 bulan.",
    status: "Selesai",
    createdAt: "2026-12-11T09:00:00.000Z",
    doneShowUnits: [
      { id: "done-2", unitNo: "FHL02 - A01", photos: [null, null, null, null] },
    ],
  },
  {
    id: "SU-2026-003",
    nama: "Nadia Kusuma",
    noWhatsapp: "0819 - 7703 - 3003",
    tanggalShowUnit: "2026-12-15",
    jamShowUnit: "16:00",
    rencanaCheckIn: "2026-12-25",
    referral: "Security",
    namaReferral: "Pak Hendra (Pos Utama)",
    kodeProperty: "FHL-03",
    kodePic: "PIC-03",
    typeUnit: "2 BR",
    rangeBudget: "8.500.000",
    catatanAwal: "Batal karena pindah lokasi kerja ke luar kota.",
    status: "Dibatalkan",
    createdAt: "2026-12-14T14:00:00.000Z",
  },
];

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
      if (Array.isArray(parsed) && parsed.length > 0) {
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
