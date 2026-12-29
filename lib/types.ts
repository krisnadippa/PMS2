export type ShowUnitStatus = "Terjadwal" | "Selesai" | "Deal" | "Dibatalkan";

export type AdmissionStatus = "Draft" | "Menunggu TTD" | "Aktif" | "Selesai";

export type AdditionalRequestType =
  | "Extra Access Card"
  | "Deep Cleaning"
  | "Laundry"
  | "Parkir Bulanan"
  | "Tambah Furniture";

export type AdditionalItemStatus = "Menunggu" | "Diproses" | "Selesai" | "Aktif";

export type WorkOrderStatus =
  | "Baru"
  | "Pengecekan"
  | "Pengerjaan"
  | "Selesai"
  | "Batal";
export type PaymentStatus = "Unpaid" | "Paid" | "Partial";

export interface VendorItem {
  id: string;
  namaVendor: string;
  kategori: string;
  noTelepon: string;
  email: string;
  alamat: string;
  namaBank: string;
  noRekening: string;
  atasNamaRekening: string;
  npwp: string;
  catatan: string;
  createdAt: string;
}

export interface MaterialStockItem {
  id: string;
  kodeMaterial: string;
  namaMaterial: string;
  kategori: string;
  satuan: string;
  stok: number;
  minStok: number;
  hargaTerakhir: string;
  updatedAt: string;
}

export interface MaterialTransaction {
  id: string;
  tanggal: string;
  tipeTransaksi: "Masuk" | "Keluar";
  kodeProperty: string;
  vendorId: string;
  namaVendor: string;
  namaMaterial: string;
  satuan: string;
  qty: number;
  hargaSatuan: string;
  totalHarga: string;
  statusPembayaran: PaymentStatus;
  metodePembayaran: string;
  tanggalBayar: string;
  buktiBayar?: string | null;
  catatan: string;
  createdAt: string;
}

export type InvoiceStatus = "Unpaid" | "Partial" | "Paid" | "Overdue";

export interface InvoiceCashOutItem {
  id: string;
  keterangan: string;
  qty: number;
  hargaSatuan: number;
}

export interface FinanceInvoice {
  id: string;
  nomorInvoice: string;
  kodeProperty: string;
  nomorProperty: string;
  namaPenyewa: string;
  status: InvoiceStatus;
  jatuhTempo: string; // YYYY-MM-DD
  jumlahTagihan: number;
  terbayar: number;
  // Detailed breakdown
  downPayment?: number;
  tglDownPayment?: string;
  fullPayment?: number;
  tglFullPayment?: string;
  depositTerm1?: number;
  tglDepositTerm1?: string;
  depositTerm2?: number;
  tglDepositTerm2?: string;
  biayaSewa?: number;
  jumlahPeriode?: number;
  cashOuts?: InvoiceCashOutItem[];
  extendedLease?: boolean;
  createdAt: string;
}

export type JtpsStatus = "Lunas" | "Mendekati JT" | "Jatuh Tempo";

export interface JtpsItem {
  id: string;
  aptUnit: string;
  kodeProperty: string;
  status: JtpsStatus;
  namaPenyewa: string;
  noWhatsapp: string;
  hargaSewa: number;
  sisaTagihan: number;
  periodeBayar: string;
  jatuhTempo: string; // YYYY-MM-DD
}

export type DspStatus = "Pending" | "Siap Transfer" | "Sudah Transfer";

export interface DspItem {
  id: string;
  noProperti: string;
  namaOwner: string;
  namaBank: string;
  noRekening: string;
  jtpsBruto: number;
  dealOwner: number;
  ipl: number;
  revFhl: number;
  perbaikanLainnya: number;
  dspNetOwner: number;
  status: DspStatus;
  periodeBulan?: string; // YYYY-MM
}

export interface OwnerTransferItem {
  id: string;
  dspId: string;
  noProperti: string;
  namaOwner: string;
  bankTujuan: string;
  noRekeningTujuan: string;
  nominalTransfer: number;
  tanggalTransfer: string;
  bankPengirim: string;
  buktiTransfer: string | null;
  catatan: string;
  createdAt: string;
}

export type DepositRefundStatus = "Ditahan" | "Siap Refund" | "Sudah Refund";

export interface DepositDeductionItem {
  id: string;
  keterangan: string;
  nominal: number;
}

