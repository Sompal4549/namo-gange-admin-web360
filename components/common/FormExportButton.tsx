"use client";

import { Download } from "lucide-react";
import { exportToExcel, extractFormEntries } from "@/lib/exportExcel";

export default function FormExportButton({
  filename = "form-export",
  sheetName = "Form Data",
  label = "Export Excel",
  formId,
  className = "",
}: {
  filename?: string;
  sheetName?: string;
  label?: string;
  formId?: string;
  className?: string;
}) {
  const handleExport = (e: React.MouseEvent<HTMLButtonElement>) => {
    const container = formId
      ? (document.getElementById(formId) as HTMLElement | null)
      : (e.currentTarget.closest("form") ?? e.currentTarget.closest("main") ?? document.body);
    if (!container) return;
    const rows = extractFormEntries(container);
    exportToExcel({
      filename,
      sheetName,
      headers: ["Field", "Value"],
      rows: rows.length > 0 ? rows : [["Status", "No form fields found"]],
    });
  };

  return (
    <button
      type="button"
      onClick={handleExport}
      className={`inline-flex h-[36px] shrink-0 items-center justify-center gap-[6px] whitespace-nowrap rounded-[6px] border border-[#cbd5e1] bg-white px-[14px] text-[13px] font-semibold text-[#1e3a8a] shadow-xs transition-colors hover:bg-[#f1f5f9] ${className}`}
    >
      <Download size={14} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}
