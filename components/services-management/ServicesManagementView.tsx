"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft, ChevronRight, Eye, FileText, Grid2X2, HeartHandshake,
  PackageOpen, Pencil, RefreshCw, Search, UsersRound, X,
} from "lucide-react";
import { PUBLIC_SITE_URL } from "@/lib/cmsPages";
import { sitePagesApi, type SitePageSummary } from "@/lib/sitePagesApi";

const overviewEditor = "/pages/servicesPage";
const editPath = (key: string) => `/pages/${encodeURIComponent(key + "Page")}`;
const titleOf = (page: SitePageSummary) => page.title.replace(/^Service\s*[–-]\s*/i, "");
const statusOf = (page: SitePageSummary) => page.publish?.status ?? "Published";

function MetricCard({ icon: Icon, tone, surface, valueTone, label, value, note }: { icon: typeof Grid2X2; tone: string; surface: string; valueTone: string; label: string; value: string; note: string }) {
  return (
    <div className={`relative flex h-[56px] min-w-0 items-center gap-[10px] overflow-hidden rounded-[7px] border px-[12px] py-[7px] shadow-[0_1px_2px_rgba(15,23,42,0.02)] ${surface}`}>
      <span className={`grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full bg-white/80 ring-1 ring-inset ring-black/5 ${tone}`}>
        <Icon size={16} strokeWidth={1.8} />
      </span>
      <div className="flex min-w-0 flex-1 flex-col justify-center overflow-hidden">
        <p className="break-words text-[9px] font-semibold leading-[11px] text-slate-800">{label}</p>
        <div className="mt-[2px] flex items-baseline gap-[6px]">
          <span className={`text-[17px] font-semibold leading-none tracking-[-.03em] ${valueTone}`}>{value}</span>
          <span className={`truncate text-[8.5px] font-semibold leading-none ${note.startsWith("↑") ? "text-emerald-700" : "text-[#536987]"}`}>{note}</span>
        </div>
      </div>
    </div>
  );
}

