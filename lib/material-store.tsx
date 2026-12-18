"use client";

import React, {
  createContext,
  useContext,
  useCallback,
  useSyncExternalStore,
} from "react";
import {
  MaterialStockItem,
  MaterialTransaction,
  PaymentStatus,
  VendorItem,
} from "./types";

const STORAGE_KEY = "fhl_material_module_v2";

interface MaterialState {
  vendors: VendorItem[];
  stocks: MaterialStockItem[];
  transactions: MaterialTransaction[];
}

const INITIAL_STATE: MaterialState = {
  vendors: [
    {
      id: "VND-001",
      namaVendor: "CV Jaya Teknik Mandiri",
      kategori: "AC & Elektronik",
      noTelepon: "0812 - 9001 - 2233",
      email: "sales@jayateknik.co.id",
      alamat: "Jl. Fatmawati No. 88, Jakarta Selatan",
      namaBank: "BCA",
      noRekening: "5240881920",
      atasNamaRekening: "CV Jaya Teknik Mandiri",
      npwp: "01.234.567.8-012.000",
      catatan: "Vendor resmi perawatan AC & freon.",
      createdAt: "2026-12-10T08:00:00.000Z",
    },
    {
      id: "VND-002",
      namaVendor: "TB Sumber Makmur",
      kategori: "Listrik & Plumbing",
      noTelepon: "0813 - 4455 - 6677",
      email: "tbsumbermakmur@gmail.com",
      alamat: "Jl. Raya Serpong KM 7, Tangerang Selatan",
      namaBank: "Mandiri",
      noRekening: "1330098765432",
      atasNamaRekening: "Budi Hartono",
      npwp: "",
      catatan: "Supplier lampu, kran, dan material plumbing.",
      createdAt: "2026-12-11T09:00:00.000Z",
    },
    {
      id: "VND-003",
      namaVendor: "Mitra Clean Sejahtera",
      kategori: "Kebersihan & Umum",
      noTelepon: "0815 - 3322 - 1100",
      email: "admin@mitraclean.id",
      alamat: "Jl. Kemang Selatan No. 19, Jakarta Selatan",
      namaBank: "BNI",
      noRekening: "0119988776",
      atasNamaRekening: "Mitra Clean Sejahtera",
      npwp: "",
      catatan: "Supplier cairan pembersih & deep cleaning.",
      createdAt: "2026-12-12T09:00:00.000Z",
    },
  ],
  stocks: [
    {
      id: "MAT-001",
      kodeMaterial: "MAT-AC-01",
      namaMaterial: "Freon R32",
      kategori: "AC & Elektronik",
      satuan: "Tabung",
      stok: 6,
      minStok: 3,
      hargaTerakhir: "450.000",
      updatedAt: "2026-12-10T08:00:00.000Z",
    },
    {
      id: "MAT-002",
      kodeMaterial: "MAT-PLB-01",
      namaMaterial: "Kran Air Stainless",
      kategori: "Listrik & Plumbing",
      satuan: "Pcs",
      stok: 2,
      minStok: 5,
      hargaTerakhir: "125.000",
      updatedAt: "2026-12-15T09:00:00.000Z",
    },
    {
      id: "MAT-003",
      kodeMaterial: "MAT-ELK-01",
      namaMaterial: "Lampu LED 12W",
      kategori: "Listrik & Plumbing",
      satuan: "Pcs",
      stok: 12,
      minStok: 4,
      hargaTerakhir: "35.000",
      updatedAt: "2026-12-17T10:00:00.000Z",
    },
  ],
  transactions: [
    {
      id: "TRX-MAT-001",
      tanggal: "2026-12-10",
      tipeTransaksi: "Masuk",
      kodeProperty: "FHL-01",
      vendorId: "VND-001",
      namaVendor: "CV Jaya Teknik Mandiri",
      namaMaterial: "Freon R32",
      satuan: "Tabung",
      qty: 4,
      hargaSatuan: "450.000",
      totalHarga: "1.800.000",
      statusPembayaran: "Paid",
      metodePembayaran: "Transfer Bank",
      tanggalBayar: "2026-12-11",
      catatan: "Stok bulanan teknisi AC FHL-01.",
      createdAt: "2026-12-10T08:00:00.000Z",
    },
    {
      id: "TRX-MAT-002",
      tanggal: "2026-12-15",
      tipeTransaksi: "Masuk",
      kodeProperty: "FHL-02",
      vendorId: "VND-002",
      namaVendor: "TB Sumber Makmur",
      namaMaterial: "Kran Air Stainless",
      satuan: "Pcs",
      qty: 2,
      hargaSatuan: "125.000",
      totalHarga: "250.000",
      statusPembayaran: "Unpaid",
      metodePembayaran: "Transfer Bank",
      tanggalBayar: "",
      catatan: "Menunggu pembayaran ke vendor.",
      createdAt: "2026-12-15T11:00:00.000Z",
    },
    {
      id: "TRX-MAT-003",
      tanggal: "2026-12-17",
      tipeTransaksi: "Masuk",
      kodeProperty: "FHL-03",
      vendorId: "VND-002",
      namaVendor: "TB Sumber Makmur",
      namaMaterial: "Lampu LED 12W",
      satuan: "Pcs",
      qty: 12,
      hargaSatuan: "35.000",
      totalHarga: "420.000",
      statusPembayaran: "Paid",
      metodePembayaran: "Transfer Bank",
      tanggalBayar: "2026-12-17",
      catatan: "Lunas via transfer Mandiri.",
      createdAt: "2026-12-17T11:00:00.000Z",
    },
  ],
};

