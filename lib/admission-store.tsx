"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import { AdmissionStatus, TenantAdmission } from "./types";

const STORAGE_KEY = "fhl_tenant_admissions_v3";

const INITIAL_ADMISSIONS: TenantAdmission[] = [
  {
    id: "ADM-2026-001",
    nama: "Clarissa Wijaya",
    email: "clarissa.w@email.com",
    noWhatsapp: "0812 - 8801 - 1001",
    idType: "KTP",
    noId: "3171045508950001",
    alamat: "Jl. Jend. Sudirman Kav. 52, Jakarta Selatan",
    tanggalShowUnit: "2026-12-06",
    tanggalCheckIn: "2026-12-10",
    referral: "Agen",
    namaReferral: "Properti Kita (Rendy)",
    kodePic: "PIC-01",
    kodeProperty: "FHL-01",
    nomorProperty: "FHL01 - 101",
    tanggalMulaiKontrak: "2026-12-10",
    tanggalSelesaiKontrak: "2027-03-10",
    masaSewa: "3",
    periodePembayaran: "1",
    hargaSewa: "4.800.000",
    depositSewa: "4.800.000",
    tanggalDeposit: "2026-12-08",
    lunasDiAwal: true,
    depositTermin2: "",
    tanggalDepositTermin2: "",
    contractNumber: "001/FHL/XII/2026",
    ktpPhoto: null,
    unitPhotos: [null, null, null],
    signedContractFile: null,
    status: "Aktif",
    createdAt: "2026-12-08T09:00:00.000Z",
  },
  {
    id: "ADM-2026-002",
    nama: "Dimas Anggara",
    email: "dimas.a@email.com",
    noWhatsapp: "0857 - 9902 - 2002",
    idType: "KTP",
    noId: "3174021407930002",
    alamat: "Jl. Kemang Raya No. 88, Jakarta Selatan",
    tanggalShowUnit: "2026-12-12",
    tanggalCheckIn: "2026-12-20",
    referral: "Media Sosial",
    namaReferral: "Instagram @familhausliving",
    kodePic: "PIC-02",
    kodeProperty: "FHL-02",
    nomorProperty: "FHL02 - A01",
    tanggalMulaiKontrak: "2026-12-20",
    tanggalSelesaiKontrak: "2027-06-20",
    masaSewa: "6",
    periodePembayaran: "1",
    hargaSewa: "5.800.000",
    depositSewa: "3.000.000",
    tanggalDeposit: "2026-12-15",
    lunasDiAwal: false,
    depositTermin2: "2.000.000",
    tanggalDepositTermin2: "2026-12-25",
    contractNumber: "002/FHL/XII/2026",
    ktpPhoto: null,
    unitPhotos: [null, null, null],
    signedContractFile: null,
    status: "Aktif",
    createdAt: "2026-12-15T10:00:00.000Z",
  },
  {
    id: "ADM-2026-003",
    nama: "Nadia Kusuma",
    email: "nadia.k@email.com",
    noWhatsapp: "0819 - 7703 - 3003",
    idType: "KTP",
    noId: "3171056604960003",
    alamat: "Jl. Imam Bonjol No. 45, Jakarta Pusat",
    tanggalShowUnit: "2026-12-15",
    tanggalCheckIn: "2026-12-25",
    referral: "Security",
    namaReferral: "Pak Hendra (Pos Utama)",
    kodePic: "PIC-03",
    kodeProperty: "FHL-03",
    nomorProperty: "FHL03 - 02B",
    tanggalMulaiKontrak: "2026-12-25",
    tanggalSelesaiKontrak: "2027-03-25",
    masaSewa: "3",
    periodePembayaran: "1",
    hargaSewa: "8.500.000",
    depositSewa: "5.000.000",
    tanggalDeposit: "2026-12-18",
    lunasDiAwal: false,
    depositTermin2: "3.500.000",
    tanggalDepositTermin2: "2026-12-28",
    contractNumber: "003/FHL/XII/2026",
    ktpPhoto: null,
    unitPhotos: [null, null, null],
    signedContractFile: null,
    status: "Draft",
    createdAt: "2026-12-18T11:00:00.000Z",
  },
];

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
      if (Array.isArray(parsed) && parsed.length > 0) {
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
