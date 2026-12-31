"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMaterials } from "@/lib/material-store";
import { MaterialTransactionForm } from "@/components/material-transaction-form";

function EditTransactionContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { transactions } = useMaterials();

  const record = transactions.find((t) => t.id === id);

  if (!record) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-800">
          Data Transaksi tidak ditemukan.
        </p>
        <Link
          href="/material"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5B417] text-[#18181B] text-xs font-semibold hover:bg-[#E0A312] transition-colors"
        >
          Kembali ke List Transaksi
        </Link>
      </div>
    );
  }

  return <MaterialTransactionForm key={record.id} initialRecord={record} />;
}

export default function EditMaterialTransactionPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Memuat data Transaksi...
        </div>
      }
    >
      <EditTransactionContent />
    </Suspense>
  );
}
