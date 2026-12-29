"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import {
  OwnerAdmission,
  OwnerAdmissionStatus,
  OwnerShowUnit,
  OwnerSurveyStatus,
} from "./types";

const STORAGE_KEY = "fhl_owner_show_unit_v3";

interface OwnerShowUnitState {
  surveys: OwnerShowUnit[];
  admissions: OwnerAdmission[];
}

const INITIAL_STATE: OwnerShowUnitState = {
  surveys: [
    {
      id: "OSU-2026-001",
      namaPemilik: "Hendra Kusuma",
      noWhatsapp: "0811 - 2233 - 4401",
      kodeProperty: "FHL-01",
      noUnit: "FHL01 - 101",
      tanggalSurvey: "2026-12-01",
      jamSurvey: "10:00",
      picSurvey: "MAP",
      catatanStandardisasi: "Unit Studio siap huni, AC & water heater normal.",
      status: "Deal",
      createdAt: "2026-12-01T08:00:00.000Z",
    },
    {
      id: "OSU-2026-002",
      namaPemilik: "Dewi Kartika",
      noWhatsapp: "0813 - 4455 - 6602",
      kodeProperty: "FHL-02",
      noUnit: "FHL02 - A01",
      tanggalSurvey: "2026-12-08",
      jamSurvey: "14:00",
      picSurvey: "SAM",
      catatanStandardisasi: "Perlu pengecekan drainase AC ruang tamu.",
      status: "Selesai",
      createdAt: "2026-12-08T09:00:00.000Z",
    },
    {
      id: "OSU-2026-003",
      namaPemilik: "Bambang Sutrisno",
      noWhatsapp: "0818 - 7788 - 9903",
      kodeProperty: "FHL-03",
      noUnit: "FHL03 - 02B",
      tanggalSurvey: "2026-12-14",
      jamSurvey: "16:00",
      picSurvey: "KRS",
      catatanStandardisasi: "Survey dijadwalkan ulang karena pemilik berhalangan.",
      status: "Batal",
      createdAt: "2026-12-14T10:00:00.000Z",
    },
  ],
  admissions: [
    {
      id: "OADM-2026-001",
      namaPemilik: "Hendra Kusuma",
      email: "hendra.k@email.com",
      noWhatsapp: "0811 - 2233 - 4401",
      noKtp: "3174051208780001",
      alamat: "Jl. Jend. Sudirman Kav. 52, Jakarta Selatan",
      kodeProperty: "FHL-01",
      noUnit: "FHL01 - 101",
      tanggalSurvey: "2026-12-01",
      picSurvey: "MAP",
      tanggalMulaiPks: "2026-12-05",
      tanggalSelesaiPks: "2027-12-05",
      masaKerjaSama: "12",
      dealOwner: "3.800.000",
      namaBank: "BCA",
      noRekening: "5271001122",
      atasNamaRekening: "Hendra Kusuma",
      catatanStandardisasi: "Unit Studio lengkap sesuai standar FHL.",
      tipeUnit: "Studio",
      lantai: "Lt. 1",
      ktpOwnerPhoto: null,
      pksSignedFile: null,
      unitPhotos: [null, null, null],
      status: "Aktif",
      createdAt: "2026-12-05T10:00:00.000Z",
    },
    {
      id: "OADM-2026-002",
      namaPemilik: "Dewi Kartika",
      email: "dewi.k@email.com",
      noWhatsapp: "0813 - 4455 - 6602",
      noKtp: "3174062205850002",
      alamat: "Jl. Kemang Raya No. 88, Jakarta Selatan",
      kodeProperty: "FHL-02",
      noUnit: "FHL02 - A01",
      tanggalSurvey: "2026-12-08",
      picSurvey: "SAM",
      tanggalMulaiPks: "2026-12-15",
      tanggalSelesaiPks: "2027-12-15",
      masaKerjaSama: "12",
      dealOwner: "4.600.000",
      namaBank: "Mandiri",
      noRekening: "137000998811",
      atasNamaRekening: "Dewi Kartika",
      catatanStandardisasi: "Menunggu TTD PKS & perbaikan AC.",
      tipeUnit: "1 BR",
      lantai: "Lt. 1",
      ktpOwnerPhoto: null,
      pksSignedFile: null,
      unitPhotos: [null, null, null],
      status: "Aktif",
      createdAt: "2026-12-15T10:00:00.000Z",
    },
    {
      id: "OADM-2026-003",
      namaPemilik: "Bambang Sutrisno",
      email: "bambang.s@email.com",
      noWhatsapp: "0818 - 7788 - 9903",
      noKtp: "3171041009760003",
      alamat: "Jl. Imam Bonjol No. 45, Jakarta Pusat",
      kodeProperty: "FHL-03",
      noUnit: "FHL03 - 02B",
      tanggalSurvey: "2026-12-14",
      picSurvey: "KRS",
      tanggalMulaiPks: "2026-12-20",
      tanggalSelesaiPks: "2027-12-20",
      masaKerjaSama: "12",
      dealOwner: "6.800.000",
      namaBank: "BNI",
      noRekening: "0228899110",
      atasNamaRekening: "Bambang Sutrisno",
      catatanStandardisasi: "Perlu pengecekan kran dapur.",
      tipeUnit: "2 BR",
      lantai: "Lt. 2",
      ktpOwnerPhoto: null,
      pksSignedFile: null,
      unitPhotos: [null, null, null],
      status: "Draft",
      createdAt: "2026-12-18T10:00:00.000Z",
    },
  ],
};

