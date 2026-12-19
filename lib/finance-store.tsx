"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import { FinanceInvoice, InvoiceStatus, JtpsItem, TenantAdmission } from "./types";

const STORAGE_KEY = "fhl_finance_tracking_v3";
const ADMISSION_STORAGE_KEY = "fhl_tenant_admissions_v2";

function addMonthsIso(isoDate: string, months: number): string {
  if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return isoDate;
  const [y, m, d] = isoDate.split("-").map(Number);
  const target = new Date(y, m - 1 + months, 1);
  const maxDay = new Date(target.getFullYear(), target.getMonth() + 1, 0).getDate();
  target.setDate(Math.min(d, maxDay));
  return `${target.getFullYear()}-${String(target.getMonth() + 1).padStart(2, "0")}-${String(target.getDate()).padStart(2, "0")}`;
}

function syncAdmissionRenewal(inv: FinanceInvoice) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(ADMISSION_STORAGE_KEY);
    if (!raw) return;
    const list = JSON.parse(raw) as TenantAdmission[];
    if (!Array.isArray(list)) return;

    const months = Math.max(1, inv.jumlahPeriode || 1);
    let updated = false;
    const nextList = list.map((adm) => {
      const sameUnit =
        adm.kodeProperty === inv.kodeProperty &&
        adm.nomorProperty === inv.nomorProperty;
      const sameName =
        adm.nama.trim().toLowerCase() === inv.namaPenyewa.trim().toLowerCase();
      if (!sameUnit && !sameName) return adm;

      updated = true;
      const prevMonths = Number(String(adm.masaSewa || "0").replace(/\D/g, "")) || 0;
      return {
        ...adm,
        masaSewa: String(prevMonths + months),
        tanggalSelesaiKontrak: adm.tanggalSelesaiKontrak
          ? addMonthsIso(adm.tanggalSelesaiKontrak, months)
          : adm.tanggalSelesaiKontrak,
      };
    });

    if (updated) {
      window.localStorage.setItem(ADMISSION_STORAGE_KEY, JSON.stringify(nextList));
      window.dispatchEvent(new Event("fhl_admission_updated"));
    }
  } catch {
    // Ignore storage errors
  }
}

interface FinanceState {
  invoices: FinanceInvoice[];
  jtpsList: JtpsItem[];
}

const INITIAL_STATE: FinanceState = {
  invoices: [
    {
      id: "INV-001",
      nomorInvoice: "INV/FHL/XII/2026/001",
      kodeProperty: "FHL-01",
      nomorProperty: "FHL01 - 101",
      namaPenyewa: "Clarissa Wijaya",
      status: "Paid",
      jatuhTempo: "2026-12-05",
      jumlahTagihan: 4800000,
      terbayar: 4800000,
      biayaSewa: 4800000,
      jumlahPeriode: 1,
      createdAt: "2026-12-01T08:00:00.000Z",
    },
  ],
  jtpsList: [
    {
      id: "JTPS-001",
      aptUnit: "FHL-01 • FHL01 - 101",
      kodeProperty: "FHL-01",
      status: "Lunas",
      namaPenyewa: "Clarissa Wijaya",
      noWhatsapp: "081288011001",
      hargaSewa: 4800000,
      sisaTagihan: 0,
      periodeBayar: "Per 1 Bulan",
      jatuhTempo: "2026-12-05",
    },
  ],
};

interface FinanceContextValue {
  invoices: FinanceInvoice[];
  jtpsList: JtpsItem[];
  updateInvoice: (id: string, data: Partial<FinanceInvoice>) => void;
  recordInvoicePayment: (id: string, amount: number) => void;
  addInvoice: (
    data: Omit<FinanceInvoice, "id" | "nomorInvoice" | "status" | "createdAt">
  ) => FinanceInvoice;
}

const FinanceContext = createContext<FinanceContextValue | null>(null);

let cachedRaw: string | null = null;
let cachedParsed: FinanceState = INITIAL_STATE;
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

