"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMaterials } from "@/lib/material-store";
import { VendorForm } from "@/components/vendor-form";

function EditVendorContent() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { vendors } = useMaterials();

  const vendor = vendors.find((v) => v.id === id);

  if (!vendor) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
        <p className="text-sm font-semibold text-slate-800">
          Data Vendor tidak ditemukan.
        </p>
        <Link
          href="/material/vendors"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5B417] text-[#18181B] text-xs font-semibold hover:bg-[#E0A312] transition-colors"
        >
          Kembali ke List Vendor
        </Link>
      </div>
    );
  }

  return <VendorForm key={vendor.id} vendor={vendor} />;
}

export default function EditVendorPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Memuat data Vendor...
        </div>
      }
    >
      <EditVendorContent />
    </Suspense>
  );
}
