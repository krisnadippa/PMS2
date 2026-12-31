"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { OwnerAdmissionForm } from "@/components/owner-admission-form";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";

function EditOwnerAdmissionInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const { admissions } = useOwnerShowUnits();

  const record = id ? admissions.find((a) => a.id === id) : undefined;

  if (!record) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-medium text-slate-700">
          Data Owner Admission tidak ditemukan.
        </p>
        <Link
          href="/owner-admission"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#F5B417] px-4 py-2 text-xs font-semibold text-[#18181B] hover:bg-[#E0A312]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Kembali ke List Owner Admission
        </Link>
      </div>
    );
  }

  return <OwnerAdmissionForm key={record.id} initialRecord={record} />;
}

export default function EditOwnerAdmissionPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Memuat data Owner Admission...
        </div>
      }
    >
      <EditOwnerAdmissionInner />
    </Suspense>
  );
}
