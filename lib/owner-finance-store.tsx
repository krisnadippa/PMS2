"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import {
  DepositItem,
  DspItem,
  OwnerTransferItem,
  TenantAdmission,
  OwnerAdmission,
  MasterUnit,
} from "./types";
import { extractCanonicalUnitKey } from "./master-sync";

const STORAGE_KEY = "fhl_owner_finance_clean_v5";
const ADMISSION_STORAGE_KEY = "fhl_tenant_admissions_clean_v5";
const OWNER_STORAGE_KEY = "fhl_owner_show_unit_clean_v5";
const MASTER_STORAGE_KEY = "fhl_master_data_clean_v5";

interface OwnerFinanceState {
  dspList: DspItem[];
  transfers: OwnerTransferItem[];
  deposits: DepositItem[];
}

const INITIAL_STATE: OwnerFinanceState = {
  dspList: [],
  transfers: [],
  deposits: [],
};

interface OwnerFinanceContextValue {
  dspList: DspItem[];
  transfers: OwnerTransferItem[];
  deposits: DepositItem[];
  updateDsp: (id: string, data: Partial<DspItem>) => void;
  createOwnerTransfer: (
    data: Omit<OwnerTransferItem, "id" | "createdAt">
  ) => OwnerTransferItem;
  deleteOwnerTransfer: (id: string) => void;
  updateDeposit: (id: string, data: Partial<DepositItem>) => void;
}

const OwnerFinanceContext = createContext<OwnerFinanceContextValue | null>(
  null
);

let cachedRaw: string | null = null;
let cachedParsed: OwnerFinanceState = INITIAL_STATE;
const listeners = new Set<() => void>();

function parseCurrencyNumber(val: string): number {
  const digits = (val || "").replace(/\D/g, "");
  return digits ? Number(digits) : 0;
}

