"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { FileDown } from "lucide-react";
import { reportFiles, saveBlob, shareApi } from "@/lib/competitorAnalyzerApi";
import ReportView from "@/components/competitor-analyzer/ReportView";
import presentation from "@/components/competitor-analyzer/presentation.module.css";
import { btnGhost, ErrorBox, errorText, fmtDate, useLoader } from "@/components/competitor-analyzer/ui";

/*
 * Read-only shared competitor report (no login). The backend returns an allow-listed projection of ONE fixed run;
 * expired / revoked links return 404. Nothing here can change data or spend AI budget.
 */

export default function SharedCompetitorReport() {
  const { token } = useParams<{ token: string }>();
  const { data, error } = useLoader(() => shareApi.publicReport(token), [token]);
  const [busy, setBusy] = useState("");
  const [dlError, setDlError] = useState("");

  const pdf = async (lang: "en" | "hi") => {
    setBusy(lang);
    setDlError("");
    try {
      saveBlob(await reportFiles.publicPdf(token, lang), `competitor-report-${lang}.pdf`);
    } catch (e) {
      setDlError(errorText(e, "PDF download failed"));
    } finally {
      setBusy("");
    }
  };

  return (
    <div className={`${presentation.shell} min-h-screen bg-slate-50`}>
      <header className="border-b border-teal-100 bg-white">
        <div className="mx-auto flex max-w-[1300px] flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div>
            <p className="text-xs uppercase tracking-wide text-teal-700">Namo Gange Trust · Competitor website report</p>
            <h1 className="text-lg font-semibold text-slate-800">{data?.studyName ?? "Shared report"}</h1>
            {data && <p className="text-xs text-slate-500">Checked {fmtDate(data.finishedAt)} · read-only link</p>}
          </div>
          {data && (
            <div className="flex gap-2">
              <button type="button" className={btnGhost} disabled={!!busy} onClick={() => pdf("en")}><FileDown size={14} /> {busy === "en" ? "Preparing…" : "PDF (English)"}</button>
              <button type="button" className={btnGhost} disabled={!!busy} onClick={() => pdf("hi")}><FileDown size={14} /> {busy === "hi" ? "तैयार हो रहा है…" : "PDF (हिंदी)"}</button>
            </div>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-[1440px] space-y-1 p-1.5 md:p-3">
        <ErrorBox message={error ? `${error} — the link may have expired or been revoked.` : dlError} />
        {!data && !error && <p className="text-sm text-slate-500">Loading report…</p>}
        {data && (
          <ReportView
            mode="public"
            run={{ _id: data.runId, finishedAt: data.finishedAt, report: data.report }}
            actions={data.actions}
            screenshot={(domain) => () => reportFiles.publicScreenshot(token, domain)}
            favicon={(domain) => () => reportFiles.publicFavicon(token, domain)}
          />
        )}
      </main>
    </div>
  );
}