export interface DepositItem {
  id: string;
  namaTenant: string;
  noWhatsapp: string;
  propertyUnit: string;
  depositT1: number;
  tglDepositT1: string;
  depositT2: number;
  tglDepositT2: string;
  potongan: number;
  catatanPotongan: string;
  potonganItems?: DepositDeductionItem[];
  sisaRefund: number;
  bankRefund: string;
  noRekeningRefund: string;
  atasNamaRefund: string;
  statusRfd: DepositRefundStatus;
  buktiRefund: string | null;
}

export type OwnerSurveyStatus = "Terjadwal" | "Selesai" | "Deal" | "Batal";

export interface OwnerShowUnit {
  id: string;
  namaPemilik: string;
  noWhatsapp: string;
  kodeProperty: string;
  noUnit: string;
  tanggalSurvey: string;
  jamSurvey: string;
  picSurvey: string;
  catatanStandardisasi: string;
  doneShowUnits?: DoneShowUnitEntry[];
  status: OwnerSurveyStatus;
  createdAt: string;
}

export type OwnerAdmissionStatus = "Draft" | "Menunggu PKS" | "Aktif" | "Selesai";

export interface OwnerAdmission {
  id: string;
  contractId?: string;
  ownerCode?: string;
  unitId?: string;
  namaPemilik: string;
  email: string;
  noWhatsapp: string;
  noDarurat?: string;
  noKtp: string;
  alamat: string;
  kodeProperty: string;
  noUnit: string;
  tanggalSurvey: string;
  picSurvey: string;
  tanggalMulaiPks: string;
  tanggalSelesaiPks: string;
  masaKerjaSama: string;
  lamaKontrak?: string;
  dealOwner: string;
  referalOwner?: string;
  jenisKerjasama?: string;
  hargaSewa?: string;
  luasUnit?: string;
  ipl?: string;
  sfp?: string;
  persenFee?: string;
  feeManagement?: string;
  namaBank: string;
  noRekening: string;
  atasNamaRekening: string;
  catatanStandardisasi: string;
  tipeUnit?: string;
  lantai?: string;
  ktpOwnerPhoto: string | null;
  pksSignedFile: string | null;
  pksSignedName?: string;
  unitPhotos: (string | null)[]; // 3 slots
  status: OwnerAdmissionStatus;
  createdAt: string;
}

export interface WorkOrderMaterial {
  id: string;
  materialName: string;
  qty: number;
}

export interface WorkOrderRequest {
  id: string;
  kodeProperty: string;
  nomorProperty: string;
  requestOleh: string;
  keluhan: string;
  tanggalPengerjaan: string; // YYYY-MM-DD
  jamMulai: string; // HH:mm
  jamSelesai: string; // HH:mm
  kodePekerjaan: string;
  kodeVendor: string;
  namaPetugas: string;
  pekerjaan: string;
  quantity: number;
  satuan: string;
  materials: WorkOrderMaterial[];
  hargaSatuan: string;
  biayaAdmin: string;
  hargaTotal: string;
  statusPekerjaan: WorkOrderStatus;
  statusPembayaran: PaymentStatus;
  kodePembayaran: string;
  catatanPekerjaan: string;
  stage1Photos?: (string | null)[];
  stage2Photos?: (string | null)[];
  stage3Photos?: (string | null)[];
  stage2Unlocked?: boolean;
  stage3Note?: string;
  createdAt: string;
}

export interface AdditionalRequestItem {
  id: string;
  category: "request" | "parkir";
  // Request fields
  kodeProperty?: string;
  noUnit: string;
  nama: string;
  jenisRequest?: AdditionalRequestType;
  tagihKe?: "Tenant" | "Owner" | "Management";
  keterangan?: string;
  // Parkir fields
  platNomor?: string;
  jenisKendaraan?: "MOTOR" | "MOBIL";
  email?: string;
  // Shared
  biaya: string;
  status: AdditionalItemStatus;
  createdAt: string;
}