function mergeDspWithAdmissions(baseDsp: DspItem[]): DspItem[] {
  try {
    const rawAdm = window.localStorage.getItem(ADMISSION_STORAGE_KEY);
    if (!rawAdm) return baseDsp;
    const admissions = JSON.parse(rawAdm) as TenantAdmission[];
    if (!Array.isArray(admissions)) return baseDsp;

    let owners: OwnerAdmission[] = [];
    let units: MasterUnit[] = [];
    try {
      const rawOwn = window.localStorage.getItem(OWNER_STORAGE_KEY);
      if (rawOwn) {
        const parsedOwn = JSON.parse(rawOwn) as { admissions?: OwnerAdmission[] };
        if (Array.isArray(parsedOwn.admissions)) owners = parsedOwn.admissions;
      }
    } catch {
      // ignore
    }
    try {
      const rawMaster = window.localStorage.getItem(MASTER_STORAGE_KEY);
      if (rawMaster) {
        const parsedMaster = JSON.parse(rawMaster) as { units?: MasterUnit[] };
        if (Array.isArray(parsedMaster.units)) units = parsedMaster.units;
      }
    } catch {
      // ignore
    }

    const merged = [...baseDsp];
    for (const adm of admissions) {
      if (adm.status !== "Aktif") continue;
      if (!adm.kodeProperty || !adm.nomorProperty) continue;
      const unitLabel = `${adm.kodeProperty} • ${adm.nomorProperty}`;
      const uKey =
        extractCanonicalUnitKey(adm.unitId) ||
        extractCanonicalUnitKey(adm.tenantId) ||
        extractCanonicalUnitKey(adm.nomorProperty);

      const matchedUnit = units.find(
        (u) =>
          (uKey &&
            (extractCanonicalUnitKey(u.unitId) === uKey ||
              extractCanonicalUnitKey(u.id) === uKey ||
              extractCanonicalUnitKey(u.unitNo) === uKey)) ||
          (u.kodeProperty === adm.kodeProperty && u.unitNo === adm.nomorProperty)
      );
      const matchedOwner = owners.find(
        (o) =>
          (matchedUnit?.ownerAdmissionId && o.id === matchedUnit.ownerAdmissionId) ||
          (uKey &&
            (extractCanonicalUnitKey(o.unitId) === uKey ||
              extractCanonicalUnitKey(o.ownerCode) === uKey)) ||
          (o.kodeProperty === adm.kodeProperty && o.noUnit === adm.nomorProperty)
      );

      const jtpsBruto = parseCurrencyNumber(adm.hargaSewa);
      const dealOwner = parseCurrencyNumber(matchedOwner?.dealOwner || "");
      const iplVal =
        parseCurrencyNumber(matchedOwner?.ipl || "") || matchedUnit?.ipl || 0;
      const feeMgmt = parseCurrencyNumber(matchedOwner?.feeManagement || "");
      const revFhl =
        feeMgmt > 0
          ? feeMgmt
          : dealOwner > 0
            ? Math.max(0, jtpsBruto - dealOwner)
            : jtpsBruto;
      const dspNetOwner =
        dealOwner > 0 ? Math.max(0, dealOwner - iplVal) : 0;

      const existingIdx = merged.findIndex(
        (d) =>
          d.id === `DSP-ADM-${adm.id}` ||
          d.noProperti.toLowerCase() === unitLabel.toLowerCase()
      );
      if (existingIdx === -1) {
        merged.unshift({
          id: `DSP-ADM-${adm.id}`,
          noProperti: unitLabel,
          namaOwner:
            matchedOwner?.namaPemilik ||
            matchedUnit?.ownerName ||
            `Owner ${adm.nomorProperty} (Belum diisi)`,
          namaBank: matchedOwner?.namaBank || "",
          noRekening: matchedOwner?.noRekening || "",
          jtpsBruto,
          dealOwner,
          ipl: iplVal,
          revFhl,
          perbaikanLainnya: 0,
          dspNetOwner,
          status: "Pending",
        });
      } else if (merged[existingIdx].id === `DSP-ADM-${adm.id}`) {
        const cur = merged[existingIdx];
        if (cur.dealOwner === 0 && dealOwner > 0) {
          merged[existingIdx] = {
            ...cur,
            namaOwner: matchedOwner?.namaPemilik || matchedUnit?.ownerName || cur.namaOwner,
            namaBank: matchedOwner?.namaBank || cur.namaBank,
            noRekening: matchedOwner?.noRekening || cur.noRekening,
            dealOwner,
            ipl: cur.ipl > 0 ? cur.ipl : iplVal,
            revFhl,
            dspNetOwner: Math.max(
              0,
              dealOwner - (cur.ipl > 0 ? cur.ipl : iplVal) - cur.perbaikanLainnya
            ),
          };
        }
      }
    }
    return merged;
  } catch {
    return baseDsp;
  }
}

function mergeDepositsWithAdmissions(
  baseDeposits: DepositItem[]
): DepositItem[] {
  try {
    const rawAdm = window.localStorage.getItem(ADMISSION_STORAGE_KEY);
    if (!rawAdm) return baseDeposits;
    const admissions = JSON.parse(rawAdm) as TenantAdmission[];
    if (!Array.isArray(admissions)) return baseDeposits;

    const merged = [...baseDeposits];
    for (const adm of admissions) {
      if (!adm.kodeProperty || !adm.nomorProperty) continue;
      const unitLabel = `${adm.kodeProperty} • ${adm.nomorProperty}`;
      const exists = merged.some(
        (d) =>
          d.id === `DEP-ADM-${adm.id}` ||
          (d.propertyUnit.toLowerCase() === unitLabel.toLowerCase() &&
            d.namaTenant.toLowerCase() === adm.nama.toLowerCase())
      );
      if (!exists) {
        const t1 = parseCurrencyNumber(adm.depositSewa);
        const t2 = parseCurrencyNumber(adm.depositTermin2);
        if (t1 + t2 > 0) {
          merged.unshift({
            id: `DEP-ADM-${adm.id}`,
            namaTenant: adm.nama,
            noWhatsapp: adm.noWhatsapp,
            propertyUnit: unitLabel,
            depositT1: t1,
            tglDepositT1: adm.tanggalDeposit,
            depositT2: t2,
            tglDepositT2: adm.tanggalDepositTermin2,
            potongan: 0,
            catatanPotongan: "",
            sisaRefund: t1 + t2,
            bankRefund: adm.namaBank || "",
            noRekeningRefund: adm.noRekening || "",
            atasNamaRefund: adm.nama,
            statusRfd: "Ditahan",
            buktiRefund: null,
          });
        }
      }
    }
    return merged;
  } catch {
    return baseDeposits;
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (
      e.key === STORAGE_KEY ||
      e.key === ADMISSION_STORAGE_KEY ||
      e.key === OWNER_STORAGE_KEY ||
      e.key === MASTER_STORAGE_KEY
    ) {
      listener();
    }
  };
  const onCustom = () => listener();
  window.addEventListener("storage", onStorage);
  window.addEventListener("fhl_admission_updated", onCustom);
  window.addEventListener("fhl_master_data_change", onCustom);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("fhl_admission_updated", onCustom);
    window.removeEventListener("fhl_master_data_change", onCustom);
  };
}

