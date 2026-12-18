import Link from "next/link";
import { ArrowLeft, Building2, MapPin } from "lucide-react";
import { PROPERTY_OPTIONS } from "@/lib/types";

export default function PropertiesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-600 hover:bg-amber-50 hover:text-orange-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Unit & Properti Apartemen
          </h1>
          <p className="text-sm text-slate-500">
            Daftar properti FamilHaus Living beserta ketersediaan unitnya.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {PROPERTY_OPTIONS.map((prop) => {
          const available = prop.totalUnits - prop.occupiedUnits;
          const pct = Math.round((prop.occupiedUnits / prop.totalUnits) * 100);
          return (
            <div
              key={prop.code}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-xs space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-[#FFF7ED] text-[#EA580C] flex items-center justify-center">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[#EA580C]">
                      {prop.code}
                    </span>
                    <h2 className="text-base font-bold text-slate-900">
                      {prop.name}
                    </h2>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {available} Ready
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <MapPin className="w-3.5 h-3.5 text-amber-500" />
                {prop.location}
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-500">Okupansi</span>
                  <span className="font-semibold text-slate-800">
                    {prop.occupiedUnits}/{prop.totalUnits} Unit ({pct}%)
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#F59E0B]"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
