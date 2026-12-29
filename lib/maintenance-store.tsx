"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import { WorkOrderRequest, WorkOrderStatus } from "./types";

const STORAGE_KEY = "fhl_work_orders_clean_v2";

const INITIAL_WORK_ORDERS: WorkOrderRequest[] = [];

interface MaintenanceContextValue {
  workOrders: WorkOrderRequest[];
  addWorkOrder: (
    data: Omit<WorkOrderRequest, "id" | "createdAt">
  ) => WorkOrderRequest;
  updateWorkOrder: (id: string, data: Partial<WorkOrderRequest>) => void;
  updateWorkOrderStatus: (id: string, status: WorkOrderStatus) => void;
  deleteWorkOrder: (id: string) => void;
}

const MaintenanceContext = createContext<MaintenanceContextValue | null>(null);

let cachedRaw: string | null = null;
let cachedParsed: WorkOrderRequest[] = INITIAL_WORK_ORDERS;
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

function normalizeStatus(rawStatus: string): WorkOrderStatus {
  if (rawStatus === "Pending") return "Baru";
  if (rawStatus === "On Track") return "Pengerjaan";
  if (rawStatus === "Dibatalkan") return "Batal";
  if (rawStatus === "Done") return "Selesai";
  if (
    rawStatus === "Baru" ||
    rawStatus === "Pengecekan" ||
    rawStatus === "Pengerjaan" ||
    rawStatus === "Selesai" ||
    rawStatus === "Batal"
  ) {
    return rawStatus;
  }
  return "Baru";
}

function getSnapshot(): WorkOrderRequest[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as WorkOrderRequest[];
      if (Array.isArray(parsed)) {
        cachedParsed = parsed.map((item) => ({
          ...item,
          statusPekerjaan: normalizeStatus(item.statusPekerjaan),
        }));
        return cachedParsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_WORK_ORDERS;
}

function getServerSnapshot(): WorkOrderRequest[] {
  return INITIAL_WORK_ORDERS;
}

function writeSnapshot(next: WorkOrderRequest[]) {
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

export function MaintenanceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const workOrders = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const addWorkOrder = useCallback(
    (data: Omit<WorkOrderRequest, "id" | "createdAt">) => {
      const current = getSnapshot();
      const nextNum = current.length + 1;
      const padded = String(nextNum).padStart(3, "0");
      const created: WorkOrderRequest = {
        ...data,
        id: `WO-2026-${padded}`,
        createdAt: new Date().toISOString(),
      };
      writeSnapshot([created, ...current]);
      return created;
    },
    []
  );

  const updateWorkOrder = useCallback(
    (id: string, data: Partial<WorkOrderRequest>) => {
      const current = getSnapshot();
      writeSnapshot(
        current.map((item) => (item.id === id ? { ...item, ...data } : item))
      );
    },
    []
  );

  const updateWorkOrderStatus = useCallback(
    (id: string, status: WorkOrderStatus) => {
      const current = getSnapshot();
      writeSnapshot(
        current.map((item) =>
          item.id === id ? { ...item, statusPekerjaan: status } : item
        )
      );
    },
    []
  );

  const deleteWorkOrder = useCallback((id: string) => {
    const current = getSnapshot();
    writeSnapshot(current.filter((item) => item.id !== id));
  }, []);

  return (
    <MaintenanceContext.Provider
      value={{
        workOrders,
        addWorkOrder,
        updateWorkOrder,
        updateWorkOrderStatus,
        deleteWorkOrder,
      }}
    >
      {children}
    </MaintenanceContext.Provider>
  );
}

export function useWorkOrders() {
  const ctx = useContext(MaintenanceContext);
  if (!ctx) {
    throw new Error("useWorkOrders must be used within a MaintenanceProvider");
  }
  return ctx;
}
