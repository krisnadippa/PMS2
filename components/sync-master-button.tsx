"use client";

import React from "react";
import { RefreshCw } from "lucide-react";
import { useDialog } from "@/components/confirm-dialog";
import { syncAllMasterStores } from "@/lib/master-sync";

export function SyncMasterButton() {
  const dialog = useDialog();

  const handleSync = async () => {
    const res = syncAllMasterStores();
    await dialog.notify({
      title: "Sinkronisasi Master Data Selesai",
      message: `${res.totalUnits} Total Unit (${res.terisiCount} Terisi, ${res.tersediaCount} Tersedia) • ${res.linkedOwners} Owner & ${res.linkedTenants} Tenant berhasil dihubungkan.`,
      variant: "success",
    });
  };

  return (
    <button
      type="button"
      onClick={handleSync}
      className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#EA580C]/40 bg-[#FFF7ED] px-3.5 text-sm font-semibold text-[#C2410C] transition-colors hover:bg-[#FFEDD5]"
    >
      <RefreshCw className="h-4 w-4" />
      Sinkronkan Data
    </button>
  );
}
