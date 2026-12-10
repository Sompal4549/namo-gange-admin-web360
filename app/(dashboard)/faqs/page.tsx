"use client";

import React, { useEffect, useMemo, useState } from "react";
import { faqsApi, type Faq } from "@/lib/faqsApi";
import { useRouter } from "next/navigation";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Eye,
  Filter,
  HelpCircle,
  MessageCircleMore,
  MoreVertical,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  SlidersHorizontal,
  Star,
  ThumbsUp,
  Trash2,
  Upload,
  Download,
  GripVertical,
} from "lucide-react";

const categoryColors = ["#0f766e", "#2563eb", "#7c3aed", "#f97316", "#f59e0b", "#64748b"];

function MetricCard({
  icon,
  iconClass,
  label,
  value,
  note,
  noteTone = "text-[#64748b]",
}: {
  icon: React.ReactNode;
  iconClass: string;
  label: string;
  value: string;
  note: string;
  noteTone?: string;
}) {
  return (
    <div className="relative flex h-[56px] min-w-0 items-center gap-[10px] overflow-hidden rounded-[7px] border border-[#e7e9ec] bg-white px-[12px] py-[7px] shadow-[0_1px_2px_rgba(15,23,42,0.02)]">
      <div className={`grid h-[34px] w-[34px] shrink-0 place-items-center rounded-full ${iconClass}`}>
        {icon}
      </div>

      <div className="min-w-0 flex-1 overflow-hidden">
        <p className="break-words text-[9px] font-semibold leading-[11px] text-[#34435e]">{label}</p>
        <div className="mt-[2px] flex items-baseline gap-[6px]">
          <span className="text-[17px] font-semibold leading-none tracking-[-0.03em] text-[#10204a]">
            {value}
          </span>
          <span className={`truncate text-[8.5px] font-semibold ${noteTone}`}>
            {note}
          </span>
        </div>
      </div>
    </div>
  );
}