export interface TenantAdmission {
  id: string;
  tenantId?: string;
  unitId?: string;
  nama: string;
  email: string;
  noWhatsapp: string;
  noDarurat?: string;
  idType: "KTP" | "Passport";
  noId: string;
  alamat: string;
  noRekening?: string;
  namaBank?: string;
  tanggalShowUnit: string;
  tanggalCheckIn: string;
  referral: string;
  namaReferral: string;
  kodePic: string;
  kodeProperty: string;
  nomorProperty: string;
  tanggalMulaiKontrak: string;
  tanggalSelesaiKontrak: string;
  masaSewa: string;
  lamaTinggal?: string;
  periodePembayaran: string;
  sistemBayar?: string;
  hargaSewa: string;
  depositSewa: string;
  tanggalDeposit: string;
  lunasDiAwal: boolean;
  depositTermin2: string;
  tanggalDepositTermin2: string;
  contractNumber: string;
  statusLaporHuniBaru?: string;
  ktpPhoto: string | null;
  unitPhotos: (string | null)[]; // 3 slots
  signedContractFile: string | null;
  signedContractName?: string;
  status: AdmissionStatus;
  createdAt: string;
}

export interface DoneShowUnitEntry {
  id: string;
  unitNo: string;
  photos: (string | null)[]; // 4 slots
}

export interface ShowUnitRequest {
  id: string;
  nama: string;
  noWhatsapp: string;
  tanggalShowUnit: string; // YYYY-MM-DD
  jamShowUnit: string; // HH:mm
  rencanaCheckIn: string; // YYYY-MM-DD or ""
  referral: string;
  namaReferral: string;
  kodeProperty: string;
  kodePic: string;
  typeUnit: string;
  rangeBudget: string;
  catatanAwal: string;
  status: ShowUnitStatus;
  createdAt: string;
  doneShowUnits?: DoneShowUnitEntry[];
}

export interface PropertyOption {
  code: string;
  name: string;
  location: string;
  totalUnits: number;
  occupiedUnits: number;
}

export interface PropertyUnitOption {
  unitNo: string;
  type: string;
  floor: string;
}

export type MasterUnitStatus = "Tersedia" | "Terisi" | "Maintenance";

export interface MasterProperty {
  id: string;
  code: string;
  name: string;
  location: string;
  address: string;
  iplDefault: number;
  picManager: string;
  status: "Aktif" | "Non-Aktif";
  createdAt: string;
}

export interface MasterPic {
  id: string;
  code: string;
  name: string;
  role: string;
  noWhatsapp: string;
  status: "Aktif" | "Non-Aktif";
  createdAt: string;
}

export interface MasterUnit {
  id: string;
  unitId?: string;
  kodeProperty: string;
  apartemen?: string;
  alamat?: string;
  tower?: string;
  blok?: string;
  unitNo: string;
  type: string;
  floor: string;
  luasSqm: number;
  ipl?: number;
  kondisiUnit?: string;
  hargaSewaStandar: number;
  status: MasterUnitStatus;
  catatan: string;
  ownerName?: string;
  ownerAdmissionId?: string;
  createdAt: string;
}

export interface PicOption {
  code: string;
  name: string;
  role: string;
}

export const PROPERTY_OPTIONS: PropertyOption[] = [
  {
    code: "FHL-01",
    name: "FamilHaus Sudirman",
    location: "Jakarta Selatan",
    totalUnits: 18,
    occupiedUnits: 16,
  },
  {
    code: "FHL-02",
    name: "FamilHaus Kemang",
    location: "Jakarta Selatan",
    totalUnits: 14,
    occupiedUnits: 12,
  },
  {
    code: "FHL-03",
    name: "FamilHaus Menteng",
    location: "Jakarta Pusat",
    totalUnits: 10,
    occupiedUnits: 9,
  },
  {
    code: "FHL-04",
    name: "FamilHaus BSD",
    location: "Tangerang Selatan",
    totalUnits: 16,
    occupiedUnits: 13,
  },
  {
    code: "FHL-05",
    name: "FamilHaus Kuningan",
    location: "Jakarta Selatan",
    totalUnits: 12,
    occupiedUnits: 10,
  },
];