function syncJtpsWithInvoices(
  jtpsList: JtpsItem[],
  invoices: FinanceInvoice[]
): JtpsItem[] {
  return jtpsList.map((jtps) => {
    const matchingInvoices = invoices.filter(
      (inv) =>
        jtps.aptUnit.toLowerCase().includes(inv.nomorProperty.toLowerCase()) &&
        inv.kodeProperty === jtps.kodeProperty
    );
    if (matchingInvoices.length === 0) return jtps;

    // Aggregate or take latest invoice status for this unit
    const totalTagihan = matchingInvoices.reduce(
      (sum, inv) => sum + inv.jumlahTagihan,
      0
    );
    const totalTerbayar = matchingInvoices.reduce(
      (sum, inv) => sum + inv.terbayar,
      0
    );
    const sisa = Math.max(0, totalTagihan - totalTerbayar);
    const hasOverdue = matchingInvoices.some((inv) => inv.status === "Overdue");
    const latestInv = matchingInvoices[0];

    let nextStatus: JtpsItem["status"] = "Mendekati JT";
    if (sisa === 0 && totalTagihan > 0) {
      nextStatus = "Lunas";
    } else if (hasOverdue) {
      nextStatus = "Jatuh Tempo";
    }

    return {
      ...jtps,
      status: nextStatus,
      sisaTagihan: sisa,
      hargaSewa: latestInv.biayaSewa || latestInv.jumlahTagihan || jtps.hargaSewa,
      jatuhTempo: latestInv.jatuhTempo || jtps.jatuhTempo,
      namaPenyewa: latestInv.namaPenyewa || jtps.namaPenyewa,
    };
  });
}

function getSnapshot(): FinanceState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as FinanceState;
      if (parsed && Array.isArray(parsed.invoices)) {
        cachedParsed = {
          invoices: parsed.invoices,
          jtpsList: syncJtpsWithInvoices(
            parsed.jtpsList ?? INITIAL_STATE.jtpsList,
            parsed.invoices
          ),
        };
        return cachedParsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_STATE;
}

function getServerSnapshot(): FinanceState {
  return INITIAL_STATE;
}

