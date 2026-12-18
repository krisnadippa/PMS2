"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useShowUnits } from "@/lib/show-unit-store";
import { AdmissionForm } from "@/components/admission-form";

function CreateAdmissionContent() {
  const searchParams = useSearchParams();
  const showUnitId = searchParams.get("showUnitId");
  const { requests } = useShowUnits();

  const sourceShowUnit = showUnitId
    ? requests.find((item) => item.id === showUnitId)
    : undefined;

  return (
    <AdmissionForm
      key={sourceShowUnit?.id ?? "new"}
      sourceShowUnit={sourceShowUnit}
    />
  );
}

export default function CreateAdmissionPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-400">
          Memuat form Admission Tenant...
        </div>
      }
    >
      <CreateAdmissionContent />
    </Suspense>
  );
}