export const PROPERTY_UNITS: Record<string, PropertyUnitOption[]> = {
  "FHL-01": [
    { unitNo: "FHL01 - 101", type: "Studio", floor: "Lt. 1" },
    { unitNo: "FHL01 - 102", type: "1 BR", floor: "Lt. 1" },
    { unitNo: "FHL01 - 201", type: "1 BR", floor: "Lt. 2" },
    { unitNo: "FHL01 - 305", type: "2 BR", floor: "Lt. 3" },
  ],
  "FHL-02": [
    { unitNo: "FHL02 - A01", type: "Studio", floor: "Lt. 1" },
    { unitNo: "FHL02 - A02", type: "Studio", floor: "Lt. 1" },
    { unitNo: "FHL02 - B04", type: "1 BR", floor: "Lt. 2" },
    { unitNo: "FHL02 - C01", type: "2 BR", floor: "Lt. 3" },
  ],
  "FHL-03": [
    { unitNo: "FHL03 - 01A", type: "1 BR", floor: "Lt. 1" },
    { unitNo: "FHL03 - 02B", type: "2 BR", floor: "Lt. 2" },
    { unitNo: "FHL03 - 03A", type: "3 BR", floor: "Lt. 3" },
  ],
  "FHL-04": [
    { unitNo: "FHL04 - 11", type: "Studio", floor: "Lt. 1" },
    { unitNo: "FHL04 - 12", type: "1 BR", floor: "Lt. 1" },
    { unitNo: "FHL04 - 21", type: "2 BR", floor: "Lt. 2" },
  ],
  "FHL-05": [
    { unitNo: "FHL05 - 501", type: "Studio", floor: "Lt. 5" },
    { unitNo: "FHL05 - 502", type: "1 BR", floor: "Lt. 5" },
    { unitNo: "FHL05 - 601", type: "2 BR", floor: "Lt. 6" },
  ],
};

export const PIC_OPTIONS: PicOption[] = [
  { code: "PIC-01", name: "Andi Pratama", role: "Leasing Specialist" },
  { code: "PIC-02", name: "Sinta Dewi", role: "Senior Property Advisor" },
  { code: "PIC-03", name: "Budi Santoso", role: "Unit Coordinator" },
  { code: "PIC-04", name: "Rina Kartika", role: "Tenant Relations" },
];

export const OWNER_SURVEY_PICS = [
  { code: "MAP", name: "Muhammad Arif Pratama" },
  { code: "SAM", name: "Samuel Wijaya" },
  { code: "BDW", name: "Budi Darmawan" },
  { code: "KDP", name: "Karina Dwi Putri" },
  { code: "KRS", name: "Krisna Pradipa" },
] as const;

export const REFERRAL_OPTIONS = [
  "Agen",
  "Security",
  "Juru Parkir",
  "Walk-in",
  "Media Sosial",
  "Lainnya",
] as const;

export const UNIT_TYPE_OPTIONS = [
  "Studio",
  "1 BR",
  "2 BR",
  "3 BR",
  "All",
] as const;

export const ADDITIONAL_REQUEST_TYPES: AdditionalRequestType[] = [
  "Extra Access Card",
  "Deep Cleaning",
  "Laundry",
  "Parkir Bulanan",
  "Tambah Furniture",
];

export const WAREHOUSE_MATERIALS = [
  "Freon R32",
  "Pipa PVC 1/2\"",
  "Kabel NYM 2x1.5",
  "Stop Kontak",
  "Lampu LED 12W",
  "Filter Air",
  "Kunci Pintu",
] as const;

export const WORK_JOB_CODES = [
  "Teknis",
  "AC / Elektronik",
  "Listrik / Plumbing",
  "Cleaning",
  "Sipil / Furniture",
  "Lainnya",
] as const;

export const VENDOR_CODES = ["Int", "Ext", "VND-AC", "VND-ELK", "VND-CLN"] as const;

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return "-";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

const BULAN_INDO = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function formatMonthLabel(ym: string): string {
  if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return ym;
  const [y, m] = ym.split("-");
  const idx = Number(m) - 1;
  return `${BULAN_INDO[idx] || m} ${y}`;
}

export function getWibTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function getWibCurrentMonthYm(): string {
  return getWibTodayIso().slice(0, 7);
}

