import {
  MasterProperty,
  MasterUnit,
  OwnerAdmission,
  TenantAdmission,
} from "./types";

const MASTER_DATA_KEY = "fhl_master_data_clean_v5";
const OWNER_KEY = "fhl_owner_show_unit_clean_v5";
const TENANT_KEY = "fhl_tenant_admissions_clean_v5";

export function extractCanonicalUnitKey(raw?: string): string {
  let s = (raw || "").trim();
  if (!s || s === "-" || s === "—") return "";
  // Strip common prefixes from Owner ID (O-), Tenant ID (T_), Contract IDs (PKS_, SPS_)
  s = s.replace(/^(pks|sps|o|t)[\-_]+/i, "").trim();
  return s.toLowerCase();
}

export function isBlankCell(v?: string): boolean {
  const s = (v || "").trim();
  if (!s) return true;
  const lower = s.toLowerCase();
  return (
    s === "-" ||
    s === "—" ||
    lower === "kosong" ||
    lower === "vacant" ||
    lower === "none" ||
    lower === "unit available" ||
    lower === "available"
  );
}

interface StoredMasterData {
  properties: MasterProperty[];
  units: MasterUnit[];
  pics: unknown[];
}

interface StoredOwnerData {
  surveys: unknown[];
  admissions: OwnerAdmission[];
}

function mergeDefined<T extends object>(base: T, incoming: Partial<T>): T {
  const out = { ...base };
  (Object.keys(incoming) as (keyof T)[]).forEach((k) => {
    const val = incoming[k];
    if (val !== undefined && val !== null && val !== "" && val !== "-") {
      out[k] = val;
    }
  });
  return out;
}

export interface SyncMasterResult {
  totalUnits: number;
  terisiCount: number;
  tersediaCount: number;
  linkedOwners: number;
  linkedTenants: number;
}

