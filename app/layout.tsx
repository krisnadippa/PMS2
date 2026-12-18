import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ShowUnitProvider } from "@/lib/show-unit-store";
import { AdmissionProvider } from "@/lib/admission-store";
import { AdditionalProvider } from "@/lib/additional-store";
import { MaintenanceProvider } from "@/lib/maintenance-store";
import { MaterialProvider } from "@/lib/material-store";
import { FinanceProvider } from "@/lib/finance-store";
import { OwnerFinanceProvider } from "@/lib/owner-finance-store";
import { OwnerShowUnitProvider } from "@/lib/owner-show-unit-store";
import { MasterDataProvider } from "@/lib/master-data-store";
import { AdminShell } from "@/components/admin-shell";
import { DialogProvider } from "@/components/confirm-dialog";
import { PdfPreviewProvider } from "@/components/pdf-preview-modal";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FamilHaus Living — Admin Panel Manajemen Apartemen",
  description:
    "Sistem admin manajemen apartemen FamilHaus Living untuk pengelolaan tenant show unit, properti, dan penagihan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAFC] text-slate-900">
        <ShowUnitProvider>
          <AdmissionProvider>
            <AdditionalProvider>
              <MaintenanceProvider>
                <MaterialProvider>
                  <FinanceProvider>
                    <OwnerFinanceProvider>
                      <OwnerShowUnitProvider>
                        <MasterDataProvider>
                          <DialogProvider>
                            <PdfPreviewProvider>
                              <AdminShell>{children}</AdminShell>
                            </PdfPreviewProvider>
                          </DialogProvider>
                        </MasterDataProvider>
                      </OwnerShowUnitProvider>
                    </OwnerFinanceProvider>
                  </FinanceProvider>
                </MaterialProvider>
              </MaintenanceProvider>
            </AdditionalProvider>
          </AdmissionProvider>
        </ShowUnitProvider>
      </body>
    </html>
  );
}