export function formatDashedDate(isoDate: string): string {
  if (!isoDate) return "-";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

export function formatCurrencyInput(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

export function getPropertyLabel(code: string): string {
  const found = PROPERTY_OPTIONS.find((p) => p.code === code);
  return found ? `${found.code} — ${found.name}` : code;
}

export function getPicLabel(code: string): string {
  const found = PIC_OPTIONS.find((p) => p.code === code);
  return found ? `${found.code} — ${found.name}` : code;
}

/**
 * Compresses an image File to a lightweight JPEG data URL so it persists
 * reliably inside browser localStorage without hitting the ~5 MB quota.
 */
export function compressImageFile(
  file: File,
  maxDim = 1000,
  quality = 0.72
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gagal membaca file gambar."));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== "string") {
        reject(new Error("Format file tidak valid."));
        return;
      }
      if (!file.type.startsWith("image/")) {
        resolve(dataUrl);
        return;
      }
      const img = new Image();
      img.onerror = () => resolve(dataUrl);
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function normalizeBankName(raw?: string): string {
  const cleaned = (raw || "").replace(/\s+/g, " ").trim();
  if (!cleaned) return "";
  const lower = cleaned.toLowerCase();
  if (lower.includes("bca")) return "BCA";
  if (lower.includes("mandiri")) return "Mandiri";
  if (lower.includes("bni")) return "BNI";
  if (lower.includes("bri")) return "BRI";
  if (lower.includes("cimb")) return "CIMB Niaga";
  if (lower.includes("permata")) return "Permata";
  if (lower.includes("bsi") || lower.includes("syariah indonesia")) return "BSI";
  return cleaned;
}

const MONTH_MAP: Record<string, string> = {
  jan: "01", januari: "01", january: "01",
  feb: "02", februari: "02", february: "02",
  mar: "03", maret: "03", march: "03",
  apr: "04", april: "04",
  mei: "05", may: "05",
  jun: "06", juni: "06", june: "06",
  jul: "07", juli: "07", july: "07",
  agu: "08", ags: "08", agustus: "08", aug: "08", august: "08",
  sep: "09", sept: "09", september: "09",
  okt: "10", oktober: "10", oct: "10", october: "10",
  nov: "11", november: "11", nop: "11",
  des: "12", desember: "12", dec: "12", december: "12",
};

export function normalizeExcelDateToIso(raw?: string): string {
  const s = (raw || "").replace(/\s+/g, " ").trim();
  if (!s || s === "-" || s === "—") return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;

  // DD/MM/YYYY or DD-MM-YYYY
  const dmyNum = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})$/);
  if (dmyNum) {
    const dd = dmyNum[1].padStart(2, "0");
    const mm = dmyNum[2].padStart(2, "0");
    const yyyy = dmyNum[3].length === 2 ? `20${dmyNum[3]}` : dmyNum[3];
    return `${yyyy}-${mm}-${dd}`;
  }

  // "25 Jan 2025" or "2 Oct 2026"
  const dmyText = s.match(/^(\d{1,2})[\s\-\/]+([a-zA-Z]+)[\s\-\/,]+(\d{2,4})$/);
  if (dmyText) {
    const dd = dmyText[1].padStart(2, "0");
    const mm = MONTH_MAP[dmyText[2].toLowerCase()];
    const yyyy = dmyText[3].length === 2 ? `20${dmyText[3]}` : dmyText[3];
    if (mm) return `${yyyy}-${mm}-${dd}`;
  }

  // Excel serial number (e.g. 45682)
  if (/^\d{5}$/.test(s)) {
    const serial = Number(s);
    const utcDays = serial - 25569;
    const d = new Date(utcDays * 86400 * 1000);
    if (!Number.isNaN(d.getTime())) {
      return d.toISOString().slice(0, 10);
    }
  }

  return "";
}

const ACTIVE_FHL_STORAGE_KEYS = new Set([
  "fhl_additional_requests_clean_v3",
  "fhl_tenant_admissions_clean_v3",
  "fhl_finance_tracking_clean_v3",
  "fhl_work_orders_clean_v3",
  "fhl_master_data_clean_v3",
  "fhl_material_module_clean_v3",
  "fhl_owner_finance_clean_v3",
  "fhl_owner_show_unit_clean_v3",
  "fhl_show_unit_requests_clean_v3",
]);

let legacyPurged = false;

export function purgeLegacyFhlStorage() {
  if (typeof window === "undefined" || legacyPurged) return;
  legacyPurged = true;
  try {
    const toRemove: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith("fhl_") && !ACTIVE_FHL_STORAGE_KEYS.has(k)) {
        toRemove.push(k);
      }
    }
    toRemove.forEach((k) => window.localStorage.removeItem(k));
  } catch {
    // Ignore storage access errors
  }
}
