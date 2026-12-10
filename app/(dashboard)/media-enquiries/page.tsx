"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AlarmClock,
  ArrowDownUp,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ChevronRight as Open,
  Download,
  Inbox,
  Loader2,
  Mail,
  MessageCircle,
  Newspaper,
  PhoneCall,
  RefreshCw,
  Search,
  Send,
} from "lucide-react";
import { ApiRequestError } from "@/lib/api";
import { exportToExcel } from "@/lib/exportExcel";
import { enquiriesApi, isMediaEnquiry } from "@/lib/mediaEnquiriesApi";
import {
  DEADLINE_TONE,
  MEDIA_FIELDS,
  STATUSES,
  STATUS_TONE,
  ago,
  deadlineOf,
  initials,
  isUrgent,
  mediaParts,
  mediaRef,
  replyMailto,
  typeOf,
  typeTone,
  when,
  whatsappUrl,
} from "@/lib/mediaEnquiry";
import type { Enquiry, EnquiryStatus } from "@/lib/mediaEnquiriesApi";

/**
 * Admin → Media Enquiries: what journalists and media houses sent from the website's Media Centre → Press & Media
 * Enquiries form (kept apart from General Enquiries). Open one for all its details, the team's note and the replies.
 */

type Filter = "" | EnquiryStatus | "urgent";
type Sort = "newest" | "oldest" | "deadline";
const PAGE = 15;

const errorText = (err: unknown, fallback: string) => (err instanceof ApiRequestError && err.message ? err.message : fallback);