export function syncAllMasterStores(): SyncMasterResult {
  if (typeof window === "undefined") {
    return {
      totalUnits: 0,
      terisiCount: 0,
      tersediaCount: 0,
      linkedOwners: 0,
      linkedTenants: 0,
    };
  }

  let masterData: StoredMasterData = { properties: [], units: [], pics: [] };
  let ownerData: StoredOwnerData = { surveys: [], admissions: [] };
  let tenants: TenantAdmission[] = [];

  try {
    const rawM = window.localStorage.getItem(MASTER_DATA_KEY);
    if (rawM) masterData = JSON.parse(rawM) as StoredMasterData;
  } catch {
    // ignore
  }
  try {
    const rawO = window.localStorage.getItem(OWNER_KEY);
    if (rawO) ownerData = JSON.parse(rawO) as StoredOwnerData;
  } catch {
    // ignore
  }
  try {
    const rawT = window.localStorage.getItem(TENANT_KEY);
    if (rawT) tenants = JSON.parse(rawT) as TenantAdmission[];
  } catch {
    // ignore
  }

  const units = Array.isArray(masterData.units) ? masterData.units : [];
  const rawOwners = Array.isArray(ownerData.admissions) ? ownerData.admissions : [];
  const rawTenants = Array.isArray(tenants) ? tenants : [];

  // 1. Deduplicate / merge OwnerAdmissions sharing the same canonical unitKey
  const ownerByKey = new Map<string, OwnerAdmission>();
  const unkeyedOwners: OwnerAdmission[] = [];

  for (const o of rawOwners) {
    const key =
      extractCanonicalUnitKey(o.unitId) ||
      extractCanonicalUnitKey(o.ownerCode) ||
      extractCanonicalUnitKey(o.noUnit);
    if (!key || key === "-") {
      unkeyedOwners.push(o);
      continue;
    }
    const existing = ownerByKey.get(key);
    if (existing) {
      ownerByKey.set(key, mergeDefined(existing, o));
    } else {
      ownerByKey.set(key, { ...o });
    }
  }
  const mergedOwners = [...Array.from(ownerByKey.values()), ...unkeyedOwners];

  // 2. Deduplicate / merge TenantAdmissions sharing the same canonical unitKey
  const tenantByKey = new Map<string, TenantAdmission>();
  const unkeyedTenants: TenantAdmission[] = [];

  for (const t of rawTenants) {
    if (isBlankCell(t.nama)) continue;
    const key =
      extractCanonicalUnitKey(t.unitId) ||
      extractCanonicalUnitKey(t.tenantId) ||
      extractCanonicalUnitKey(t.nomorProperty);
    if (!key || key === "-") {
      unkeyedTenants.push(t);
      continue;
    }
    const existing = tenantByKey.get(key);
    if (existing) {
      const merged = mergeDefined(existing, t);
      if (existing.status === "Aktif" || t.status === "Aktif") {
        merged.status = "Aktif";
      }
      tenantByKey.set(key, merged);
    } else {
      tenantByKey.set(key, { ...t });
    }
  }
  const mergedTenants = [...Array.from(tenantByKey.values()), ...unkeyedTenants];

  // Build unit lookup by canonical key (unitId, id, or unitNo)
  const unitByKey = new Map<string, MasterUnit>();
  for (const u of units) {
    const k1 = extractCanonicalUnitKey(u.unitId);
    const k2 = extractCanonicalUnitKey(u.id);
    const k3 = extractCanonicalUnitKey(u.unitNo);
    if (k1) unitByKey.set(k1, u);
    if (k2) unitByKey.set(k2, u);
    if (k3 && !unitByKey.has(k3)) unitByKey.set(k3, u);
  }

  let linkedOwners = 0;
  let linkedTenants = 0;

  // 3. Link Owners -> Units
  const finalOwners = mergedOwners.map((o) => {
    const key =
      extractCanonicalUnitKey(o.unitId) ||
      extractCanonicalUnitKey(o.ownerCode) ||
      extractCanonicalUnitKey(o.noUnit);
    const matchedUnit = key ? unitByKey.get(key) : undefined;
    if (!matchedUnit) return o;
    linkedOwners++;
    return {
      ...o,
      unitId: matchedUnit.unitId || o.unitId,
      kodeProperty: matchedUnit.kodeProperty,
      noUnit: matchedUnit.unitNo || matchedUnit.unitId || o.noUnit,
      tipeUnit: matchedUnit.type || o.tipeUnit,
      lantai: matchedUnit.floor || o.lantai,
    };
  });

  // 4. Link Tenants -> Units
  const activeUnitIds = new Set<string>();
  const finalTenants = mergedTenants.map((t) => {
    const key =
      extractCanonicalUnitKey(t.unitId) ||
      extractCanonicalUnitKey(t.tenantId) ||
      extractCanonicalUnitKey(t.nomorProperty);
    const matchedUnit = key ? unitByKey.get(key) : undefined;
    if (matchedUnit) {
      linkedTenants++;
      if (t.status !== "Selesai" && !isBlankCell(t.nama)) {
        activeUnitIds.add(matchedUnit.id);
      }
      return {
        ...t,
        unitId: matchedUnit.unitId || t.unitId,
        kodeProperty: matchedUnit.kodeProperty,
        nomorProperty: matchedUnit.unitNo || matchedUnit.unitId || t.nomorProperty,
      };
    }
    return t;
  });

  // 5. Update Units with owner info and accurate Tersedia/Terisi status
  const finalOwnerByUnitKey = new Map<string, OwnerAdmission>();
  for (const o of finalOwners) {
    const k = extractCanonicalUnitKey(o.unitId) || extractCanonicalUnitKey(o.ownerCode);
    if (k) finalOwnerByUnitKey.set(k, o);
  }

  let terisiCount = 0;
  let tersediaCount = 0;

  const finalUnits: MasterUnit[] = units.map((u) => {
    const uKey = extractCanonicalUnitKey(u.unitId) || extractCanonicalUnitKey(u.unitNo);
    const matchedOwner = uKey ? finalOwnerByUnitKey.get(uKey) : undefined;
    const isOccupied = activeUnitIds.has(u.id);
    const nextStatus =
      u.status === "Maintenance"
        ? "Maintenance"
        : isOccupied
          ? "Terisi"
          : "Tersedia";

    if (nextStatus === "Terisi") terisiCount++;
    else if (nextStatus === "Tersedia") tersediaCount++;

    return {
      ...u,
      status: nextStatus,
      ownerName: matchedOwner?.namaPemilik || u.ownerName,
      ownerAdmissionId: matchedOwner?.id || u.ownerAdmissionId,
    };
  });

  // Persist all 3 stores and notify listeners
  try {
    window.localStorage.setItem(
      MASTER_DATA_KEY,
      JSON.stringify({ ...masterData, units: finalUnits })
    );
    window.localStorage.setItem(
      OWNER_KEY,
      JSON.stringify({ ...ownerData, admissions: finalOwners })
    );
    window.localStorage.setItem(TENANT_KEY, JSON.stringify(finalTenants));
  } catch {
    // ignore storage errors
  }

  window.dispatchEvent(new Event("fhl_master_data_change"));
  window.dispatchEvent(new Event("fhl_admission_updated"));
  window.dispatchEvent(new StorageEvent("storage", { key: OWNER_KEY }));
  window.dispatchEvent(new StorageEvent("storage", { key: TENANT_KEY }));

  return {
    totalUnits: finalUnits.length,
    terisiCount,
    tersediaCount,
    linkedOwners,
    linkedTenants,
  };
}
