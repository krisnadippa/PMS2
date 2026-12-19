export type PdfStatusTone = "emerald" | "amber" | "rose" | "orange" | "slate";

export interface PdfTemplateOptions {
  docTitle: string;
  docSubtitle?: string;
  docCode: string;
  printDate?: string;
  statusLabel?: string;
  statusTone?: PdfStatusTone;
  bodyHtml: string;
  footerNote?: string;
}

export function escapePdfHtml(str: string | number | undefined | null): string {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const TONE_MAP: Record<PdfStatusTone, { bg: string; fg: string; bd: string }> = {
  emerald: { bg: "#ECFDF5", fg: "#047857", bd: "#A7F3D0" },
  amber: { bg: "#FFFBEB", fg: "#B45309", bd: "#FDE68A" },
  rose: { bg: "#FEF2F2", fg: "#B91C1C", bd: "#FECACA" },
  orange: { bg: "#FFF7ED", fg: "#C2410C", bd: "#FED7AA" },
  slate: { bg: "#F1F5F9", fg: "#334155", bd: "#CBD5E1" },
};

export function buildPdfHtml(opts: PdfTemplateOptions): string {
  const tone = TONE_MAP[opts.statusTone || "slate"];
  const today = new Date().toLocaleDateString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "long",
    year: "numeric",
  }) + " (WIB)";

  return `<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8" />
<title>${escapePdfHtml(opts.docTitle)} - ${escapePdfHtml(opts.docCode)}</title>
<style>
  @page { size: A4; margin: 16mm; }
  * { box-sizing: border-box; }
  body {
    font-family: "Segoe UI", -apple-system, BlinkMacSystemFont, Arial, sans-serif;
    color: #0F172A;
    font-size: 12px;
    line-height: 1.55;
    margin: 0;
    padding: 24px 28px;
    background: #FFFFFF;
  }
  @media print {
    body { padding: 0; }
  }
  .doc-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-bottom: 14px;
    border-bottom: 2px solid #EA580C;
    margin-bottom: 18px;
  }
  .brand {
    display: flex;
    align-items: center;
    gap: 11px;
  }
  .brand-mark {
    width: 38px;
    height: 38px;
    border-radius: 9px;
    background: #EA580C;
    color: #FFFFFF;
    font-weight: 800;
    font-size: 15px;
    display: flex;
    align-items: center;
    justify-content: center;
    letter-spacing: -0.5px;
  }
  .brand-title {
    font-size: 17px;
    font-weight: 800;
    color: #0F172A;
    letter-spacing: -0.3px;
  }
  .brand-title span { color: #EA580C; }
  .brand-sub {
    font-size: 11px;
    color: #64748B;
  }
  .doc-meta {
    text-align: right;
    font-size: 11px;
    color: #475569;
    line-height: 1.6;
  }
  .doc-meta strong { color: #0F172A; }

  .banner {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-radius: 10px;
    padding: 12px 16px;
    margin-bottom: 18px;
  }
  .banner h1 {
    margin: 0;
    font-size: 15px;
    font-weight: 800;
    color: #0F172A;
    text-transform: uppercase;
    letter-spacing: 0.4px;
  }
  .banner p {
    margin: 2px 0 0;
    font-size: 11px;
    color: #64748B;
  }
  .status-pill {
    display: inline-block;
    padding: 4px 12px;
    border-radius: 999px;
    font-size: 11px;
    font-weight: 700;
    background: ${tone.bg};
    color: ${tone.fg};
    border: 1px solid ${tone.bd};
    white-space: nowrap;
  }

  .section-title {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
    color: #334155;
    margin: 18px 0 8px;
    padding-bottom: 5px;
    border-bottom: 1px solid #E2E8F0;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    margin-bottom: 14px;
  }
  th, td {
    border: 1px solid #E2E8F0;
    padding: 8px 10px;
    text-align: left;
    vertical-align: top;
    font-size: 11.5px;
  }
  th {
    background: #F8FAFC;
    color: #475569;
    font-weight: 600;
  }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  .kv-table th { width: 22%; }
  .kv-table td { width: 28%; color: #0F172A; font-weight: 500; }

  .summary-box {
    background: #FFF7ED;
    border: 1px solid #FED7AA;
    border-radius: 10px;
    padding: 12px 16px;
    margin-top: 12px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .summary-box .label { font-size: 12px; font-weight: 700; color: #9A3412; }
  .summary-box .value { font-size: 16px; font-weight: 800; color: #C2410C; font-variant-numeric: tabular-nums; }

  .note-box {
    background: #F8FAFC;
    border: 1px solid #E2E8F0;
    border-radius: 8px;
    padding: 10px 14px;
    font-size: 11.5px;
    color: #334155;
    margin-top: 10px;
  }

  .unit-photo-block {
    margin-bottom: 14px;
    page-break-inside: avoid;
  }
  .unit-photo-title {
    font-size: 11.5px;
    font-weight: 700;
    color: #9A3412;
    background: #FFF7ED;
    border-left: 3px solid #EA580C;
    padding: 6px 10px;
    border-radius: 4px;
    margin-bottom: 8px;
  }
  .photo-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 10px;
  }
  .photo-card {
    border: 1px solid #E2E8F0;
    border-radius: 8px;
    overflow: hidden;
    background: #F8FAFC;
  }
  .photo-card img {
    width: 100%;
    height: 175px;
    object-fit: cover;
    display: block;
  }
  .empty-box {
    padding: 16px;
    text-align: center;
    background: #F8FAFC;
    border: 1px dashed #CBD5E1;
    border-radius: 8px;
    color: #64748B;
    font-size: 11px;
  }

  .signs {
    display: flex;
    justify-content: space-between;
    gap: 32px;
    margin-top: 34px;
    page-break-inside: avoid;
  }
  .sign-box {
    width: 44%;
    text-align: center;
    font-size: 11.5px;
    color: #334155;
  }
  .sign-line {
    margin-top: 58px;
    border-top: 1px solid #334155;
    padding-top: 6px;
    font-weight: 700;
    color: #0F172A;
  }

  .doc-footer {
    margin-top: 26px;
    padding-top: 10px;
    border-top: 1px solid #E2E8F0;
    display: flex;
    justify-content: space-between;
    font-size: 10px;
    color: #64748B;
  }
</style>
</head>
<body>
  <div class="doc-header">
    <div class="brand">
      <div class="brand-mark">FH</div>
      <div>
        <div class="brand-title">FamilHaus <span>Living</span></div>
        <div class="brand-sub">Manajemen Pengelolaan Apartemen &amp; Hunian</div>
      </div>
    </div>
    <div class="doc-meta">
      <div><strong>No. Dokumen:</strong> ${escapePdfHtml(opts.docCode)}</div>
      <div><strong>Tanggal Cetak:</strong> ${escapePdfHtml(opts.printDate || today)}</div>
    </div>
  </div>

  <div class="banner">
    <div>
      <h1>${escapePdfHtml(opts.docTitle)}</h1>
      ${opts.docSubtitle ? `<p>${escapePdfHtml(opts.docSubtitle)}</p>` : ""}
    </div>
    ${
      opts.statusLabel
        ? `<span class="status-pill">${escapePdfHtml(opts.statusLabel)}</span>`
        : ""
    }
  </div>

  ${opts.bodyHtml}

  <div class="doc-footer">
    <span>${escapePdfHtml(opts.footerNote || "Dokumen Resmi — FamilHaus Living Admin Panel")}</span>
    <span>Dicetak pada ${escapePdfHtml(opts.printDate || today)}</span>
  </div>
</body>
</html>`;
}