export default function FAQsManagementPage() {
  const router = useRouter();
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [notice, setNotice] = useState("Loading FAQs…");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  useEffect(() => {
    let active = true;
    void faqsApi.getAll().then((records) => {
      if (!active) return;
      setFaqs(records);
      setNotice("");
    }).catch((err) => { if (active) setNotice(err.message); });
    return () => { active = false; };
  }, []);

  async function remove(id: string) {
    if (!window.confirm("Delete this FAQ?")) return;
    try {
      await faqsApi.delete(id);
      setFaqs((records) => records.filter((item) => item._id !== id));
    } catch (err) {
      setNotice(err instanceof Error ? err.message : "Could not delete the FAQ.");
    }
  }

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All Categories");
  const [status, setStatus] = useState("All Status");
  const [visibility, setVisibility] = useState("All Visibility");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const FAQS = useMemo(() => faqs.map((item) => ({
    id: item._id,
    question: item.question,
    summary: item.shortAnswer || item.answer,
    answer: item.answer,
    category: item.category || "General",
    status: item.isActive === false ? "Draft" : "Published",
    visibility: item.visibility || "Public",
    views: item.views ?? 0,
    votes: item.votes ?? 0,
    order: item.order ?? 0,
    updatedOn: new Date(item.updatedAt).toLocaleDateString("en-IN"),
    updatedBy: item.updatedBy,
  })).sort((a, b) => a.order - b.order), [faqs]);
  const counts = new Map<string, number>();
  FAQS.forEach((item) => counts.set(item.category, (counts.get(item.category) ?? 0) + 1));
  const categoryData = [...counts].map(([label, value], index) => ({ label, value, color: categoryColors[index % categoryColors.length] }));
  let angle = 0;
  const segments = categoryData.map(({ value, color }) => {
    const start = angle;
    angle += value / FAQS.length * 100;
    return `${color} ${start}% ${angle}%`;
  });
  const topViewedFaqs = [...FAQS].filter((item) => item.views > 0).sort((a, b) => b.views - a.views).slice(0, 5);
  const rows = useMemo(() => {
    return FAQS.filter((item) => {
      const searchMatch =
        !query ||
        `${item.question} ${item.summary}`
          .toLowerCase()
          .includes(query.toLowerCase());

      const categoryMatch =
        category === "All Categories" || item.category === category;

      const statusMatch = status === "All Status" || item.status === status;

      const visibilityMatch =
        visibility === "All Visibility" || item.visibility === visibility;

      return searchMatch && categoryMatch && statusMatch && visibilityMatch;
    });
  }, [FAQS, query, category, status, visibility]);

  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const offset = (currentPage - 1) * pageSize;
  const visibleRows = rows.slice(offset, offset + pageSize);

  const clearFilters = () => {
    setPage(1);
    setQuery("");
    setCategory("All Categories");
    setStatus("All Status");
    setVisibility("All Visibility");
  };

  const toggleExpand = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <main
      style={{
        fontFamily:
          'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      }}
      className="h-full min-h-0 w-full overflow-y-auto overflow-x-hidden bg-[#fffefb] px-[18px] py-[14px] text-[#142347] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300"
    >
      <div className="min-h-full w-full">
        {/* HEADER */}
        <header className="flex items-start justify-between gap-[16px]">
          <div>
            <h1 className="text-[24px] font-semibold leading-none tracking-[-0.02em] text-[#0b2a6b]">
              FAQs Management
            </h1>

            <nav className="mt-[9px] flex items-center gap-[8px] text-[10.5px] font-semibold text-[#1d2b58]">
              <span>Dashboard</span>
              <span className="text-[#7b8597]">›</span>
              <span>FAQs Management</span>
            </nav>
          </div>

          <div className="flex items-center gap-[12px]">
            <button
              type="button"
              onClick={() => router.push("/faqs/new")}
              className="inline-flex h-[40px] items-center gap-[8px] rounded-[6px] bg-[linear-gradient(180deg,#076636_0%,#03542c_100%)] px-[20px] text-[10.5px] font-semibold text-white shadow-[0_7px_16px_rgba(5,94,49,.12)] transition hover:opacity-95"
            >
              <Plus className="h-[15px] w-[15px]" />
              Add New FAQ
            </button>

            <button
              type="button"
              onClick={() => router.push("/faqs/settings")}
              className="inline-flex h-[40px] items-center gap-[8px] rounded-[6px] border border-[#dfe3e7] bg-white px-[18px] text-[10.5px] font-semibold text-[#273655] transition hover:bg-slate-50"
            >
              <Settings className="h-[15px] w-[15px]" />
              FAQ Settings
            </button>
          </div>
        </header>

        {notice && <p role="status" className="mt-3 text-xs">{notice}</p>}
        {/* STATS */}
        <section className="mt-[18px] grid grid-cols-5 gap-[14px]">
          <MetricCard
            icon={<MessageCircleMore className="h-[16px] w-[16px]" strokeWidth={1.8} />}
            iconClass="bg-emerald-50 text-emerald-700"
            label="Total FAQs"
            value={String(FAQS.length)}
            note={`Published: ${FAQS.filter((item) => item.status === "Published").length}`}
          />

          <MetricCard
            icon={<SlidersHorizontal className="h-[16px] w-[16px]" strokeWidth={1.8} />}
            iconClass="bg-violet-50 text-violet-600"
            label="Categories"
            value={String(counts.size)}
            note=""
          />

          <MetricCard
            icon={<Eye className="h-[16px] w-[16px]" strokeWidth={1.8} />}
            iconClass="bg-orange-50 text-orange-500"
            label="Total Views"
            value={FAQS.reduce((sum, item) => sum + item.views, 0).toLocaleString()}
            note=""
            noteTone="text-emerald-700"
          />

          <MetricCard
            icon={<ThumbsUp className="h-[16px] w-[16px]" strokeWidth={1.8} />}
            iconClass="bg-blue-50 text-blue-600"
            label="Helpful Votes"
            value={FAQS.reduce((sum, item) => sum + item.votes, 0).toLocaleString()}
            note=""
            noteTone="text-emerald-700"
          />

          <MetricCard
            icon={<CircleHelp className="h-[16px] w-[16px]" strokeWidth={1.8} />}
            iconClass="bg-rose-50 text-rose-500"
            label="Unanswered"
            value={String(FAQS.filter((item) => !item.answer).length)}
            note=""
            noteTone="text-rose-500"
          />
        </section>

        {/* MAIN CONTENT */}
        <section className="mt-[16px] grid items-start gap-[14px] xl:grid-cols-[minmax(0,1fr)_320px]">
          {/* LEFT */}
          <div className="min-w-0 overflow-hidden">
            {/* FILTERS */}
            <div className="flex flex-wrap items-center gap-[10px]">
              <label className="relative min-w-[180px] flex-1">
                <Search className="absolute right-[13px] top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-[#5d6b84]" />
                <input
                  value={query}
                  onChange={(event) => { setQuery(event.target.value); setPage(1); }}
                  placeholder="Search FAQs by question or keyword..."
                  className="h-[40px] w-full rounded-[6px] border border-[#dfe4e8] bg-white px-[14px] pr-[40px] text-[10.5px] font-semibold text-[#273655] outline-none placeholder:text-[#8b95a7]"
                />
              </label>

              <select
                value={category}
                onChange={(event) => { setCategory(event.target.value); setPage(1); }}
                className="h-[40px] min-w-[125px] rounded-[6px] border border-[#dfe4e8] bg-white px-[10px] text-[10px] font-semibold text-[#2a3855] outline-none"
              >
                <option>All Categories</option>
                {categoryData.map(({ label }) => <option key={label}>{label}</option>)}
              </select>

              <select
                value={status}
                onChange={(event) => { setStatus(event.target.value); setPage(1); }}
                className="h-[40px] min-w-[110px] rounded-[6px] border border-[#dfe4e8] bg-white px-[10px] text-[10px] font-semibold text-[#2a3855] outline-none"
              >
                <option>All Status</option>
                <option>Published</option>
                <option>Draft</option>
              </select>

              <select
                value={visibility}
                onChange={(event) => { setVisibility(event.target.value); setPage(1); }}
                className="h-[40px] min-w-[115px] rounded-[6px] border border-[#dfe4e8] bg-white px-[10px] text-[10px] font-semibold text-[#2a3855] outline-none"
              >
                <option>All Visibility</option>
                <option>Public</option>
                <option>Members Only</option>
                <option>Internal</option>
              </select>

              <button
                type="button"
                className="inline-flex h-[40px] items-center justify-center gap-[6px] rounded-[6px] border border-[#cfe4d7] bg-white px-[12px] text-[10px] font-semibold text-[#146a3f] shrink-0"
              >
                <Filter className="h-[14px] w-[14px]" />
                More Filters
              </button>

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-[40px] items-center justify-center gap-[6px] rounded-[6px] border border-[#dfe4e8] bg-white px-[12px] text-[10px] font-semibold text-[#35445f] shrink-0"
              >
                <RefreshCw className="h-[14px] w-[14px]" />
                Clear
              </button>
            </div>

            {/* TABLE */}
            <div className="mt-[12px] overflow-hidden rounded-[8px] border border-[#e7e9ec] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[930px] border-collapse text-left">
                  <thead>
                    <tr className="h-[42px] border-b border-[#e7e9ec] bg-[#fafbfc] text-[8.5px] font-semibold uppercase tracking-[0.04em] text-[#44516a]">
                      <th className="w-[42px] px-[12px] text-center">
                        <input type="checkbox" />
                      </th>
                      <th className="px-[8px]">Question</th>
                      <th className="px-[8px]">Category</th>
                      <th className="px-[8px]">Status</th>
                      <th className="px-[8px] text-center">Views</th>
                      <th className="px-[8px] text-center whitespace-nowrap">Helpful Votes</th>
                      <th className="px-[8px] whitespace-nowrap">Updated On</th>
                      <th className="px-[8px] text-center">Actions</th>
                    </tr>
                  </thead>

                  <tbody>
                    {!visibleRows.length && <tr><td colSpan={9} className="p-6 text-center text-xs text-slate-600">No FAQs found.</td></tr>}
                    {visibleRows.map((item) => {
                      const isExpanded = expandedId === item.id;

                      return (
                        <React.Fragment key={item.id}>
                          <tr
                            onClick={() => toggleExpand(item.id)}
                            className={`h-[62px] cursor-pointer border-b border-[#eef0f2] align-middle transition ${isExpanded ? "bg-[#f5fbf7]" : "hover:bg-slate-50/60"
                              }`}
                          >
                            <td
                              className="px-[12px] text-center"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <input type="checkbox" />
                            </td>

                            <td className="px-[8px]">
                              <div className="min-w-[300px]">
                                <p className="text-[10.5px] font-semibold leading-tight text-[#19274a]">
                                  {item.question}
                                </p>
                                <p className="mt-[4px] max-w-[330px] text-[8.8px] font-semibold leading-[1.35] text-[#53627c]">
                                  {item.summary}
                                </p>
                              </div>
                            </td>

                            <td className="px-[8px]">
                              <span
                                className={`inline-flex whitespace-nowrap rounded-[5px] px-[8px] py-[4px] text-[8px] font-semibold bg-emerald-50 text-emerald-700`}
                              >
                                {item.category}
                              </span>
                            </td>

                            <td className="px-[8px]">
                              <span className="inline-flex items-center gap-[5px] rounded-[5px] bg-emerald-50 px-[8px] py-[4px] text-[8px] font-semibold text-emerald-700">
                                <span className="h-[5px] w-[5px] rounded-full bg-emerald-500" />
                                {item.status}
                              </span>
                            </td>

                            <td className="px-[8px] text-center">
                              <span className="text-[9.5px] font-semibold tabular-nums text-[#2f3d58]">
                                {item.views.toLocaleString()}
                              </span>
                            </td>

                            <td className="px-[8px]">
                              <div className="flex items-center justify-center gap-[6px] text-emerald-700">
                                <ThumbsUp className="h-[12px] w-[12px]" />
                                <span className="text-[9.5px] font-semibold tabular-nums">
                                  {item.votes}
                                </span>
                              </div>
                            </td>

                            <td className="px-[8px] whitespace-nowrap">
                              <span className="text-[9px] font-semibold text-[#2c3a58]">
                                {item.updatedOn}
                              </span>
                              <span className="ml-[4px] text-[8px] font-semibold text-[#68758d]">
                                {item.updatedBy ? `By ${item.updatedBy}` : ""}
                              </span>
                            </td>

                            <td
                              className="px-[8px]"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <div className="flex items-center justify-center gap-[8px]">
                                <button
                                  type="button"
                                  onClick={() => toggleExpand(item.id)}
                                  className="grid h-[30px] w-[30px] place-items-center rounded-[5px] border border-[#e1e5e9] bg-white text-[#4b5871] hover:bg-slate-50"
                                >
                                  <Eye className="h-[12px] w-[12px]" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => router.push(`/faqs/new?id=${encodeURIComponent(item.id)}`)}
                                  className="grid h-[30px] w-[30px] place-items-center rounded-[5px] border border-[#e1e5e9] bg-white text-[#4b5871] hover:bg-slate-50"
                                >
                                  <Pencil className="h-[12px] w-[12px]" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void remove(item.id)} aria-label="Delete FAQ"
                                  className="grid h-[30px] w-[30px] place-items-center rounded-[5px] border border-[#e1e5e9] bg-white text-[#4b5871] hover:bg-slate-50"
                                >
                                  <Trash2 className="h-[12px] w-[12px]" />
                                </button>
                              </div>
                            </td>
                          </tr>

                          {/* EXPANDED ACCORDION PANEL */}
                          {isExpanded && (
                            <tr className="bg-[#f7fbf8] border-b border-[#e5ece7]">
                              <td colSpan={8} className="px-[24px] py-[14px]">
                                <div className="rounded-[7px] border border-[#d6e6dc] bg-white p-[14px] shadow-[0_2px_6px_rgba(7,91,51,0.04)]">
                                  <div className="flex items-center justify-between gap-[12px]">
                                    <div className="flex items-center gap-[8px]">
                                      <span className="grid h-[22px] w-[22px] place-items-center rounded-full bg-[#eaf4ee] text-[10px] font-semibold text-[#0b2a6b]">
                                        Q
                                      </span>
                                      <h4 className="text-[12px] font-semibold text-[#172648]">
                                        {item.question}
                                      </h4>
                                    </div>
                                    <span className="rounded-[4px] border border-[#d0e4d7] bg-[#f2f8f4] px-[8px] py-[2px] text-[8.5px] font-semibold text-[#0b2a6b]">
                                      Visibility: {item.visibility}
                                    </span>
                                  </div>

                                  <div className="mt-[10px] pl-[30px]">
                                    <p className="text-[10px] font-semibold leading-[1.6] text-[#34435e]">
                                      {item.answer}
                                    </p>

                                    <div className="mt-[12px] flex items-center justify-between border-t border-[#f0f4f2] pt-[10px]">
                                      <div className="flex items-center gap-[14px] text-[9px] font-semibold text-[#5c6a83]">
                                        <span>Category: <span className="text-[#0b2a6b]">{item.category}</span></span>
                                        <span>Total Views: <span className="text-[#19274a]">{item.views.toLocaleString()}</span></span>
                                        <span>Helpful Votes: <span className="text-emerald-700">{item.votes} 👍</span></span>
                                      </div>

                                      <div className="flex items-center gap-[8px]">
                                        <button
                                          type="button"
                                          onClick={() => router.push(`/faqs/new?id=${encodeURIComponent(item.id)}`)}
                                          className="inline-flex h-[28px] items-center gap-[6px] rounded-[5px] border border-[#d6ded9] bg-white px-[10px] text-[8.5px] font-semibold text-[#0b2a6b] hover:bg-emerald-50"
                                        >
                                          <Pencil className="h-[10px] w-[10px]" />
                                          Edit FAQ
                                        </button>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </React.Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="flex min-h-[58px] items-center justify-between gap-3 border-t border-[#e7e9ec] px-3 text-[10px]">
                <span>Showing {rows.length ? offset + 1 : 0}–{offset + visibleRows.length} of {rows.length} FAQs</span>
                <div className="flex items-center gap-2">
                  <button type="button" aria-label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><ChevronLeft size={14} /></button>
                  <span>{currentPage} / {totalPages}</span>
                  <button type="button" aria-label="Next page" disabled={currentPage === totalPages} onClick={() => setPage(currentPage + 1)}><ChevronRight size={14} /></button>
                </div>
                <select aria-label="FAQs per page" value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}>
                  {[10, 25, 50].map((size) => <option key={size} value={size}>{size} / page</option>)}
                </select>
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR */}
          <aside className="space-y-[12px]">
            {/* CATEGORY DONUT */}
            <section className="rounded-[8px] border border-[#e7e9ec] bg-white px-[14px] py-[13px] shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
              <h2 className="text-[12px] font-semibold text-[#19274a]">
                FAQ Categories
              </h2>

              <div className="mt-[12px] flex items-center gap-[14px]">
                <div
                  className="grid h-[120px] w-[120px] shrink-0 place-items-center rounded-full"
                  style={{
                    background: segments.length ? `conic-gradient(${segments.join(", ")})` : "#e2e8f0",
                  }}
                >
                  <div className="grid h-[76px] w-[76px] place-items-center rounded-full bg-white text-center">
                    <div>
                      <p className="text-[18px] font-semibold leading-none text-[#10204a]">{counts.size}</p>
                      <p className="mt-[4px] text-[8px] font-semibold text-[#61708c]">
                        Categories
                      </p>
                    </div>
                  </div>
                </div>

                <div className="min-w-0 flex-1 space-y-[8px]">
                  {categoryData.map((item) => (
                    <div
                      key={item.label}
                      className="grid grid-cols-[8px_1fr_auto] items-center gap-[7px]"
                    >
                      <span
                        className="h-[8px] w-[8px] rounded-full"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="truncate text-[8.5px] font-semibold text-[#34425e]">
                        {item.label}
                      </span>
                      <span className="whitespace-nowrap text-[8.3px] font-semibold text-[#34425e]">
                        ({item.value})
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* QUICK ACTIONS */}
            <section className="rounded-[8px] border border-[#e7e9ec] bg-white px-[14px] py-[13px] shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
              <h2 className="text-[12px] font-semibold text-[#19274a]">
                Quick Actions
              </h2>

              <div className="mt-[10px] space-y-[7px]">
                <button
                  type="button"
                  onClick={() => router.push("/faqs/new")}
                  className="flex h-[36px] w-full items-center gap-[9px] rounded-[5px] border border-[#e2e6ea] bg-white px-[10px] text-[9px] font-semibold text-[#293854] transition hover:bg-slate-50"
                >
                  <Plus className="h-[13px] w-[13px]" />
                  Add New FAQ
                </button>

                <button
                  type="button"
                  onClick={() => router.push("/faqs/settings")}
                  className="flex h-[36px] w-full items-center gap-[9px] rounded-[5px] border border-[#e2e6ea] bg-white px-[10px] text-[9px] font-semibold text-[#293854] transition hover:bg-slate-50"
                >
                  <SlidersHorizontal className="h-[13px] w-[13px]" />
                  Manage Categories
                </button>

                <button
                  type="button"
                  className="flex h-[36px] w-full items-center gap-[9px] rounded-[5px] border border-[#e2e6ea] bg-white px-[10px] text-[9px] font-semibold text-[#293854] transition hover:bg-slate-50"
                >
                  <GripVertical className="h-[13px] w-[13px]" />
                  Reorder FAQs
                </button>

                <button
                  type="button"
                  onClick={() => router.push("/faqs/settings")}
                  className="flex h-[36px] w-full items-center gap-[9px] rounded-[5px] border border-[#e2e6ea] bg-white px-[10px] text-[9px] font-semibold text-[#293854] transition hover:bg-slate-50"
                >
                  <Settings className="h-[13px] w-[13px]" />
                  FAQ Settings
                </button>
              </div>
            </section>

            {/* TOP VIEWED */}
            <section className="rounded-[8px] border border-[#e7e9ec] bg-white px-[14px] py-[13px] shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
              <div className="flex items-center justify-between gap-[10px]">
                <h2 className="text-[12px] font-semibold text-[#19274a]">
                  Top Viewed FAQs
                </h2>

                <button
                  type="button"
                  className="rounded-[5px] border border-[#d9eadf] bg-white px-[8px] py-[4px] text-[8px] font-semibold text-[#14683d]"
                >
                  View All
                </button>
              </div>

              <div className="mt-[10px] space-y-[8px]">
                {!topViewedFaqs.length && <p className="text-[9px] text-slate-500">No views recorded.</p>}
                {topViewedFaqs.map(({ id, question: label, views: count }, index) => (
                  <div
                    key={id}
                    className="grid grid-cols-[20px_1fr_auto] items-center gap-[8px]"
                  >
                    <span className="text-[13px] font-semibold text-[#17234a]">
                      {index + 1}
                    </span>

                    <span className="truncate text-[8.5px] font-semibold text-[#34425e]">
                      {label}
                    </span>

                    <span className="flex items-center gap-[5px] whitespace-nowrap text-[8.5px] font-semibold text-[#4b5870]">
                      <Eye className="h-[10px] w-[10px] text-[#7c8799]" />
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* GREEN CTA */}
            <section className="relative overflow-hidden rounded-[8px] bg-[linear-gradient(135deg,#08643a_0%,#07542f_100%)] px-[18px] py-[18px] text-white shadow-[0_7px_18px_rgba(5,94,49,.12)]">
              <div className="relative z-10 max-w-[210px]">
                <p className="text-[12px] font-semibold leading-[1.5]">
                  Keep your answers up-to-date
                  <br />
                  and help more people.
                </p>

                <button
                  type="button"
                  onClick={() => router.push("/faqs/new")}
                  className="mt-[16px] inline-flex h-[36px] items-center gap-[8px] rounded-[5px] bg-white px-[14px] text-[9px] font-semibold text-[#0b2a6b] transition hover:bg-slate-100"
                >
                  Add New FAQ
                  <ChevronRight className="h-[12px] w-[12px]" />
                </button>
              </div>

              <HelpCircle className="absolute -bottom-[20px] right-[10px] h-[96px] w-[96px] text-emerald-200/20" strokeWidth={1.2} />
            </section>
          </aside>
        </section>
      </div>
    </main>
  );
}