function writeSnapshot(next: FinanceState) {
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

export function FinanceProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const updateInvoice = useCallback(
    (id: string, data: Partial<FinanceInvoice>) => {
      const current = getSnapshot();
      const newlyPaidInvoices: FinanceInvoice[] = [];
      const nextInvoices = current.invoices.map((inv) => {
        if (inv.id !== id) return inv;
        const merged = { ...inv, ...data };
        let nextStatus: InvoiceStatus = merged.status;
        if (merged.terbayar >= merged.jumlahTagihan && merged.jumlahTagihan > 0) {
          nextStatus = "Paid";
        } else if (merged.terbayar > 0) {
          nextStatus = "Partial";
        } else if (merged.status === "Paid" || merged.status === "Partial") {
          nextStatus = "Unpaid";
        }
        const shouldExtend = nextStatus === "Paid" && !inv.extendedLease;
        const finalized: FinanceInvoice = {
          ...merged,
          status: nextStatus,
          extendedLease: shouldExtend ? true : merged.extendedLease,
        };
        if (shouldExtend) {
          newlyPaidInvoices.push(finalized);
        }
        return finalized;
      });

      const generatedNext: FinanceInvoice[] = [];
      newlyPaidInvoices.forEach((paidInv, idx) => {
        syncAdmissionRenewal(paidInv);
        const months = Math.max(1, paidInv.jumlahPeriode || 1);
        const nextDue = addMonthsIso(paidInv.jatuhTempo, months);
        const alreadyExists = nextInvoices.some(
          (x) =>
            x.kodeProperty === paidInv.kodeProperty &&
            x.nomorProperty === paidInv.nomorProperty &&
            x.jatuhTempo === nextDue
        );
        if (!alreadyExists && nextDue) {
          const seq = String(current.invoices.length + idx + 1).padStart(3, "0");
          const rentBase = paidInv.biayaSewa || paidInv.jumlahTagihan;
          generatedNext.push({
            id: `INV-${seq}-${Date.now().toString().slice(-3)}`,
            nomorInvoice: `INV/FHL/${nextDue.slice(5, 7)}/${nextDue.slice(0, 4)}/${seq}`,
            kodeProperty: paidInv.kodeProperty,
            nomorProperty: paidInv.nomorProperty,
            namaPenyewa: paidInv.namaPenyewa,
            status: "Unpaid",
            jatuhTempo: nextDue,
            jumlahTagihan: rentBase * months,
            terbayar: 0,
            biayaSewa: rentBase,
            jumlahPeriode: months,
            createdAt: new Date().toISOString(),
          });
        }
      });

      const allInvoices = [...generatedNext, ...nextInvoices];
      writeSnapshot({
        invoices: allInvoices,
        jtpsList: syncJtpsWithInvoices(current.jtpsList, allInvoices),
      });
    },
    []
  );

  const recordInvoicePayment = useCallback((id: string, amount: number) => {
    const current = getSnapshot();
    const newlyPaidInvoices: FinanceInvoice[] = [];
    const nextInvoices = current.invoices.map((inv) => {
      if (inv.id !== id) return inv;
      const nextPaid = Math.min(inv.jumlahTagihan, inv.terbayar + amount);
      let nextStatus: InvoiceStatus = "Unpaid";
      if (nextPaid >= inv.jumlahTagihan) nextStatus = "Paid";
      else if (nextPaid > 0) nextStatus = "Partial";
      const shouldExtend = nextStatus === "Paid" && !inv.extendedLease;
      const finalized: FinanceInvoice = {
        ...inv,
        terbayar: nextPaid,
        status: nextStatus,
        extendedLease: shouldExtend ? true : inv.extendedLease,
      };
      if (shouldExtend) {
        newlyPaidInvoices.push(finalized);
      }
      return finalized;
    });

    const generatedNext: FinanceInvoice[] = [];
    newlyPaidInvoices.forEach((paidInv, idx) => {
      syncAdmissionRenewal(paidInv);
      const months = Math.max(1, paidInv.jumlahPeriode || 1);
      const nextDue = addMonthsIso(paidInv.jatuhTempo, months);
      const alreadyExists = nextInvoices.some(
        (x) =>
          x.kodeProperty === paidInv.kodeProperty &&
          x.nomorProperty === paidInv.nomorProperty &&
          x.jatuhTempo === nextDue
      );
      if (!alreadyExists && nextDue) {
        const seq = String(current.invoices.length + idx + 1).padStart(3, "0");
        const rentBase = paidInv.biayaSewa || paidInv.jumlahTagihan;
        generatedNext.push({
          id: `INV-${seq}-${Date.now().toString().slice(-3)}`,
          nomorInvoice: `INV/FHL/${nextDue.slice(5, 7)}/${nextDue.slice(0, 4)}/${seq}`,
          kodeProperty: paidInv.kodeProperty,
          nomorProperty: paidInv.nomorProperty,
          namaPenyewa: paidInv.namaPenyewa,
          status: "Unpaid",
          jatuhTempo: nextDue,
          jumlahTagihan: rentBase * months,
          terbayar: 0,
          biayaSewa: rentBase,
          jumlahPeriode: months,
          createdAt: new Date().toISOString(),
        });
      }
    });

    const allInvoices = [...generatedNext, ...nextInvoices];
    writeSnapshot({
      invoices: allInvoices,
      jtpsList: syncJtpsWithInvoices(current.jtpsList, allInvoices),
    });
  }, []);

  const addInvoice = useCallback(
    (
      data: Omit<FinanceInvoice, "id" | "nomorInvoice" | "status" | "createdAt">
    ) => {
      const current = getSnapshot();
      const num = String(current.invoices.length + 1).padStart(3, "0");
      let status: InvoiceStatus = "Unpaid";
      if (data.terbayar >= data.jumlahTagihan) status = "Paid";
      else if (data.terbayar > 0) status = "Partial";
      const created: FinanceInvoice = {
        ...data,
        id: `INV-${num}`,
        nomorInvoice: `INV/FHL/XII/2026/${num}`,
        status,
        createdAt: new Date().toISOString(),
      };
      const nextInvoices = [created, ...current.invoices];
      const unitExistsInJtps = current.jtpsList.some(
        (j) =>
          j.aptUnit.toLowerCase().includes(created.nomorProperty.toLowerCase()) &&
          j.kodeProperty === created.kodeProperty
      );
      const nextJtpsBase = unitExistsInJtps
        ? current.jtpsList
        : [
            {
              id: `JTPS-${String(current.jtpsList.length + 1).padStart(3, "0")}`,
              aptUnit: `${created.kodeProperty} • ${created.nomorProperty}`,
              kodeProperty: created.kodeProperty,
              status:
                created.status === "Paid"
                  ? ("Lunas" as const)
                  : ("Mendekati JT" as const),
              namaPenyewa: created.namaPenyewa,
              noWhatsapp: "081200000000",
              hargaSewa: created.biayaSewa || created.jumlahTagihan,
              sisaTagihan: Math.max(0, created.jumlahTagihan - created.terbayar),
              periodeBayar: `Per ${created.jumlahPeriode || 1} Bulan`,
              jatuhTempo: created.jatuhTempo,
            },
            ...current.jtpsList,
          ];
      writeSnapshot({
        invoices: nextInvoices,
        jtpsList: syncJtpsWithInvoices(nextJtpsBase, nextInvoices),
      });
      return created;
    },
    []
  );

  return (
    <FinanceContext.Provider
      value={{
        invoices: state.invoices,
        jtpsList: state.jtpsList,
        updateInvoice,
        recordInvoicePayment,
        addInvoice,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) {
    throw new Error("useFinance must be used within a FinanceProvider");
  }
  return ctx;
}
