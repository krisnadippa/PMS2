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

const STORAGE_KEY = "fhl_owner_show_unit_clean_v1";

interface OwnerShowUnitState {
  surveys: OwnerShowUnit[];
  admissions: OwnerAdmission[];
}

const INITIAL_STATE: OwnerShowUnitState = {
  surveys: [],
  admissions: [],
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