export default function ServicesManagementView() {
  const [services, setServices] = useState<SitePageSummary[]>([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All Status");
  const [source, setSource] = useState("All Content");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [message, setMessage] = useState("Loading services…");

  useEffect(() => {
    let active = true;
    void sitePagesApi.list().then((pages) => {
      if (!active) return;
      setServices(pages.filter((item) => item.path.startsWith("/services/")));
      setMessage("");
    }).catch((err) => { if (active) setMessage(err.message); });
    return () => { active = false; };
  }, []);

  const rows = useMemo(() => services.filter((service) => {
    const matchesQuery = `${service.title} ${service.path} ${service.seo?.metaDescription || ""}`.toLowerCase().includes(query.toLowerCase());
    const matchesSource = source === "All Content" || (source === "CMS saved" ? Boolean(service.updatedAt) : !service.updatedAt);
    return matchesQuery && matchesSource && (status === "All Status" || statusOf(service) === status);
  }), [services, query, status, source]);

  const statuses = [...new Set(services.map(statusOf))];
  const published = services.filter((service) => statusOf(service) === "Published").length;
  const saved = services.filter((service) => service.updatedAt).length;
  const sections = services.reduce((sum, service) => sum + service.activeSectionCount, 0);
  const publishedPercent = services.length ? published / services.length * 100 : 0;
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const offset = (currentPage - 1) * pageSize;
  const pageRows = rows.slice(offset, offset + pageSize);

  const clear = () => { setQuery(""); setStatus("All Status"); setSource("All Content"); setPage(1); };
  return (
    <div style={{ fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' }} className="min-h-screen bg-[#F8FAF9] px-4 pb-8 pt-3 text-slate-800 antialiased sm:px-5">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div><h1 className="text-[22px] font-semibold leading-none tracking-[-.03em] text-[#123E2D]">Services Management</h1><div className="mt-2 flex items-center gap-1.5 text-[9.5px] font-semibold text-slate-500"><span>Dashboard</span><ChevronRight size={10} /><span className="text-slate-700">Services Management</span></div></div>
          <Link href={overviewEditor} className="inline-flex min-h-9 items-center gap-2 rounded-md bg-[#075D3D] px-4 text-[11px] font-semibold text-white shadow-sm hover:bg-[#064B32]"><Pencil size={14} /> Edit Services Page</Link>
        </div>

        {message && <p role="status" className="mt-2 text-xs">{message}</p>}
        <div className="mt-2 grid w-full items-stretch gap-1.5 sm:grid-cols-2 lg:grid-cols-5">
          <MetricCard icon={Grid2X2} tone="text-emerald-700" surface="border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-emerald-100/55" valueTone="text-emerald-800" label="Total Services" value={String(services.length)} note="" />
          <MetricCard icon={Pencil} tone="text-blue-600" surface="border-blue-200 bg-gradient-to-br from-blue-50 via-white to-blue-100/60" valueTone="text-blue-800" label="Published Services" value={String(published)} note="" />
          <MetricCard icon={Eye} tone="text-amber-600" surface="border-amber-200 bg-gradient-to-br from-amber-50 via-white to-amber-100/70" valueTone="text-amber-800" label="Active Sections" value={String(sections)} note="" />
          <MetricCard icon={PackageOpen} tone="text-violet-600" surface="border-violet-200 bg-gradient-to-br from-violet-50 via-white to-violet-100/65" valueTone="text-violet-800" label="CMS Saved" value={String(saved)} note="" />
          <MetricCard icon={UsersRound} tone="text-orange-600" surface="border-orange-200 bg-gradient-to-br from-orange-50 via-white to-orange-100/70" valueTone="text-orange-800" label="Default Content" value={String(services.length - saved)} note="" />
        </div>

        <div className="mt-1.5 grid gap-1.5 text-[11px] xl:grid-cols-[minmax(0,1fr)_280px] [&_input]:!text-[11.5px] [&_select]:!text-[11.5px] [&_button]:!text-[10.5px] [&_thead]:!text-[9.5px] [&_tbody]:!text-[10.5px] [&_tbody_p]:!text-[10.5px] [&_aside_h2]:!text-[11.5px] [&_aside_p]:!text-[10px]">
          <div className="min-w-0 overflow-hidden">
            <div className="mb-1.5 grid items-center gap-1.5 sm:grid-cols-[minmax(230px,1fr)_130px_145px_auto_auto]">
              <label className="relative"><Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" /><input value={query} onChange={(event) => { setQuery(event.target.value); setPage(1); }} placeholder="Search services by name or keyword..." className="h-10 w-full rounded-lg border border-slate-200 bg-white pl-9 pr-9 text-[11px] outline-none focus:border-emerald-500" />{query && <button onClick={() => setQuery("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"><X size={13} /></button>}</label>
              <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-[10.5px] font-semibold outline-none"><option>All Status</option>{statuses.map((value) => <option key={value}>{value}</option>)}</select>
              <select value={source} onChange={(event) => { setSource(event.target.value); setPage(1); }} className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-[10.5px] font-semibold outline-none"><option>All Content</option><option>CMS saved</option><option>Default</option></select>
              <button onClick={clear} className="flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-[10.5px] font-semibold"><RefreshCw size={13} /> Clear</button>
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[940px] border-collapse text-left">
                  <thead>
                    <tr className="h-10 border-b border-slate-200 bg-slate-50/80 text-[8.5px] font-semibold uppercase tracking-[.06em] text-slate-500">
                      <th className="min-w-[235px] px-3">Service</th>
                      <th className="px-2">Content</th>
                      <th className="px-2">Status</th>
                      <th className="px-2 text-center">Active Sections</th>
                      <th className="px-2">Last Updated</th>
                      <th className="px-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pageRows.length === 0 && <tr><td colSpan={6} className="p-5 text-center text-slate-500">No service pages found.</td></tr>}
                    {pageRows.map((service) => {
                      const publishStatus = statusOf(service);
                      return (
                        <tr key={service.key} className="h-16 border-b border-slate-100 last:border-0 hover:bg-slate-50/60">
                          <td className="px-3">
                            <div className="flex items-center gap-2.5">
                              <span className="grid size-10 shrink-0 place-items-center rounded-md bg-emerald-50 text-emerald-700"><FileText size={16} /></span>
                              <div>
                                <p className="font-semibold text-slate-900">{titleOf(service)}</p>
                                <p className="mt-1 max-w-xs text-slate-500">{service.seo?.metaDescription || service.path}</p>
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-2">{service.updatedAt ? "CMS saved" : "Default"}</td>
                          <td className="px-2">
                            <span className={`rounded-md px-2 py-1 font-semibold ${publishStatus === "Published" ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                              {publishStatus}
                            </span>
                          </td>
                          <td className="px-2 text-center">{service.activeSectionCount} / {service.sectionCount}</td>
                          <td className="whitespace-nowrap px-2">{service.updatedAt ? new Date(service.updatedAt).toLocaleDateString("en-IN") : "—"}</td>
                          <td className="px-3">
                            <div className="flex items-center justify-center gap-1.5">
                              <Link href={editPath(service.key)} aria-label={`Edit ${titleOf(service)}`} className="grid size-7 place-items-center rounded-md border border-slate-200"><Pencil size={11} /></Link>
                              <a href={`${PUBLIC_SITE_URL}${service.path}`} target="_blank" rel="noreferrer" aria-label={`Preview ${titleOf(service)}`} className="grid size-7 place-items-center rounded-md border border-slate-200"><Eye size={11} /></a>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3 text-[9.5px] text-slate-500">
                <span>Showing {rows.length ? offset + 1 : 0}–{offset + pageRows.length} of {rows.length} services</span>
                <div className="flex items-center gap-2">
                  <button aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={13} /></button>
                  <span>{currentPage} / {totalPages}</span>
                  <button aria-label="Next page" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}><ChevronRight size={13} /></button>
                </div>
                <select aria-label="Services per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>
                  {[10, 25, 50].map((size) => <option key={size} value={size}>{size} / page</option>)}
                </select>
              </div>
            </div>
          </div>

          <aside className="space-y-1.5">
            <section className="rounded-xl border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-slate-900">Service Overview</h2>
              <div className="mt-4 flex items-center gap-5">
                <div className="grid size-24 shrink-0 place-items-center rounded-full" style={{ background: `conic-gradient(#087345 0 ${publishedPercent}%, #e2e8f0 ${publishedPercent}% 100%)` }}>
                  <div className="grid size-[68px] place-items-center rounded-full bg-white text-center">
                    <div><span className="block text-lg">{services.length}</span><span className="text-[8px] text-slate-500">Total Services</span></div>
                  </div>
                </div>
                <div className="space-y-3 text-[9px]">
                  <p>Published ({published})</p>
                  <p>Other statuses ({services.length - published})</p>
                </div>
              </div>
            </section>
            <section className="rounded-xl border border-slate-200 bg-white p-3">
              <h2 className="mb-2 font-semibold">Recently Updated</h2>
              {!saved && <p className="text-slate-500">No CMS edits to service pages yet.</p>}
              {[...services].filter((item) => item.updatedAt).sort((a, b) => Date.parse(b.updatedAt!) - Date.parse(a.updatedAt!)).slice(0, 3).map((item) => (
                <Link key={item.key} href={editPath(item.key)} className="block truncate py-1.5 font-semibold text-emerald-800">{titleOf(item)}</Link>
              ))}
            </section>
            <section className="relative min-h-[92px] overflow-hidden rounded-xl bg-[#075D3D] px-4 py-3 text-white">
              <p className="font-semibold">Services landing page</p>
              <Link href={overviewEditor} className="relative z-10 mt-2 inline-block rounded-md bg-white px-3 py-1.5 font-semibold text-[#075D3D]">Edit Services Page</Link>
              <HeartHandshake className="absolute -bottom-3 right-2 text-emerald-300/30" size={62} />
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