interface OwnerShowUnitContextValue {
  surveys: OwnerShowUnit[];
  admissions: OwnerAdmission[];
  addSurvey: (
    data: Omit<OwnerShowUnit, "id" | "status" | "createdAt">
  ) => OwnerShowUnit;
  updateSurvey: (id: string, data: Partial<OwnerShowUnit>) => void;
  updateSurveyStatus: (id: string, status: OwnerSurveyStatus) => void;
  deleteSurvey: (id: string) => void;
  addOwnerAdmission: (
    data: Omit<OwnerAdmission, "id" | "status" | "createdAt"> & {
      status?: OwnerAdmissionStatus;
    }
  ) => OwnerAdmission;
  updateOwnerAdmission: (id: string, data: Partial<OwnerAdmission>) => void;
  updateOwnerAdmissionStatus: (id: string, status: OwnerAdmissionStatus) => void;
  deleteOwnerAdmission: (id: string) => void;
}

const OwnerShowUnitContext = createContext<OwnerShowUnitContextValue | null>(
  null
);

let cachedRaw: string | null = null;
let cachedParsed: OwnerShowUnitState = INITIAL_STATE;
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

function getSnapshot(): OwnerShowUnitState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as OwnerShowUnitState;
      if (parsed && Array.isArray(parsed.surveys)) {
        cachedParsed = parsed;
        return cachedParsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_STATE;
}

function getServerSnapshot(): OwnerShowUnitState {
  return INITIAL_STATE;
}

function writeSnapshot(next: OwnerShowUnitState) {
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

export function OwnerShowUnitProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const state = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const addSurvey = useCallback(
    (data: Omit<OwnerShowUnit, "id" | "status" | "createdAt">) => {
      const current = getSnapshot();
      const num = String(current.surveys.length + 1).padStart(3, "0");
      const created: OwnerShowUnit = {
        ...data,
        id: `OSU-2026-${num}`,
        status: "Terjadwal",
        createdAt: new Date().toISOString(),
      };
      writeSnapshot({
        ...current,
        surveys: [created, ...current.surveys],
      });
      return created;
    },
    []
  );

  const updateSurvey = useCallback(
    (id: string, data: Partial<OwnerShowUnit>) => {
      const current = getSnapshot();
      writeSnapshot({
        ...current,
        surveys: current.surveys.map((s) =>
          s.id === id ? { ...s, ...data } : s
        ),
      });
    },
    []
  );

  const updateSurveyStatus = useCallback(
    (id: string, status: OwnerSurveyStatus) => {
      const current = getSnapshot();
      writeSnapshot({
        ...current,
        surveys: current.surveys.map((s) =>
          s.id === id ? { ...s, status } : s
        ),
      });
    },
    []
  );

  const deleteSurvey = useCallback((id: string) => {
    const current = getSnapshot();
    writeSnapshot({
      ...current,
      surveys: current.surveys.filter((s) => s.id !== id),
    });
  }, []);

  const addOwnerAdmission = useCallback(
    (
      data: Omit<OwnerAdmission, "id" | "status" | "createdAt"> & {
        status?: OwnerAdmissionStatus;
      }
    ) => {
      const current = getSnapshot();
      const num = String(current.admissions.length + 1).padStart(3, "0");
      const created: OwnerAdmission = {
        ...data,
        id: `OADM-2026-${num}`,
        status: data.status ?? (data.pksSignedFile ? "Aktif" : "Menunggu PKS"),
        createdAt: new Date().toISOString(),
      };
      writeSnapshot({
        ...current,
        admissions: [created, ...current.admissions],
      });
      return created;
    },
    []
  );

  const updateOwnerAdmission = useCallback(
    (id: string, data: Partial<OwnerAdmission>) => {
      const current = getSnapshot();
      writeSnapshot({
        ...current,
        admissions: current.admissions.map((a) =>
          a.id === id ? { ...a, ...data } : a
        ),
      });
    },
    []
  );

  const updateOwnerAdmissionStatus = useCallback(
    (id: string, status: OwnerAdmissionStatus) => {
      const current = getSnapshot();
      writeSnapshot({
        ...current,
        admissions: current.admissions.map((a) =>
          a.id === id ? { ...a, status } : a
        ),
      });
    },
    []
  );

  const deleteOwnerAdmission = useCallback((id: string) => {
    const current = getSnapshot();
    writeSnapshot({
      ...current,
      admissions: current.admissions.filter((a) => a.id !== id),
    });
  }, []);

  return (
    <OwnerShowUnitContext.Provider
      value={{
        surveys: state.surveys,
        admissions: state.admissions,
        addSurvey,
        updateSurvey,
        updateSurveyStatus,
        deleteSurvey,
        addOwnerAdmission,
        updateOwnerAdmission,
        updateOwnerAdmissionStatus,
        deleteOwnerAdmission,
      }}
    >
      {children}
    </OwnerShowUnitContext.Provider>
  );
}

export function useOwnerShowUnits() {
  const ctx = useContext(OwnerShowUnitContext);
  if (!ctx) {
    throw new Error(
      "useOwnerShowUnits must be used within an OwnerShowUnitProvider"
    );
  }
  return ctx;
}