interface CreateTransactionInput {
  tanggal: string;
  tipeTransaksi: "Masuk" | "Keluar";
  kodeProperty: string;
  namaVendor: string;
  namaMaterial: string;
  satuan: string;
  qty: number;
  hargaSatuan: string;
  totalHarga: string;
  statusPembayaran: PaymentStatus;
  metodePembayaran: string;
  catatan: string;
}

interface MaterialContextValue {
  vendors: VendorItem[];
  stocks: MaterialStockItem[];
  transactions: MaterialTransaction[];
  addTransaction: (input: CreateTransactionInput) => {
    transaction: MaterialTransaction;
    createdNewVendor: boolean;
  };
  updateTransaction: (
    id: string,
    input: CreateTransactionInput
  ) => {
    transaction: MaterialTransaction | null;
    createdNewVendor: boolean;
  };
  markTransactionPaid: (
    id: string,
    metodePembayaran?: string,
    buktiBayar?: string | null
  ) => void;
  updatePaymentProof: (id: string, buktiBayar: string | null) => void;
  deleteTransaction: (id: string) => void;
  updateStockQty: (id: string, delta: number) => void;
  addVendor: (data: Omit<VendorItem, "id" | "createdAt">) => VendorItem;
  updateVendor: (id: string, data: Partial<VendorItem>) => void;
  deleteVendor: (id: string) => void;
}

const MaterialContext = createContext<MaterialContextValue | null>(null);

let cachedRaw: string | null = null;
let cachedParsed: MaterialState = INITIAL_STATE;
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

function getSnapshot(): MaterialState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (raw) {
      const parsed = JSON.parse(raw) as MaterialState;
      if (parsed && Array.isArray(parsed.vendors)) {
        cachedParsed = parsed;
        return cachedParsed;
      }
    }
  } catch {
    // Ignore storage errors
  }
  return INITIAL_STATE;
}

function getServerSnapshot(): MaterialState {
  return INITIAL_STATE;
}

