"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { MaterialTransactionForm } from "@/components/material-transaction-form";

function CreateTransactionContent() {
  const searchParams = useSearchParams();
  const prefillMaterial = searchParams.get("material") ?? "";
  const prefillSatuan = searchParams.get("satuan") ?? "Pcs";
  const prefillHarga = searchParams.get("harga") ?? "";
  const prefillTipe =
    searchParams.get("tipe") === "Keluar" ? "Keluar" : "Masuk";

  return (
    <MaterialTransactionForm
      key={`${prefillMaterial}-${prefillTipe}`}
      prefillMaterial={prefillMaterial}
      prefillSatuan={prefillSatuan}
      prefillHarga={prefillHarga}
      prefillTipe={prefillTipe}
    />
  );
}

export default function CreateMaterialTransactionPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Memuat form Create Transaksi...
        </div>
      }
    >
      <CreateTransactionContent />
    </Suspense>
  );
}