function getSnapshot(): OwnerFinanceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? (JSON.parse(raw) as OwnerFinanceState) : null;
    const baseState =
      parsed && Array.isArray(parsed.dspList) ? parsed : INITIAL_STATE;
    const mergedDsp = mergeDspWithAdmissions(baseState.dspList);
    const mergedDeposits = mergeDepositsWithAdmissions(
      baseState.deposits ?? INITIAL_STATE.deposits
    );
    const nextState: OwnerFinanceState = {
      dspList: mergedDsp,
      transfers: baseState.transfers,
      deposits: mergedDeposits,
    };
    const nextSerialized = JSON.stringify(nextState);
    if (nextSerialized === cachedRaw) return cachedParsed;
    cachedRaw = nextSerialized;
    cachedParsed = nextState;
    return cachedParsed;
  } catch {
    // Ignore storage errors
  }
  return INITIAL_STATE;
}

function getServerSnapshot(): OwnerFinanceState {
  return INITIAL_STATE;
}

function writeSnapshot(next: OwnerFinanceState) {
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

export function OwnerFinanceProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const state = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const updateDsp = useCallback((id: string, data: Partial<DspItem>) => {
    const current = getSnapshot();
    writeSnapshot({
      ...current,
      dspList: current.dspList.map((item) =>
        item.id === id ? { ...item, ...data } : item
      ),
    });
  }, []);

  const createOwnerTransfer = useCallback(
    (data: Omit<OwnerTransferItem, "id" | "createdAt">) => {
      const current = getSnapshot();
      const num = String(current.transfers.length + 1).padStart(3, "0");
      const created: OwnerTransferItem = {
        ...data,
        id: `TRF-OWN-${num}`,
        createdAt: new Date().toISOString(),
      };
      const nextDspList = current.dspList.map((d) =>
        d.id === data.dspId
          ? { ...d, status: "Sudah Transfer" as const }
          : d
      );
      writeSnapshot({
        ...current,
        dspList: nextDspList,
        transfers: [created, ...current.transfers],
      });
      return created;
    },
    []
  );

  const deleteOwnerTransfer = useCallback((id: string) => {
    const current = getSnapshot();
    writeSnapshot({
      ...current,
      transfers: current.transfers.filter((t) => t.id !== id),
    });
  }, []);

  const updateDeposit = useCallback(
    (id: string, data: Partial<DepositItem>) => {
      const current = getSnapshot();
      writeSnapshot({
        ...current,
        deposits: current.deposits.map((d) =>
          d.id === id ? { ...d, ...data } : d
        ),
      });
    },
    []
  );

  return (
    <OwnerFinanceContext.Provider
      value={{
        dspList: state.dspList,
        transfers: state.transfers,
        deposits: state.deposits,
        updateDsp,
        createOwnerTransfer,
        deleteOwnerTransfer,
        updateDeposit,
      }}
    >
      {children}
    </OwnerFinanceContext.Provider>
  );
}

export function useOwnerFinance() {
  const ctx = useContext(OwnerFinanceContext);
  if (!ctx) {
    throw new Error(
      "useOwnerFinance must be used within an OwnerFinanceProvider"
    );
  }
  return ctx;
}