export default function MediaEnquiriesPage() {
  const router = useRouter();
  const [items, setItems] = useState<Enquiry[] | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("");
  const [type, setType] = useState("");
  const [sort, setSort] = useState<Sort>("newest");
  const [page, setPage] = useState(1);
  const [busy, setBusy] = useState<string | null>(null);

  // the list (on opening, and Refresh: that one shows the spinner first)
  const load = useCallback(
    () =>
      enquiriesApi
        .list()
        .then((data) => {
          setItems((data ?? []).filter(isMediaEnquiry));
          setError("");
        })
        .catch((err) => setError(errorText(err, "Could not load the media enquiries.")))
        .finally(() => setLoading(false)),
    [],
  );

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(""), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const counts = useMemo(() => {
    const c = { all: 0, new: 0, contacted: 0, closed: 0, urgent: 0 };
    for (const e of items ?? []) {
      c.all++;
      c[e.status]++;
      if (isUrgent(e)) c.urgent++;
    }
    return c;
  }, [items]);

  const types = useMemo(() => [...new Set((items ?? []).map(typeOf))].sort(), [items]);

  const shown = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = (items ?? []).filter(
      (e) =>
        (!filter || (filter === "urgent" ? isUrgent(e) : e.status === filter)) &&
        (!type || typeOf(e) === type) &&
        (!q ||
          `${mediaRef(e._id)} ${e.name} ${e.organization ?? ""} ${e.designation ?? ""} ${e.email ?? ""} ${e.phone} ${e.interest ?? ""} ${e.message}`
            .toLowerCase()
            .includes(q)),
    );
    const dl = (e: Enquiry) => deadlineOf(e)?.days ?? Number.MAX_SAFE_INTEGER;
    return list.sort((a, b) =>
      sort === "oldest"
        ? a.createdAt.localeCompare(b.createdAt)
        : sort === "deadline"
          ? dl(a) - dl(b) || b.createdAt.localeCompare(a.createdAt)
          : b.createdAt.localeCompare(a.createdAt),
    );
  }, [items, search, filter, type, sort]);

  const pages = Math.max(1, Math.ceil(shown.length / PAGE));
  const current = Math.min(page, pages);
  const pageItems = shown.slice((current - 1) * PAGE, current * PAGE);

  async function changeStatus(e: Enquiry, next: EnquiryStatus) {
    setBusy(e._id);
    try {
      const saved = await enquiriesApi.updateStatus(e._id, next);
      setItems((list) => (list ?? []).map((x) => (x._id === e._id ? { ...x, ...saved, status: saved?.status ?? next } : x)));
      setNotice(`${e.name}: marked ${STATUSES.find((s) => s.value === next)?.label ?? next}.`);
    } catch (err) {
      setNotice(errorText(err, "Could not change the status."));
    } finally {
      setBusy(null);
    }
  }

  function exportAll() {
    exportToExcel({
      filename: `media-enquiries-${new Date().toISOString().slice(0, 10)}`,
      sheetName: "Media Enquiries",
      title: "Namo Gange Trust — Media Enquiries",
      headers: ["Reference", "Received", "Name", "Role", "Media house", "Email", "Phone", "Enquiry type", ...MEDIA_FIELDS.slice(1), "Request", "Status", "Team note"],
      rows: shown.map((e) => {
        const { fields, body } = mediaParts(e.message);
        return [
          mediaRef(e._id),
          when(e.createdAt),
          e.name,
          e.designation,
          e.organization,
          e.email,
          e.phone,
          typeOf(e),
          ...MEDIA_FIELDS.slice(1).map((f) => fields[f] ?? ""),
          body,
          STATUSES.find((s) => s.value === e.status)?.label ?? e.status,
          e.adminNote,
        ];
      }),
    });
  }

  const pick = (f: Filter) => {
    setFilter(f);
    setPage(1);
  };

  return (
    <div className="space-y-3 p-4 text-[#111] sm:p-6">
      {/* heading */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-[#075b33] text-white">
            <Newspaper className="size-5" />
          </span>
          <div>
            <h1 className="text-[20px] leading-tight font-bold">Media Enquiries</h1>
            <p className="mt-0.5 text-[12.5px]">Journalists and media houses, from the website&apos;s Media Centre → Press &amp; Media Enquiries form.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => (setLoading(true), void load())} disabled={loading} className={BTN_OUTLINE}>
            <RefreshCw className={`size-[14px] ${loading ? "animate-spin" : ""}`} /> Refresh
          </button>
          <button type="button" onClick={exportAll} disabled={!shown.length} className={BTN_OUTLINE}>
            <Download className="size-[14px]" /> Export
          </button>
        </div>
      </div>

      {/* numbers: each one filters the list */}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
        <Tile active={filter === ""} onClick={() => pick("")} icon={<Inbox className="size-4" />} tone="bg-[#eef1f5] text-[#111]" label="All enquiries" value={counts.all} />
        <Tile active={filter === "new"} onClick={() => pick("new")} icon={<Mail className="size-4" />} tone="bg-[#fff4e5] text-[#8a4b00]" label="New: not answered" value={counts.new} />
        <Tile active={filter === "contacted"} onClick={() => pick("contacted")} icon={<Send className="size-4" />} tone="bg-[#e8f1ff] text-[#0b3c7a]" label="Contacted" value={counts.contacted} />
        <Tile active={filter === "closed"} onClick={() => pick("closed")} icon={<CheckCircle2 className="size-4" />} tone="bg-[#e9f7ef] text-[#075b33]" label="Closed" value={counts.closed} />
        <Tile
          active={filter === "urgent"}
          onClick={() => pick("urgent")}
          icon={<AlarmClock className="size-4" />}
          tone="bg-[#fdecec] text-[#b42318]"
          label="Deadline within 2 days"
          value={counts.urgent}
        />
      </div>

      {/* search, type, order */}
      <div className="flex flex-col gap-2 rounded-[10px] border border-[#e3e7ee] bg-white p-2 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-[#555]" />
          <input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search name, media house, topic, email, phone or reference (ME-…)"
            className={`${INPUT} pl-8`}
          />
        </label>
        <select
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
          aria-label="Enquiry type"
          className={`${INPUT} sm:w-[220px]`}
        >
          <option value="">All enquiry types</option>
          {types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <label className="relative sm:w-[190px]">
          <ArrowDownUp className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-[#555]" />
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Order" className={`${INPUT} pl-8`}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="deadline">Deadline soonest</option>
          </select>
        </label>
      </div>

      {notice && (
        <p role="status" className="rounded-[8px] border border-[#bfe3cd] bg-[#f3faf5] px-3 py-2 text-[12.5px]">
          {notice}
        </p>
      )}

      {error ? (
        <div className="rounded-[10px] border border-[#f2c9c9] bg-white px-4 py-10 text-center text-[13px] text-[#b42318]">
          {error}
          <button type="button" onClick={() => void load()} className={`${BTN_OUTLINE} mx-auto mt-3`}>
            Try again
          </button>
        </div>
      ) : !items ? (
        <div className="grid place-items-center rounded-[10px] border border-[#e3e7ee] bg-white py-16 text-[#555]">
          <Loader2 className="size-5 animate-spin" />
        </div>
      ) : shown.length === 0 ? (
        <div className="rounded-[10px] border border-[#e3e7ee] bg-white px-4 py-12 text-center">
          <Newspaper className="mx-auto size-7 text-[#9aa5b5]" />
          <p className="mt-2 text-[13.5px] font-semibold">{items.length ? "No media enquiry matches" : "No media enquiries yet"}</p>
          <p className="mt-0.5 text-[12.5px]">
            {items.length ? "Change the search or the filters above." : "They arrive from the website's Media Centre → Press & Media Enquiries form."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-[10px] border border-[#e3e7ee] bg-white">
          <div className="hidden grid-cols-[minmax(0,1.3fr)_minmax(0,1.5fr)_150px_140px_96px] gap-3 border-b border-[#e3e7ee] bg-[#f6f8fb] px-3 py-2 text-[11.5px] font-semibold lg:grid">
            <span>From</span>
            <span>Enquiry</span>
            <span>Deadline</span>
            <span>Status</span>
            <span className="text-right">Reply</span>
          </div>
          <ul>
            {pageItems.map((e) => {
              const { fields } = mediaParts(e.message);
              const t = typeOf(e);
              const deadline = deadlineOf(e);
              const href = `/media-enquiries/${e._id}`;
              return (
                <li
                  key={e._id}
                  onClick={() => router.push(href)}
                  className={`grid cursor-pointer gap-x-3 gap-y-2 border-b border-[#eef1f5] px-3 py-2.5 last:border-0 hover:bg-[#f8faf9] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1.5fr)_150px_140px_96px] lg:items-center ${e.status === "new" ? "border-l-[3px] border-l-[#e0a04a]" : "border-l-[3px] border-l-transparent"}`}
                >
                  {/* from */}
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e9f7ef] text-[12px] font-bold text-[#075b33]">{initials(e.name)}</span>
                    <div className="min-w-0">
                      <Link href={href} onClick={(ev) => ev.stopPropagation()} className="block truncate text-[13.5px] font-semibold hover:underline">
                        {e.name}
                      </Link>
                      <p className="truncate text-[12px]">{[e.designation, e.organization].filter(Boolean).join(" · ") || "—"}</p>
                    </div>
                  </div>

                  {/* enquiry */}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className={`rounded-full border px-2 py-[1px] text-[11px] font-semibold ${typeTone(t)}`}>{t}</span>
                      <span className="font-mono text-[11px] text-[#555]">{mediaRef(e._id)}</span>
                      <span className="text-[11px] text-[#555]" title={when(e.createdAt)}>
                        · {ago(e.createdAt)}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[12.5px]">{fields["Topic / working headline"] || mediaParts(e.message).body.split("\n")[0] || "—"}</p>
                  </div>

                  {/* deadline */}
                  <div>
                    {deadline ? (
                      <span className={`inline-flex flex-col rounded-[8px] border px-2 py-0.5 text-[11px] leading-tight ${DEADLINE_TONE[deadline.tone]}`}>
                        <span className="font-semibold">{deadline.date}</span>
                        <span>{deadline.label}</span>
                      </span>
                    ) : (
                      <span className="text-[12px] text-[#555]">No deadline</span>
                    )}
                  </div>

                  {/* status */}
                  <div onClick={(ev) => ev.stopPropagation()}>
                    <select
                      value={e.status}
                      disabled={busy === e._id}
                      onChange={(ev) => void changeStatus(e, ev.target.value as EnquiryStatus)}
                      aria-label={`Status of ${e.name}'s enquiry`}
                      className={`h-8 w-full cursor-pointer rounded-full border px-2 text-[12px] font-semibold ${STATUS_TONE[e.status]}`}
                    >
                      {STATUSES.map((s) => (
                        <option key={s.value} value={s.value}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* reply */}
                  <div className="flex items-center gap-1 lg:justify-end" onClick={(ev) => ev.stopPropagation()}>
                    {e.email && (
                      <a href={replyMailto(e)} title={`Email ${e.email}`} aria-label={`Email ${e.name}`} className={ICON_BTN}>
                        <Mail className="size-4" />
                      </a>
                    )}
                    <a href={`tel:${e.phone}`} title={`Call ${e.phone}`} aria-label={`Call ${e.name}`} className={ICON_BTN}>
                      <PhoneCall className="size-4" />
                    </a>
                    <a href={whatsappUrl(e.phone)} target="_blank" rel="noreferrer" title="WhatsApp" aria-label={`WhatsApp ${e.name}`} className={ICON_BTN}>
                      <MessageCircle className="size-4" />
                    </a>
                    <Open className="hidden size-4 text-[#9aa5b5] lg:block" aria-hidden />
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="flex items-center justify-between border-t border-[#e3e7ee] bg-[#f6f8fb] px-3 py-2 text-[12px]">
            <span>
              {(current - 1) * PAGE + 1}–{Math.min(current * PAGE, shown.length)} of {shown.length}
            </span>
            {pages > 1 && (
              <div className="flex items-center gap-1">
                <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)} aria-label="Previous page" className={ICON_BTN}>
                  <ChevronLeft className="size-4" />
                </button>
                <span className="px-1">
                  Page {current} of {pages}
                </span>
                <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)} aria-label="Next page" className={ICON_BTN}>
                  <ChevronRight className="size-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const BTN_OUTLINE =
  "inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-[8px] border border-[#cfd6e2] bg-white px-3 text-[12.5px] font-semibold text-[#111] hover:border-[#075b33] hover:text-[#075b33] disabled:cursor-not-allowed disabled:opacity-50";
const INPUT = "h-9 w-full rounded-[8px] border border-[#cfd6e2] bg-white px-3 text-[13px] text-[#111] outline-none focus:border-[#075b33]";
const ICON_BTN =
  "inline-grid size-8 cursor-pointer place-items-center rounded-[8px] border border-[#e3e7ee] bg-white text-[#111] hover:border-[#075b33] hover:text-[#075b33] disabled:cursor-not-allowed disabled:opacity-40";

function Tile({ active, onClick, icon, tone, label, value }: { active: boolean; onClick: () => void; icon: ReactNode; tone: string; label: string; value: number }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`flex cursor-pointer items-center gap-2.5 rounded-[10px] border bg-white p-2.5 text-left transition ${active ? "border-[#075b33] ring-1 ring-[#075b33]" : "border-[#e3e7ee] hover:border-[#9fc5ae]"}`}
    >
      <span className={`grid size-8 shrink-0 place-items-center rounded-[8px] ${tone}`}>{icon}</span>
      <span className="min-w-0">
        <span className="block text-[20px] leading-none font-bold">{value}</span>
        <span className="mt-0.5 block truncate text-[11.5px]">{label}</span>
      </span>
    </button>
  );
}
