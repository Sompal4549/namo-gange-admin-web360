import type { Enquiry, EnquiryStatus } from "./mediaEnquiriesApi";
import { mediaEnquiryType } from "./mediaEnquiriesApi";

/**
 * Admin → Media Enquiries: what the website's Media Centre → Press & Media Enquiries form sends, read back into its
 * parts. The form writes its details into the message, one "Label: value" per line, then a blank line and the request.
 */

/** The reference the website showed the journalist after sending ("ME-1A2B3C"): the last 6 of the enquiry's id */
export const mediaRef = (id: string) => `ME-${id.slice(-6).toUpperCase()}`;

/** The form's lines, in the order the detail page shows them */
export const MEDIA_FIELDS = [
  "Enquiry type",
  "Brand / initiative",
  "Topic / working headline",
  "Coverage medium",
  "Preferred contact",
  "Response deadline",
  "Planned publication / air date",
  "Published link",
] as const;
export type MediaField = (typeof MEDIA_FIELDS)[number];

export interface MediaParts {
  fields: Partial<Record<MediaField, string>>;
  /** the request in the journalist's own words */
  body: string;
}

export function mediaParts(message: string): MediaParts {
  const fields: MediaParts["fields"] = {};
  const rest: string[] = [];
  for (const line of (message ?? "").split("\n")) {
    const field = MEDIA_FIELDS.find((f) => line.toLowerCase().startsWith(`${f.toLowerCase()}:`));
    if (field && !fields[field]) fields[field] = line.slice(field.length + 1).trim();
    else rest.push(line);
  }
  return { fields, body: rest.join("\n").trim() };
}

/** The enquiry's type: the form's choice ("Interview Request"…) */
export const typeOf = (e: Enquiry) => mediaEnquiryType(e) || mediaParts(e.message).fields["Enquiry type"] || "Media enquiry";

/** Colours per type (any other type: grey) */
const TYPE_TONES: Record<string, string> = {
  "interview request": "bg-[#e8f1ff] text-[#0b3c7a] border-[#c7dbf7]",
  "press statement / comment": "bg-[#fff4e5] text-[#8a4b00] border-[#f5d5a8]",
  "logos & photos": "bg-[#f1e8fd] text-[#5b2a9e] border-[#dccbf5]",
  "fact sheet / service information": "bg-[#e9f7ef] text-[#075b33] border-[#bfe3cd]",
  "published coverage": "bg-[#fde9ed] text-[#9b1c3a] border-[#f2cbd4]",
  "documentary / feature": "bg-[#e6f6f8] text-[#0b5f6b] border-[#bfe3e8]",
};
export const typeTone = (type: string) => TYPE_TONES[type.toLowerCase()] ?? "bg-[#eef1f5] text-[#333] border-[#d9dee7]";

export const STATUSES: { value: EnquiryStatus; label: string; hint: string }[] = [
  { value: "new", label: "New", hint: "Not answered yet" },
  { value: "contacted", label: "Contacted", hint: "We replied or called" },
  { value: "closed", label: "Closed", hint: "Done" },
];

export const STATUS_TONE: Record<EnquiryStatus, string> = {
  new: "bg-[#fff4e5] text-[#8a4b00] border-[#f5d5a8]",
  contacted: "bg-[#e8f1ff] text-[#0b3c7a] border-[#c7dbf7]",
  closed: "bg-[#e9f7ef] text-[#075b33] border-[#bfe3cd]",
};

/** "2026-12-09" → today's date in India, to compare with */
const todayIst = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());

export interface DeadlineInfo {
  /** "9 Dec 2026" */
  date: string;
  /** "Overdue by 2 days", "Due today", "In 3 days" */
  label: string;
  tone: "overdue" | "today" | "soon" | "later" | "done";
  /** days from today (negative: past) */
  days: number;
}

/** The response deadline, and how near it is (a closed enquiry is never urgent) */
export function deadlineOf(e: Enquiry): DeadlineInfo | null {
  const raw = mediaParts(e.message).fields["Response deadline"];
  if (!raw || !/^\d{4}-\d{2}-\d{2}/.test(raw)) return null;
  const day = raw.slice(0, 10);
  const days = Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${todayIst()}T00:00:00Z`)) / 86_400_000);
  const date = new Date(`${day}T12:00:00+05:30`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  if (e.status === "closed") return { date, label: "Closed", tone: "done", days };
  if (days < 0) return { date, label: `Overdue by ${-days} day${days === -1 ? "" : "s"}`, tone: "overdue", days };
  if (days === 0) return { date, label: "Due today", tone: "today", days };
  if (days <= 2) return { date, label: days === 1 ? "Due tomorrow" : `In ${days} days`, tone: "soon", days };
  return { date, label: `In ${days} days`, tone: "later", days };
}

export const DEADLINE_TONE: Record<DeadlineInfo["tone"], string> = {
  overdue: "bg-[#fdecec] text-[#b42318] border-[#f2c9c9]",
  today: "bg-[#fdecec] text-[#b42318] border-[#f2c9c9]",
  soon: "bg-[#fff4e5] text-[#8a4b00] border-[#f5d5a8]",
  later: "bg-[#eef1f5] text-[#333] border-[#d9dee7]",
  done: "bg-[#eef1f5] text-[#555] border-[#d9dee7]",
};

/** Needs an answer soon: not closed, and the deadline is past, today or within 2 days */
export const isUrgent = (e: Enquiry) => {
  const d = deadlineOf(e);
  return !!d && (d.tone === "overdue" || d.tone === "today" || d.tone === "soon");
};

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("") || "?";

export const when = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" })
    : "";

/** "5 min ago", "3 h ago", "2 days ago", else the date */
export function ago(iso: string) {
  const min = Math.round((Date.now() - Date.parse(iso)) / 60_000);
  if (min < 1) return "just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.round(min / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  if (d < 7) return `${d} day${d === 1 ? "" : "s"} ago`;
  return new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
}

/** WhatsApp chat link (an Indian 10-digit number gets +91) */
export function whatsappUrl(phone: string, text = "") {
  const digits = phone.replace(/\D/g, "");
  const full = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${full}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}

/** A reply email, ready to write: subject with the reference, greeting and the topic */
export function replyMailto(e: Enquiry) {
  const { fields } = mediaParts(e.message);
  const topic = fields["Topic / working headline"];
  const subject = `Re: ${typeOf(e)}${topic ? ` – ${topic}` : ""} (${mediaRef(e._id)}) – Namo Gange Trust`;
  const body = `Dear ${e.name.split(/\s+/)[0]},\n\nThank you for reaching out to Namo Gange Trust${e.organization ? ` from ${e.organization}` : ""}.\n\n\n\nWarm regards,\nMedia Team, Namo Gange Trust`;
  return `mailto:${e.email ?? ""}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Everything about one enquiry as plain text (Copy details) */
export function enquiryText(e: Enquiry) {
  const { fields, body } = mediaParts(e.message);
  return [
    `${mediaRef(e._id)} · ${typeOf(e)} · received ${when(e.createdAt)}`,
    `${e.name}${e.designation ? `, ${e.designation}` : ""}${e.organization ? ` (${e.organization})` : ""}`,
    [e.email, e.phone].filter(Boolean).join(" · "),
    "",
    ...MEDIA_FIELDS.filter((f) => f !== "Enquiry type" && fields[f]).map((f) => `${f}: ${fields[f]}`),
    body ? `\n${body}` : "",
  ]
    .join("\n")
    .trim();
}