function writeSnapshot(next: MaterialState) {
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

export function MaterialProvider({ children }: { children: React.ReactNode }) {
  const state = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const addTransaction = useCallback((input: CreateTransactionInput) => {
    const current = getSnapshot();
    const nowIso = new Date().toISOString();

    // 1. Auto-create vendor if not yet in List Vendor
    const cleanVendorName = input.namaVendor.trim();
    let existingVendor = current.vendors.find(
      (v) => v.namaVendor.toLowerCase() === cleanVendorName.toLowerCase()
    );
    let createdNewVendor = false;
    let nextVendors = current.vendors;

    if (!existingVendor && cleanVendorName) {
      const vNum = String(current.vendors.length + 1).padStart(3, "0");
      existingVendor = {
        id: `VND-${vNum}`,
        namaVendor: cleanVendorName,
        kategori: "Umum",
        noTelepon: "",
        email: "",
        alamat: "",
        namaBank: "",
        noRekening: "",
        atasNamaRekening: cleanVendorName,
        npwp: "",
        catatan: "Ditambahkan otomatis dari Transaksi Material.",
        createdAt: nowIso,
      };
      nextVendors = [existingVendor, ...current.vendors];
      createdNewVendor = true;
    }

    // 2. Update or create Stock Material
    const cleanMatName = input.namaMaterial.trim();
    const existingStock = current.stocks.find(
      (s) => s.namaMaterial.toLowerCase() === cleanMatName.toLowerCase()
    );
    const qtyDelta = input.tipeTransaksi === "Masuk" ? input.qty : -input.qty;
    let nextStocks = current.stocks;

    if (existingStock) {
      nextStocks = current.stocks.map((s) =>
        s.id === existingStock.id
          ? {
              ...s,
              stok: Math.max(0, s.stok + qtyDelta),
              hargaTerakhir: input.hargaSatuan || s.hargaTerakhir,
              updatedAt: nowIso,
            }
          : s
      );
    } else if (cleanMatName) {
      const mNum = String(current.stocks.length + 1).padStart(3, "0");
      const newStock: MaterialStockItem = {
        id: `MAT-${mNum}`,
        kodeMaterial: `MAT-${mNum}`,
        namaMaterial: cleanMatName,
        kategori: "Umum",
        satuan: input.satuan,
        stok: Math.max(0, qtyDelta),
        minStok: 3,
        hargaTerakhir: input.hargaSatuan || "0",
        updatedAt: nowIso,
      };
      nextStocks = [newStock, ...current.stocks];
    }

    // 3. Create Transaction
    const tNum = String(current.transactions.length + 1).padStart(3, "0");
    const newTx: MaterialTransaction = {
      id: `TRX-MAT-${tNum}`,
      tanggal: input.tanggal,
      tipeTransaksi: input.tipeTransaksi,
      kodeProperty: input.kodeProperty,
      vendorId: existingVendor?.id ?? "",
      namaVendor: existingVendor?.namaVendor ?? cleanVendorName,
      namaMaterial: cleanMatName,
      satuan: input.satuan,
      qty: input.qty,
      hargaSatuan: input.hargaSatuan,
      totalHarga: input.totalHarga,
      statusPembayaran: input.statusPembayaran,
      metodePembayaran: input.metodePembayaran,
      tanggalBayar:
        input.statusPembayaran === "Paid" ? input.tanggal : "",
      catatan: input.catatan,
      createdAt: nowIso,
    };

    writeSnapshot({
      vendors: nextVendors,
      stocks: nextStocks,
      transactions: [newTx, ...current.transactions],
    });

    return { transaction: newTx, createdNewVendor };
  }, []);

  const updateTransaction = useCallback(
    (id: string, input: CreateTransactionInput) => {
      const current = getSnapshot();
      const oldTx = current.transactions.find((t) => t.id === id);
      if (!oldTx) return { transaction: null, createdNewVendor: false };

      const nowIso = new Date().toISOString();
      const cleanVendorName = input.namaVendor.trim();
      let existingVendor = current.vendors.find(
        (v) => v.namaVendor.toLowerCase() === cleanVendorName.toLowerCase()
      );
      let createdNewVendor = false;
      let nextVendors = current.vendors;

      if (!existingVendor && cleanVendorName) {
        const vNum = String(current.vendors.length + 1).padStart(3, "0");
        existingVendor = {
          id: `VND-${vNum}`,
          namaVendor: cleanVendorName,
          kategori: "Umum",
          noTelepon: "",
          email: "",
          alamat: "",
          namaBank: "",
          noRekening: "",
          atasNamaRekening: cleanVendorName,
          npwp: "",
          catatan: "Ditambahkan otomatis dari Transaksi Material.",
          createdAt: nowIso,
        };
        nextVendors = [existingVendor, ...current.vendors];
        createdNewVendor = true;
      }

      // Adjust stock if material, type, or qty changed
      const oldDelta = oldTx.tipeTransaksi === "Masuk" ? oldTx.qty : -oldTx.qty;
      const newDelta = input.tipeTransaksi === "Masuk" ? input.qty : -input.qty;
      let nextStocks = current.stocks.map((s) => {
        if (s.namaMaterial.toLowerCase() === oldTx.namaMaterial.toLowerCase()) {
          return { ...s, stok: Math.max(0, s.stok - oldDelta), updatedAt: nowIso };
        }
        return s;
      });
      const targetStock = nextStocks.find(
        (s) =>
          s.namaMaterial.toLowerCase() === input.namaMaterial.trim().toLowerCase()
      );
      if (targetStock) {
        nextStocks = nextStocks.map((s) =>
          s.id === targetStock.id
            ? {
                ...s,
                stok: Math.max(0, s.stok + newDelta),
                hargaTerakhir: input.hargaSatuan || s.hargaTerakhir,
                updatedAt: nowIso,
              }
            : s
        );
      }

      const updatedTx: MaterialTransaction = {
        ...oldTx,
        tanggal: input.tanggal,
        tipeTransaksi: input.tipeTransaksi,
        kodeProperty: input.kodeProperty,
        vendorId: existingVendor?.id ?? oldTx.vendorId,
        namaVendor: existingVendor?.namaVendor ?? cleanVendorName,
        namaMaterial: input.namaMaterial.trim(),
        satuan: input.satuan,
        qty: input.qty,
        hargaSatuan: input.hargaSatuan,
        totalHarga: input.totalHarga,
        statusPembayaran: input.statusPembayaran,
        metodePembayaran: input.metodePembayaran,
        tanggalBayar:
          input.statusPembayaran === "Paid"
            ? oldTx.tanggalBayar || input.tanggal
            : "",
        catatan: input.catatan,
      };

      writeSnapshot({
        vendors: nextVendors,
        stocks: nextStocks,
        transactions: current.transactions.map((t) =>
          t.id === id ? updatedTx : t
        ),
      });

      return { transaction: updatedTx, createdNewVendor };
    },
    []
  );

  const updatePaymentProof = useCallback(
    (id: string, buktiBayar: string | null) => {
      const current = getSnapshot();
      writeSnapshot({
        ...current,
        transactions: current.transactions.map((t) =>
          t.id === id ? { ...t, buktiBayar } : t
        ),
      });
    },
    []
  );

  const markTransactionPaid = useCallback(
    (id: string, metodePembayaran?: string, buktiBayar?: string | null) => {
      const current = getSnapshot();
      const today = new Date().toISOString().slice(0, 10);
      writeSnapshot({
        ...current,
        transactions: current.transactions.map((t) =>
          t.id === id
            ? {
                ...t,
                statusPembayaran: "Paid",
                tanggalBayar: today,
                metodePembayaran: metodePembayaran || t.metodePembayaran,
                buktiBayar: buktiBayar ?? t.buktiBayar ?? null,
              }
            : t
        ),
      });
    },
    []
  );

  const deleteTransaction = useCallback((id: string) => {
    const current = getSnapshot();
    writeSnapshot({
      ...current,
      transactions: current.transactions.filter((t) => t.id !== id),
    });
  }, []);

  const updateStockQty = useCallback((id: string, delta: number) => {
    const current = getSnapshot();
    writeSnapshot({
      ...current,
      stocks: current.stocks.map((s) =>
        s.id === id
          ? {
              ...s,
              stok: Math.max(0, s.stok + delta),
              updatedAt: new Date().toISOString(),
            }
          : s
      ),
    });
  }, []);

  const addVendor = useCallback(
    (data: Omit<VendorItem, "id" | "createdAt">) => {
      const current = getSnapshot();
      const vNum = String(current.vendors.length + 1).padStart(3, "0");
      const created: VendorItem = {
        ...data,
        id: `VND-${vNum}`,
        createdAt: new Date().toISOString(),
      };
      writeSnapshot({
        ...current,
        vendors: [created, ...current.vendors],
      });
      return created;
    },
    []
  );

  const updateVendor = useCallback(
    (id: string, data: Partial<VendorItem>) => {
      const current = getSnapshot();
      writeSnapshot({
        ...current,
        vendors: current.vendors.map((v) =>
          v.id === id ? { ...v, ...data } : v
        ),
      });
    },
    []
  );

  const deleteVendor = useCallback((id: string) => {
    const current = getSnapshot();
    writeSnapshot({
      ...current,
      vendors: current.vendors.filter((v) => v.id !== id),
    });
  }, []);

  return (
    <MaterialContext.Provider
      value={{
        vendors: state.vendors,
        stocks: state.stocks,
        transactions: state.transactions,
        addTransaction,
        updateTransaction,
        markTransactionPaid,
        updatePaymentProof,
        deleteTransaction,
        updateStockQty,
        addVendor,
        updateVendor,
        deleteVendor,
      }}
    >
      {children}
    </MaterialContext.Provider>
  );
}

export function useMaterials() {
  const ctx = useContext(MaterialContext);
  if (!ctx) {
    throw new Error("useMaterials must be used within a MaterialProvider");
  }
  return ctx;
}
