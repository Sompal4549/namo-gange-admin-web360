"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  AlarmClock,
  ArrowLeft,
  Building2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  MessageCircle,
  Newspaper,
  NotebookPen,
  PhoneCall,
  Plus,
  Trash2,
  UserRound,
} from "lucide-react";
import { ApiRequestError } from "@/lib/api";
import { enquiriesApi, isMediaEnquiry } from "@/lib/mediaEnquiriesApi";
import {
  DEADLINE_TONE,
  MEDIA_FIELDS,
  STATUSES,
  STATUS_TONE,
  ago,
  deadlineOf,
  enquiryText,
  initials,
  mediaParts,
  mediaRef,
  replyMailto,
  typeOf,
  typeTone,
  when,
  whatsappUrl,
  type MediaField,
} from "@/lib/mediaEnquiry";
import type { Enquiry, EnquiryStatus } from "@/lib/mediaEnquiriesApi";

/**
 * Admin → Media Enquiries → one enquiry: everything the journalist sent, how to answer (email with the reference,
 * call, WhatsApp), its status, the team's own note, and, for published coverage, a step to put it in the Media Feed.
 */

const errorText = (err: unknown, fallback: string) => (err instanceof ApiRequestError && err.message ? err.message : fallback);

export default function MediaEnquiryPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [loaded, setLoaded] = useState<{ id: string; enquiry?: Enquiry; error?: string } | null>(null);
  const [all, setAll] = useState<Enquiry[]>([]);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<"" | "status" | "note" | "delete">("");
  const [note, setNote] = useState("");
  const [copied, setCopied] = useState("");

  const e = loaded?.id === id ? loaded.enquiry : undefined;
  const error = loaded?.id === id ? loaded.error || "" : "";

  useEffect(() => {
    let cancelled = false;
    enquiriesApi
      .getById(id)
      .then((enquiry) => {
        if (cancelled) return;
        if (!enquiry || !isMediaEnquiry(enquiry)) return setLoaded({ id, error: "This is not a media enquiry, or it was deleted." });
        setLoaded({ id, enquiry });
        setNote(enquiry.adminNote ?? "");
      })
      .catch((err) => !cancelled && setLoaded({ id, error: errorText(err, "Could not load this enquiry.") }));
    return () => {
      cancelled = true;
    };
  }, [id]);

  // for Newer / Older
  useEffect(() => {
    enquiriesApi
      .list()
      .then((data) => setAll((data ?? []).filter(isMediaEnquiry).sort((a, b) => b.createdAt.localeCompare(a.createdAt))))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 4000);
    return () => window.clearTimeout(t);
  }, [notice]);

  const at = all.findIndex((x) => x._id === id);
  const newer = at > 0 ? all[at - 1] : undefined;
  const older = at >= 0 && at < all.length - 1 ? all[at + 1] : undefined;

  const parts = useMemo(() => (e ? mediaParts(e.message) : null), [e]);

  if (error) {
    return (
      <div className="p-4 text-[#111] sm:p-6">
        <BackLink />
        <div className="mt-3 rounded-[10px] border border-[#f2c9c9] bg-white px-4 py-10 text-center text-[13px] text-[#b42318]">{error}</div>
      </div>
    );
  }
  if (!e || !parts) {
    return (
      <div className="grid place-items-center p-16 text-[#555]">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  const type = typeOf(e);
  const deadline = deadlineOf(e);
  const published = parts.fields["Published link"];
  const publishedOk = !!published && /^https?:\/\//i.test(published);

  const update = (next: Partial<Enquiry>) => setLoaded({ id, enquiry: { ...e, ...next } });

  async function changeStatus(next: EnquiryStatus) {
    if (!e || next === e.status) return;
    setBusy("status");
    try {
      const saved = await enquiriesApi.updateStatus(e._id, next);
      update({ status: next, statusBy: saved?.statusBy, statusAt: saved?.statusAt ?? new Date().toISOString() });
      setNotice({ ok: true, text: `Marked ${STATUSES.find((s) => s.value === next)?.label}.` });
    } catch (err) {
      setNotice({ ok: false, text: errorText(err, "Could not change the status.") });
    } finally {
      setBusy("");
    }
  }

  async function saveNote() {
    if (!e) return;
    setBusy("note");
    try {
      const saved = await enquiriesApi.saveNote(e._id, note);
      update({ adminNote: saved?.adminNote, notedBy: saved?.notedBy, notedAt: saved?.notedAt });
      setNotice({ ok: true, text: note.trim() ? "Note saved." : "Note removed." });
    } catch (err) {
      setNotice({ ok: false, text: errorText(err, "Could not save the note.") });
    } finally {
      setBusy("");
    }
  }

  async function remove() {
    if (!e || !window.confirm(`Delete the media enquiry from ${e.name}${e.organization ? ` (${e.organization})` : ""}? This cannot be undone.`)) return;
    setBusy("delete");
    try {
      await enquiriesApi.remove(e._id);
      router.push("/media-enquiries");
    } catch (err) {
      setNotice({ ok: false, text: errorText(err, "Could not delete it.") });
      setBusy("");
    }
  }

  async function copy(what: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(what);
      window.setTimeout(() => setCopied(""), 1800);
    } catch {
      setNotice({ ok: false, text: "Could not copy: select the text and copy it." });
    }
  }

  const shownFields = MEDIA_FIELDS.filter((f) => f !== "Enquiry type" && f !== "Response deadline" && f !== "Published link" && parts.fields[f]);
  const ICONS: Partial<Record<MediaField, ReactNode>> = {
    "Brand / initiative": <Building2 className="size-3.5" />,
    "Planned publication / air date": <CalendarDays className="size-3.5" />,
  };
  const noteChanged = note.trim() !== (e.adminNote ?? "").trim();

  return (
    <div className="space-y-3 p-4 text-[#111] sm:p-6">
      {/* top bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <BackLink />
        <div className="flex items-center gap-1.5">
          <button type="button" disabled={!newer} onClick={() => newer && router.push(`/media-enquiries/${newer._id}`)} className={BTN_OUTLINE}>
            <ChevronLeft className="size-[14px]" /> Newer
          </button>
          <button type="button" disabled={!older} onClick={() => older && router.push(`/media-enquiries/${older._id}`)} className={BTN_OUTLINE}>
            Older <ChevronRight className="size-[14px]" />
          </button>
        </div>
      </div>

      {/* who and what */}
      <section className="rounded-[12px] border border-[#e3e7ee] bg-white p-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#e9f7ef] text-[16px] font-bold text-[#075b33]">{initials(e.name)}</span>
            <div className="min-w-0">
              <h1 className="text-[20px] leading-tight font-bold">{e.name}</h1>
              <p className="text-[13px]">{[e.designation, e.organization].filter(Boolean).join(" · ") || "—"}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <span className={`rounded-full border px-2 py-[1px] text-[11.5px] font-semibold ${typeTone(type)}`}>{type}</span>
                <button
                  type="button"
                  onClick={() => void copy("ref", mediaRef(e._id))}
                  title="Copy the reference the journalist was given"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#d9dee7] bg-[#f6f8fb] px-2 py-[1px] font-mono text-[11.5px] hover:border-[#075b33]"
                >
                  {mediaRef(e._id)} {copied === "ref" ? <Check className="size-3 text-[#075b33]" /> : <Copy className="size-3" />}
                </button>
                <span className="text-[12px]" title={when(e.createdAt)}>
                  Received {when(e.createdAt)} ({ago(e.createdAt)})
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button type="button" onClick={() => void copy("all", enquiryText(e))} className={BTN_OUTLINE}>
              {copied === "all" ? <Check className="size-[14px] text-[#075b33]" /> : <Copy className="size-[14px]" />} Copy details
            </button>
            <button type="button" onClick={() => void remove()} disabled={busy === "delete"} className={`${BTN_OUTLINE} !border-[#f2c9c9] !text-[#b42318] hover:!bg-[#fff5f5]`}>
              {busy === "delete" ? <Loader2 className="size-[14px] animate-spin" /> : <Trash2 className="size-[14px]" />} Delete
            </button>
          </div>
        </div>

        {/* status steps */}
        <div className="mt-3 grid grid-cols-3 gap-1.5 rounded-[10px] bg-[#f6f8fb] p-1.5">
          {STATUSES.map((s, i) => {
            const active = e.status === s.value;
            const passed = STATUSES.findIndex((x) => x.value === e.status) >= i;
            return (
              <button
                key={s.value}
                type="button"
                disabled={busy === "status"}
                onClick={() => void changeStatus(s.value)}
                aria-pressed={active}
                className={`flex cursor-pointer items-center gap-2 rounded-[8px] border px-2.5 py-1.5 text-left transition disabled:cursor-wait ${
                  active ? STATUS_TONE[s.value] : passed ? "border-transparent bg-white text-[#111]" : "border-transparent text-[#555] hover:bg-white"
                }`}
              >
                <span className={`grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold ${passed ? "bg-[#075b33] text-white" : "bg-[#d9dee7] text-[#555]"}`}>
                  {passed && !active ? <Check className="size-3" /> : i + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-[12.5px] font-semibold">{s.label}</span>
                  <span className="block truncate text-[11px]">{s.hint}</span>
                </span>
              </button>
            );
          })}
        </div>
        {e.statusAt && (
          <p className="mt-1 text-[11.5px] text-[#555]">
            Status changed {e.statusBy ? `by ${e.statusBy} ` : ""}on {when(e.statusAt)}.
          </p>
        )}
      </section>

      {notice && (
        <p role="status" className={`rounded-[8px] border px-3 py-2 text-[12.5px] ${notice.ok ? "border-[#bfe3cd] bg-[#f3faf5]" : "border-[#f2c9c9] bg-[#fff5f5] text-[#b42318]"}`}>
          {notice.text}
        </p>
      )}

      <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* the request */}
        <div className="space-y-3">
          <Card title="The request" icon={<Newspaper className="size-4" />}>
            {parts.fields["Topic / working headline"] && <p className="text-[16px] leading-snug font-bold">{parts.fields["Topic / working headline"]}</p>}
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              <Field label="Response deadline" icon={<AlarmClock className="size-3.5" />}>
                {deadline ? (
                  <span className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-[1px] text-[12px] font-semibold ${DEADLINE_TONE[deadline.tone]}`}>
                    {deadline.date} · {deadline.label}
                  </span>
                ) : (
                  "Not given"
                )}
              </Field>
              {shownFields
                .filter((f) => f !== "Topic / working headline")
                .map((f) => (
                  <Field key={f} label={f} icon={ICONS[f]}>
                    {parts.fields[f]}
                  </Field>
                ))}
            </div>
            {parts.body && (
              <div className="mt-3">
                <p className="text-[11.5px] font-semibold text-[#555] uppercase">In their words</p>
                <p className="mt-1 rounded-[8px] bg-[#f6f8fb] p-3 text-[13px] leading-[1.55] whitespace-pre-wrap">{parts.body}</p>
              </div>
            )}
          </Card>

          {published && (
            <Card title="Their published coverage" icon={<ExternalLink className="size-4" />}>
              <p className="text-[12.5px] break-all">
                {publishedOk ? (
                  <a href={published} target="_blank" rel="noreferrer" className="font-semibold underline">
                    {published}
                  </a>
                ) : (
                  published
                )}
              </p>
              {publishedOk && (
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <Link href={`/media-feed?add=${encodeURIComponent(published)}`} className={BTN_PRIMARY}>
                    <Plus className="size-[14px]" /> Add to Media Feed
                  </Link>
                  <span className="text-[11.5px] text-[#555]">Opens Media Feed → Add with full details with this link (AI fills the card; archive and our own copy are saved).</span>
                </div>
              )}
            </Card>
          )}
        </div>

        {/* contact, note, history */}
        <div className="space-y-3">
          <Card title="Reply" icon={<UserRound className="size-4" />}>
            <div className="space-y-1.5 text-[13px]">
              {e.email && (
                <ContactLine icon={<Mail className="size-4" />} value={e.email} copied={copied === "email"} onCopy={() => void copy("email", e.email!)} />
              )}
              <ContactLine icon={<PhoneCall className="size-4" />} value={e.phone} copied={copied === "phone"} onCopy={() => void copy("phone", e.phone)} />
            </div>
            <div className="mt-2.5 grid gap-1.5">
              {e.email && (
                <a href={replyMailto(e)} className={BTN_PRIMARY}>
                  <Mail className="size-[14px]" /> Reply by email
                </a>
              )}
              <div className="grid grid-cols-2 gap-1.5">
                <a href={`tel:${e.phone}`} className={BTN_OUTLINE}>
                  <PhoneCall className="size-[14px]" /> Call
                </a>
                <a
                  href={whatsappUrl(e.phone, `Hello ${e.name.split(/\s+/)[0]}, this is the Media Team at Namo Gange Trust about your ${type.toLowerCase()} (${mediaRef(e._id)}).`)}
                  target="_blank"
                  rel="noreferrer"
                  className={BTN_OUTLINE}
                >
                  <MessageCircle className="size-[14px]" /> WhatsApp
                </a>
              </div>
            </div>
            {e.status === "new" && <p className="mt-2 text-[11.5px] text-[#555]">After replying, mark it Contacted above.</p>}
          </Card>

          <Card title="Team note" icon={<NotebookPen className="size-4" />}>
            <textarea
              value={note}
              onChange={(ev) => setNote(ev.target.value)}
              maxLength={4000}
              rows={4}
              placeholder="Who spoke to them, what was agreed, files sent… Only the admin sees this."
              className="w-full rounded-[8px] border border-[#cfd6e2] bg-white px-3 py-2 text-[13px] text-[#111] outline-none focus:border-[#075b33]"
            />
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="text-[11px] text-[#555]">{e.notedAt ? `Saved${e.notedBy ? ` by ${e.notedBy}` : ""}, ${when(e.notedAt)}` : "No note yet"}</span>
              <button type="button" disabled={busy === "note" || !noteChanged} onClick={() => void saveNote()} className={BTN_PRIMARY}>
                {busy === "note" ? <Loader2 className="size-[14px] animate-spin" /> : <Check className="size-[14px]" />} Save note
              </button>
            </div>
          </Card>

          <Card title="History" icon={<CalendarDays className="size-4" />}>
            <ol className="space-y-2 text-[12.5px]">
              <Step label="Received from the website" at={e.createdAt} />
              {e.statusAt && <Step label={`Marked ${STATUSES.find((s) => s.value === e.status)?.label}${e.statusBy ? ` by ${e.statusBy}` : ""}`} at={e.statusAt} />}
              {e.notedAt && <Step label={`Note saved${e.notedBy ? ` by ${e.notedBy}` : ""}`} at={e.notedAt} />}
            </ol>
          </Card>
        </div>
      </div>
    </div>
  );
}

const BTN = "inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-[8px] px-3 text-[12.5px] font-semibold disabled:cursor-not-allowed disabled:opacity-50";
const BTN_PRIMARY = `${BTN} bg-[#075b33] text-white hover:bg-[#064a2a]`;
const BTN_OUTLINE = `${BTN} border border-[#cfd6e2] bg-white text-[#111] hover:border-[#075b33] hover:text-[#075b33]`;

function BackLink() {
  return (
    <Link href="/media-enquiries" className="inline-flex items-center gap-1.5 text-[13px] font-semibold hover:underline">
      <ArrowLeft className="size-4" /> All media enquiries
    </Link>
  );
}

function Card({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-[12px] border border-[#e3e7ee] bg-white p-4">
      <h2 className="mb-2 flex items-center gap-1.5 text-[13px] font-bold">
        <span className="text-[#075b33]">{icon}</span> {title}
      </h2>
      {children}
    </section>
  );
}

function Field({ label, icon, children }: { label: string; icon?: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-[8px] border border-[#eef1f5] px-2.5 py-1.5">
      <p className="flex items-center gap-1 text-[11px] font-semibold text-[#555]">
        {icon} {label}
      </p>
      <div className="mt-0.5 text-[13px] break-words">{children}</div>
    </div>
  );
}

function ContactLine({ icon, value, copied, onCopy }: { icon: ReactNode; value: string; copied: boolean; onCopy: () => void }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[#075b33]">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{value}</span>
      <button type="button" onClick={onCopy} aria-label={`Copy ${value}`} className="cursor-pointer rounded-[6px] p-1 hover:bg-[#f6f8fb]">
        {copied ? <Check className="size-3.5 text-[#075b33]" /> : <Copy className="size-3.5" />}
      </button>
    </div>
  );
}

function Step({ label, at }: { label: string; at: string }) {
  return (
    <li className="flex gap-2">
      <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#075b33]" />
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="block text-[11.5px] text-[#555]">{when(at)}</span>
      </span>
    </li>
  );
}
