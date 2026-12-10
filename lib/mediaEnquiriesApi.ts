import { api } from "./api";
import type { ContactEnquiry, ContactEnquiryStatus } from "./contactEnquiryApi";

/**
 * Admin → Media Enquiries. The website's Media Centre → Press & Media Enquiries form is saved as a contact enquiry
 * (source "media-enquiries", subject "Press / media enquiry: <type> (<media house>)"); this reads it back as a media
 * enquiry for the Media Enquiries pages.
 */

/** The statuses as the Media Enquiries pages name them */
export type EnquiryStatus = "new" | "contacted" | "closed";

export interface Enquiry {
  _id: string;
  registrationNumber?: string;
  name: string;
  phone: string;
  email?: string;
  /** the form's details and the request, without the Media house / Role lines */
  message: string;
  category: "media";
  /** media house */
  organization?: string;
  /** role */
  designation?: string;
  /** the enquiry type ("Interview Request"…) */
  interest?: string;
  status: EnquiryStatus;
  adminNote?: string;
  notedBy?: string;
  notedAt?: string;
  statusBy?: string;
  statusAt?: string;
  createdAt: string;
  updatedAt?: string;
}

type Saved = ContactEnquiry & {
  adminNote?: string;
  notedBy?: string;
  notedAt?: string;
  statusBy?: string;
  statusAt?: string;
};

const TO_UI: Record<ContactEnquiryStatus, EnquiryStatus> = { pending: "new", contacted: "contacted", resolved: "closed" };
const TO_SAVED: Record<EnquiryStatus, ContactEnquiryStatus> = { new: "pending", contacted: "contacted", closed: "resolved" };

const PREFIX = /^press\s*\/\s*media enquiry:\s*/i;

/** Saved from the Press & Media Enquiries form (older ones: by the subject) */
export const isMediaEnquiry = (e: { source?: string; subject?: string; category?: string }) =>
  e.category === "media" || e.source === "media-enquiries" || PREFIX.test(e.subject ?? "");

/** The enquiry type the journalist chose */
export const mediaEnquiryType = (e: Pick<Enquiry, "interest">) => (e.interest ?? "").trim();

function toEnquiry(s: Saved): Enquiry {
  let organization = "";
  let designation = "";
  const lines: string[] = [];
  for (const line of (s.message ?? "").split("\n")) {
    const lower = line.toLowerCase();
    if (!organization && lower.startsWith("media house:")) organization = line.slice(12).trim();
    else if (!designation && lower.startsWith("role:")) designation = line.slice(5).trim();
    else lines.push(line);
  }
  // "Press / media enquiry: Interview Request (Times of India)"
  const subject = (s.subject ?? "").replace(PREFIX, "").trim();
  const inParens = subject.match(/\(([^()]*)\)\s*$/);
  if (!organization && inParens && inParens[1] !== "Media") organization = inParens[1].trim();
  const interest = (inParens ? subject.slice(0, inParens.index) : subject).trim();
  return {
    _id: s._id,
    registrationNumber: s.registrationNumber,
    name: s.name,
    phone: s.phone,
    email: s.email || undefined,
    message: lines.join("\n").trim(),
    category: "media",
    organization: organization || undefined,
    designation: designation || undefined,
    interest: interest || undefined,
    status: TO_UI[s.status] ?? "new",
    adminNote: s.adminNote,
    notedBy: s.notedBy,
    notedAt: s.notedAt,
    statusBy: s.statusBy,
    statusAt: s.statusAt,
    createdAt: s.createdAt,
    updatedAt: s.updatedAt,
  };
}

export const enquiriesApi = {
  list: async () => {
    const data = await api.get<{ enquiries: Saved[] }>("/contact-enquiry?limit=1000&source=media-enquiries");
    return (data?.enquiries ?? []).filter(isMediaEnquiry).map(toEnquiry);
  },
  getById: async (id: string) => {
    const saved = await api.get<Saved>(`/contact-enquiry/${encodeURIComponent(id)}`);
    return saved && isMediaEnquiry(saved) ? toEnquiry(saved) : null;
  },
  updateStatus: async (id: string, status: EnquiryStatus) =>
    toEnquiry(await api.put<Saved>(`/contact-enquiry/${encodeURIComponent(id)}`, { status: TO_SAVED[status] })),
  /** the team's own note (empty removes it) */
  saveNote: async (id: string, note: string) =>
    toEnquiry(await api.put<Saved>(`/contact-enquiry/${encodeURIComponent(id)}/note`, { note })),
  remove: (id: string) => api.delete<{ message: string }>(`/contact-enquiry/${encodeURIComponent(id)}`),
};
