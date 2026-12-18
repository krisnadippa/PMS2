"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { OwnerAdmissionForm } from "@/components/owner-admission-form";
import { useOwnerShowUnits } from "@/lib/owner-show-unit-store";

function CreateOwnerAdmissionInner() {
  const searchParams = useSearchParams();
  const surveyId = searchParams.get("surveyId");
  const { surveys } = useOwnerShowUnits();

  const sourceSurvey = surveyId ? surveys.find((s) => s.id === surveyId) : undefined;

  return <OwnerAdmissionForm key={sourceSurvey?.id || "new"} sourceSurvey={sourceSurvey} />;
}

export default function CreateOwnerAdmissionPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Memuat form Owner Admission...
        </div>
      }
    >
      <CreateOwnerAdmissionInner />
    </Suspense>
  );
}
