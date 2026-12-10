"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Copy,
  Download,
  Eye,
  Inbox,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  Search,
  Sparkles,
  Trash2,
  User,
  type LucideIcon,
} from "lucide-react";
import Swal from "sweetalert2";
import typography from "../pages/PagesTypography.module.css";
import Modal from "@/components/ui/Modal";
import { ApiRequestError } from "@/lib/api";
import { preBookingEnquiryApi, type PreBookingEnquiry, type PreBookingStatus } from "@/lib/preBookingEnquiryApi";
import { FormCallButton } from "@/components/calling/callingUi";
import { preBookingFormCall } from "@/lib/formCalls";
import DateRangeFilter, { isInRange, rangeFileTag, rangeLabel, type DateRange } from "@/components/chatbot/DateRangeFilter";
import { downloadCsv, toCsvDate } from "@/components/chatbot/chatbotUtils";

/* =========================================================
   TOAST HELPER
========================================================= */

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2200,
  timerProgressBar: true,
  background: "#1e2433",
  color: "#e2e8f0",
});

const showSuccess = (title: string) => Toast.fire({ icon: "success", iconColor: "#34d399", title });
const showError = (title: string) => Toast.fire({ icon: "error", iconColor: "#f87171", title });

/* =========================================================
   FORMATTING HELPERS
========================================================= */

function formatDateTime(value: string): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

const isWithinLastDays = (value: string, days: number) => {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return false;
  const cutoff = Date.now() - days * 24 * 60 * 60 * 1000;
  return d.getTime() >= cutoff;
};

// wa.me needs the country code: a 10-digit number is taken as Indian (+91); numbers saved with a "+code " prefix are used as they are
const whatsappHref = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
};

const PLAN_LABELS: Record<string, string> = {
  "antim-sanskar": "Antim Sanskar & Funeral Services",
  "shradh-puja": "Shradh, Tarpan & Annual Rituals",
  "advance-cremation": "Advance Cremation & Venue Coordination",
  "vip-assistance": "VIP & Full Family Assistance",
};

const PLANNING_FOR_LABELS: Record<string, string> = {
  myself: "Myself",
  family: "A Family Member",
  rituals: "Rituals & Pujas",
  Myself: "Myself",
  "A Family Member": "A Family Member",
  "Rituals & Pujas": "Rituals & Pujas",
};

const planningLabel = (value: string) => PLANNING_FOR_LABELS[value] || value || "—";

/* =========================================================
   STATUS BADGE
========================================================= */

const STATUS_STYLES: Record<PreBookingStatus, string> = {
  pending: "bg-[#fff8e1] text-[#b78103] border border-[#ffe082]",
  contacted: "bg-[#e0f2fe] text-[#0369a1] border border-[#bae6fd]",
  resolved: "bg-[#e8f5e9] text-[#23714a] border border-[#a5d6a7]",
};

const STATUS_LABEL: Record<PreBookingStatus, string> = {
  pending: "Pending",
  contacted: "Contacted",
  resolved: "Resolved",
};

const SELECT_ARROW = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

/* =========================================================
   STAT CARDS (same style as the Contact Us messages page)
========================================================= */

const toneClass = {
  slate: "bg-slate-50 text-slate-700 ring-slate-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  blue: "bg-sky-50 text-sky-700 ring-sky-200",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  teal: "bg-teal-50 text-teal-700 ring-teal-200",
} as const;

interface StatCardItem {
  title: string;
  value: number;
  icon: LucideIcon;
  tone: keyof typeof toneClass;
  gradient: string;
  borderColor: string;
  numColor: string;
  footer: string;
  onClick: () => void;
}

const PAGE_SIZE = 10;

const TABS: { key: "all" | PreBookingStatus; label: string }[] = [
  { key: "all", label: "All Messages" },
  { key: "pending", label: "Pending" },
  { key: "contacted", label: "Contacted" },
  { key: "resolved", label: "Resolved" },
];

const TH = "px-[8px] py-[6px] text-[8.5px] font-bold text-white uppercase tracking-wider";

/* =========================================================
   PRE-BOOKING MESSAGES PAGE
========================================================= */

export default function PreBookingMessagesPage() {
  const [enquiries, setEnquiries] = useState<PreBookingEnquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tab, setTab] = useState<"all" | PreBookingStatus>("all");
  const [search, setSearch] = useState("");
  // When it was received (Today, Last 7 Days, Custom…): the tabs, the list and the CSV follow it
  const [range, setRange] = useState<DateRange>({ key: "all" });
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<PreBookingEnquiry | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const copiedTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchItems = () =>
    preBookingEnquiryApi
      .list()
      .then((data) => setEnquiries(data.enquiries || []))
      .catch((err) => setLoadError(err instanceof ApiRequestError ? err.message : "Failed to load pre-booking messages."))
      .finally(() => setLoading(false));

  useEffect(() => {
    // First load: the state already starts as loading
    fetchItems();
  }, []);

  const changeTab = (next: typeof tab) => {
    setTab(next);
    setPage(1);
  };
  const changeRange = (next: DateRange) => {
    setRange(next);
    setPage(1);
  };

  const handleStatusChange = async (id: string, nextStatus: PreBookingStatus) => {
    const previous = enquiries;
    setEnquiries((prev) => prev.map((e) => (e._id === id ? { ...e, status: nextStatus } : e)));
    setViewing((v) => (v && v._id === id ? { ...v, status: nextStatus } : v));
    setUpdatingId(id);
    try {
      await preBookingEnquiryApi.updateStatus(id, nextStatus);
      showSuccess(`Marked as "${STATUS_LABEL[nextStatus]}"`);
    } catch (err) {
      setEnquiries(previous);
      showError(err instanceof ApiRequestError ? err.message : "Failed to update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (enquiry: PreBookingEnquiry) => {
    const result = await Swal.fire({
      title: `Delete registration of "${enquiry.fullName}"?`,
      text: "This cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#dc2626",
      background: "#1e2433",
      color: "#e2e8f0",
    });
    if (!result.isConfirmed) return;

    const previous = enquiries;
    setEnquiries((prev) => prev.filter((e) => e._id !== enquiry._id));
    setViewing((v) => (v && v._id === enquiry._id ? null : v));
    try {
      await preBookingEnquiryApi.remove(enquiry._id);
      showSuccess("Registration deleted");
    } catch (err) {
      setEnquiries(previous);
      showError(err instanceof ApiRequestError ? err.message : "Failed to delete registration.");
    }
  };

  const copyToClipboard = (label: string, value: string) => {
    navigator.clipboard?.writeText(value).then(() => {
      setCopiedField(label);
      showSuccess(`${label} copied!`);
      if (copiedTimer.current) clearTimeout(copiedTimer.current);
      copiedTimer.current = setTimeout(() => setCopiedField(null), 1500);
    });
  };

  const counts = useMemo(
    () => ({
      all: enquiries.length,
      pending: enquiries.filter((e) => e.status === "pending").length,
      contacted: enquiries.filter((e) => e.status === "contacted").length,
      resolved: enquiries.filter((e) => e.status === "resolved").length,
      today: enquiries.filter((e) => isSameDay(new Date(e.createdAt), new Date())).length,
      week: enquiries.filter((e) => isWithinLastDays(e.createdAt, 7)).length,
    }),
    [enquiries]
  );

  const inRange = useMemo(() => enquiries.filter((e) => isInRange(e.createdAt, range)), [enquiries, range]);
  const tabCounts = useMemo(
    () => ({
      all: inRange.length,
      pending: inRange.filter((e) => e.status === "pending").length,
      contacted: inRange.filter((e) => e.status === "contacted").length,
      resolved: inRange.filter((e) => e.status === "resolved").length,
    }),
    [inRange]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inRange.filter((e) => {
      if (tab !== "all" && e.status !== tab) return false;
      if (!q) return true;
      return (
        (e.fullName || "").toLowerCase().includes(q) ||
        (e.email || "").toLowerCase().includes(q) ||
        (e.phone || "").toLowerCase().includes(q) ||
        (e.city || "").toLowerCase().includes(q) ||
        (e.state || "").toLowerCase().includes(q) ||
        (e.serviceCity || "").toLowerCase().includes(q) ||
        planningLabel(e.planningFor).toLowerCase().includes(q)
      );
    });
  }, [inRange, tab, search]);

  // What the list shows now (its dates, tab and search), every page of it
  const exportCsv = () => {
    downloadCsv(`pre-booking-messages-${tab === "all" ? "" : `${tab}-`}${rangeFileTag(range)}.csv`, [
      [
        "S.No",
        "Received",
        "Registration No.",
        "Planning For",
        "Full Name",
        "Phone Number",
        "Email Address",
        "Country",
        "State",
        "City",
        "Pin Code",
        "What They Want to Plan",
        "Service City",
        "Preferred Time",
        "Special Requests",
        "Status",
        "Notes",
      ],
      ...filtered.map((e, i) => [
        i + 1,
        toCsvDate(e.createdAt),
        e.registrationNumber || "",
        planningLabel(e.planningFor),
        e.fullName || "",
        e.phone || "",
        e.email || "",
        e.country || "",
        e.state || "",
        e.city || "",
        e.pinCode || "",
        (e.plans ?? []).map((p) => PLAN_LABELS[p] || p).join(", "),
        e.serviceCity || "",
        e.timeToConnect || "",
        e.specialRequests || "",
        STATUS_LABEL[e.status],
        e.notes || "",
      ]),
    ], { title: "Namo Gange Trust — Pre-Booking Messages", period: rangeLabel(range) });
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, filtered.length);
  const paginatedRows = filtered.slice(startIndex, endIndex);

  const statCards: StatCardItem[] = useMemo(
    () => [
      {
        title: "TOTAL MESSAGES",
        value: counts.all,
        icon: Inbox,
        tone: "slate",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #e2e8f0 100%)",
        borderColor: "#e2e8f0",
        numColor: "#334155",
        footer: "View all messages",
        onClick: () => changeTab("all"),
      },
      {
        title: "PENDING",
        value: counts.pending,
        icon: Clock3,
        tone: "amber",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #fed7aa 100%)",
        borderColor: "#fed7aa",
        numColor: "#c2410c",
        footer: "View pending",
        onClick: () => changeTab("pending"),
      },
      {
        title: "CONTACTED",
        value: counts.contacted,
        icon: PhoneCall,
        tone: "blue",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #bae6fd 100%)",
        borderColor: "#bae6fd",
        numColor: "#0284c7",
        footer: "View contacted",
        onClick: () => changeTab("contacted"),
      },
      {
        title: "RESOLVED",
        value: counts.resolved,
        icon: CheckCircle2,
        tone: "emerald",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #bbf7d0 100%)",
        borderColor: "#bbf7d0",
        numColor: "#15803d",
        footer: "View resolved",
        onClick: () => changeTab("resolved"),
      },
      {
        title: "TODAY",
        value: counts.today,
        icon: Sparkles,
        tone: "violet",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #ddd6fe 100%)",
        borderColor: "#ddd6fe",
        numColor: "#6d28d9",
        footer: "New today",
        onClick: () => {
          changeTab("all");
          changeRange({ key: "today" });
        },
      },
      {
        title: "LAST 7 DAYS",
        value: counts.week,
        icon: CalendarCheck,
        tone: "teal",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #99f6e4 100%)",
        borderColor: "#99f6e4",
        numColor: "#0f766e",
        footer: "This week",
        onClick: () => {
          changeTab("all");
          changeRange({ key: "7d" });
        },
      },
    ],
    [counts]
  );

  return (
    <div className={`${typography.pages} min-h-[calc(100vh-100px)] w-full bg-white text-[#18233b]`}>
      <div className="flex min-h-full flex-col px-[18px] pb-[16px] pt-[14px]">
        {/* =================================================
            HEADER
        ================================================= */}
        <div className="mb-[14px] flex flex-wrap items-start justify-between gap-[10px] border-b-[2px] border-[#293681] pb-[10px]">
          <div>
            <h1 className="text-[19px] font-bold leading-[1.15] tracking-[-0.018em] text-[#0b2a6b]">
              Pre-Booking Messages
            </h1>
            <p className="mt-0.5 text-[9px] font-medium text-[#6c7587]">
              Registrations sent from the website&apos;s Pre-Booking Registration form.
            </p>
          </div>
        </div>

        {/* =================================================
            STATS ROW
        ================================================= */}
        <div className="mb-[12px] grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          {statCards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="relative flex h-[82px] flex-col overflow-hidden rounded-[10px] border border-[#e5e7e6] bg-white p-1.5 !pb-4.5 transition-all hover:translate-y-[-1px]"
                style={{
                  background: item.gradient,
                  borderColor: item.borderColor || undefined,
                  boxShadow: "rgba(0, 0, 0, 0.02) 0px 1px 3px 0px, rgba(27, 31, 35, 0.15) 0px 0px 0px 1px",
                }}
              >
                <div className="flex items-start gap-1.5">
                  <div
                    className={`grid h-[24px] w-[24px] shrink-0 place-items-center rounded-full ring-1 bg-white/80 shadow-xs ${toneClass[item.tone]}`}
                  >
                    <Icon className="h-3 w-3" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[7px] !font-semibold tracking-[0.01em] text-slate-900" style={{ fontWeight: 600, color: "#0f172a" }}>
                      {item.title}
                    </p>
                    <div className="mt-1 flex items-end justify-between">
                      <span className="text-[16px] !font-semibold leading-none tracking-[-0.04em]" style={{ color: item.numColor, fontWeight: 600 }}>
                        {item.value}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  onClick={item.onClick}
                  className="absolute bottom-1 left-1.5 right-1.5 flex cursor-pointer items-center justify-center gap-1 text-[7px] font-semibold text-[#293957] transition hover:text-blue-600"
                >
                  {item.footer}
                  <ArrowRight className="h-2.5 w-2.5" />
                </div>
              </div>
            );
          })}
        </div>

        {/* =================================================
            TABLE CARD
        ================================================= */}
        <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[7px] border border-[#e8e5df] bg-white">
          {/* TABS */}
          <div className="flex flex-wrap items-center gap-[20px] border-b border-[#e8e5df] px-[16px] pt-[11px]">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => changeTab(t.key)}
                className={`relative pb-[9px] text-[10px] font-bold transition-colors ${
                  tab === t.key ? "text-[#123a8a]" : "text-[#6c7587] hover:text-[#18233b]"
                }`}
              >
                {t.label} ({tabCounts[t.key]})
                {tab === t.key && <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#123a8a]" />}
              </button>
            ))}
          </div>

          {/* DATE FILTER */}
          <div className="flex flex-wrap items-center justify-between gap-[8px] border-b border-[#f0f0ec] px-[16px] py-[8px]">
            <DateRangeFilter value={range} onChange={changeRange} />
            <span className="text-[8.5px] font-semibold text-[#6c7587]">
              {range.key === "all" ? "All time" : `Received: ${rangeLabel(range)}`}
            </span>
          </div>

          {/* SEARCH BAR */}
          <div className="flex flex-wrap items-center gap-[8px] border-b border-[#f0f0ec] px-[16px] py-[10px]">
            <div className="relative min-w-[220px] flex-1">
              <Search className="pointer-events-none absolute left-[9px] top-1/2 h-[12px] w-[12px] -translate-y-1/2 text-[#9aa0aa]" />
              <input
                type="text"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search by name, phone number, email, city or planning for..."
                className="h-[30px] w-full rounded-[5px] border border-[#e5e6e2] bg-white pl-[26px] pr-[9px] text-[9.5px] font-medium text-[#414b5e] outline-none placeholder:text-[#9aa0aa] focus:border-[#8fa98e]"
              />
            </div>
            <button
              type="button"
              onClick={exportCsv}
              disabled={loading || !filtered.length}
              title={`Download the ${filtered.length} messages shown as a CSV (opens in Excel)`}
              className="inline-flex h-[30px] items-center gap-[5px] rounded-[5px] bg-[#123a8a] px-[12px] text-[9.5px] font-semibold text-white shadow-xs transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Download className="h-[12px] w-[12px]" /> Export CSV ({filtered.length})
            </button>
          </div>

          {/* TABLE */}
          <div className="overflow-x-auto">
            <table className="w-full border-collapse whitespace-nowrap text-left">
              <thead>
                <tr className="h-[32px] border-b border-[#e8e5df] bg-[#233D4D]">
                  <th className={`w-[36px] ${TH}`}>S.No</th>
                  <th className={TH}>Name</th>
                  <th className={TH}>Phone Number</th>
                  <th className={TH}>Email Address</th>
                  <th className={TH}>Planning For</th>
                  <th className={TH}>Location</th>
                  <th className={TH}>Service City</th>
                  <th className={TH}>Status</th>
                  <th className={TH}>Received</th>
                  <th className={`${TH} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0ec]">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-[10px] text-[#6c7587]">
                      Loading pre-booking messages…
                    </td>
                  </tr>
                ) : loadError ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-[10px] font-semibold text-red-600">
                      {loadError}
                    </td>
                  </tr>
                ) : paginatedRows.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-[10px] text-[#6c7587]">
                      No messages match your filters.
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((enquiry, rowIndex) => (
                    <tr key={enquiry._id} className="transition hover:bg-slate-50/80">
                      <td className="px-[8px] py-[6px] text-[8.5px] font-semibold text-[#6c7587]">{startIndex + rowIndex + 1}</td>
                      <td className="px-[8px] py-[6px]">
                        <button
                          type="button"
                          onClick={() => setViewing(enquiry)}
                          className="text-[8.5px] font-bold text-[#0b2a6b] hover:underline"
                        >
                          {enquiry.fullName}
                        </button>
                      </td>
                      <td className="px-[8px] py-[6px] text-[8.5px] font-bold text-[#166534]">{enquiry.phone}</td>
                      <td className="px-[8px] py-[6px] text-[8.5px] font-medium text-[#334155]">{enquiry.email || "—"}</td>
                      <td className="px-[8px] py-[6px] text-[8.5px] font-medium text-[#334155]">{planningLabel(enquiry.planningFor)}</td>
                      <td
                        className="max-w-[160px] truncate px-[8px] py-[6px] text-[8.5px] font-medium text-[#334155]"
                        title={[enquiry.city, enquiry.state, enquiry.country, enquiry.pinCode].filter(Boolean).join(", ")}
                      >
                        {[enquiry.city, enquiry.state].filter(Boolean).join(", ") || "—"}
                      </td>
                      <td className="px-[8px] py-[6px] text-[8.5px] font-medium text-[#334155]">{enquiry.serviceCity || "—"}</td>
                      <td className="px-[8px] py-[6px]">
                        <select
                          value={enquiry.status}
                          disabled={updatingId === enquiry._id}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleStatusChange(enquiry._id, e.target.value as PreBookingStatus)}
                          className={`h-[22px] cursor-pointer appearance-none rounded-[4px] px-[8px] pr-[22px] text-[8px] font-bold outline-none bg-no-repeat bg-[right_6px_center] shadow-xs transition disabled:opacity-50 ${STATUS_STYLES[enquiry.status]}`}
                          style={{ backgroundImage: SELECT_ARROW }}
                        >
                          <option value="pending" className="bg-white font-bold text-[#b78103]">Pending</option>
                          <option value="contacted" className="bg-white font-bold text-[#0369a1]">Contacted</option>
                          <option value="resolved" className="bg-white font-bold text-[#23714a]">Resolved</option>
                        </select>
                      </td>
                      <td className="px-[8px] py-[6px] text-[8px] font-medium text-[#6c7587]">{formatDateTime(enquiry.createdAt)}</td>
                      <td className="px-[8px] py-[6px]">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            title="View Registration"
                            onClick={() => setViewing(enquiry)}
                            className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] bg-orange-500/10 text-orange-600 backdrop-blur-md border border-orange-400/30 shadow-[0_2px_6px_rgba(249,115,22,0.12)] transition-all hover:bg-orange-500/20 hover:border-orange-400/50 hover:shadow-[0_3px_10px_rgba(249,115,22,0.25)] hover:scale-105 active:scale-95"
                          >
                            <Eye className="h-[12px] w-[12px] text-orange-600" />
                          </button>
                          <a
                            href={whatsappHref(enquiry.phone)}
                            target="_blank"
                            rel="noreferrer"
                            title="Message on WhatsApp"
                            className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] bg-emerald-500/10 text-emerald-600 backdrop-blur-md border border-emerald-400/30 shadow-[0_2px_6px_rgba(16,185,129,0.12)] transition-all hover:bg-emerald-500/20 hover:border-emerald-400/50 hover:shadow-[0_3px_10px_rgba(16,185,129,0.25)] hover:scale-105 active:scale-95"
                          >
                            <Phone className="h-[12px] w-[12px] text-emerald-600" />
                          </a>
                          <FormCallButton phone={enquiry.phone} {...preBookingFormCall(enquiry)} />
                          <button
                            type="button"
                            title="Delete Registration"
                            onClick={() => handleDelete(enquiry)}
                            className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] bg-red-500/10 text-red-600 backdrop-blur-md border border-red-400/30 shadow-[0_2px_6px_rgba(220,38,38,0.12)] transition-all hover:bg-red-500/20 hover:border-red-400/50 hover:shadow-[0_3px_10px_rgba(220,38,38,0.25)] hover:scale-105 active:scale-95"
                          >
                            <Trash2 className="h-[12px] w-[12px] text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION FOOTER */}
          {filtered.length > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8e5df] bg-[#fafafa] px-[12px] py-[8px] text-[8px]">
              <span className="font-semibold text-[#5f6a7c]">
                Showing {startIndex + 1} to {endIndex} of {filtered.length} messages
              </span>

              <div className="flex items-center gap-[4px]">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border border-[#d8dce2] bg-white text-[#334155] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft className="h-3 w-3" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                  <button
                    key={pageNum}
                    type="button"
                    onClick={() => setPage(pageNum)}
                    className={`flex h-[22px] min-w-[22px] items-center justify-center rounded-[4px] border px-1.5 text-[8px] font-bold transition ${
                      safePage === pageNum
                        ? "border-[#233D4D] bg-[#233D4D] text-white shadow-xs"
                        : "border-[#d8dce2] bg-white text-[#334155] hover:bg-slate-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border border-[#d8dce2] bg-white text-[#334155] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* =================================================
          VIEW REGISTRATION MODAL
      ================================================= */}
      <Modal
        isOpen={!!viewing}
        onClose={() => setViewing(null)}
        title="Pre-Booking Registration"
        size="md"
        footer={
          viewing && (
            <>
              <button
                type="button"
                onClick={() => handleDelete(viewing)}
                className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-red-600 transition-all hover:bg-red-100 active:scale-95"
                style={{
                  background: "#fff1f2",
                  borderRadius: "4px",
                  boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(220,38,38,0.15) 0px 0px 0px 1px",
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
              <a
                href={whatsappHref(viewing.phone)}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-white transition-all hover:opacity-90 active:scale-95"
                style={{
                  background: "#16a34a",
                  borderRadius: "4px",
                  boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(22,163,74,0.2) 0px 0px 0px 1px",
                }}
              >
                <Phone className="h-3.5 w-3.5" />
                Reply on WhatsApp
              </a>
            </>
          )
        }
      >
        {viewing && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] font-bold text-[#18233b]">{viewing.fullName}</p>
                <p className="text-[10px] font-medium text-[#6c7587]">{formatDateTime(viewing.createdAt)}</p>
              </div>
              <select
                value={viewing.status}
                disabled={updatingId === viewing._id}
                onChange={(e) => handleStatusChange(viewing._id, e.target.value as PreBookingStatus)}
                className={`h-[26px] cursor-pointer appearance-none rounded-[4px] px-[10px] pr-[24px] text-[9px] font-bold outline-none bg-no-repeat bg-[right_7px_center] shadow-xs transition disabled:opacity-50 ${STATUS_STYLES[viewing.status]}`}
                style={{ backgroundImage: SELECT_ARROW }}
              >
                <option value="pending">Pending</option>
                <option value="contacted">Contacted</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Registration No.", value: viewing.registrationNumber || "—", icon: CalendarCheck },
                { label: "Planning For", value: planningLabel(viewing.planningFor), icon: CalendarCheck },
                { label: "Phone Number", value: viewing.phone, icon: Phone },
                { label: "Email Address", value: viewing.email || "—", icon: Mail },
                { label: "Country", value: viewing.country || "—", icon: MapPin },
                { label: "City", value: viewing.city || "—", icon: MapPin },
                { label: "State", value: viewing.state || "—", icon: MapPin },
                { label: "PIN / Postal Code", value: viewing.pinCode || "—", icon: MapPin },
                { label: "Service City", value: viewing.serviceCity || "—", icon: MapPin },
                { label: "Preferred Time", value: viewing.timeToConnect || "—", icon: Clock3 },
                { label: "Source", value: viewing.source || "pre-booking-page", icon: User },
              ].map(({ label, value, icon: FieldIcon }) => (
                <div key={label} className="rounded-[4px] border border-[#e4e7eb] bg-[#f8fafc] px-2.5 py-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-1 text-[8px] font-bold uppercase tracking-wide text-[#94a3b8]">
                      <FieldIcon className="h-2.5 w-2.5" />
                      {label}
                    </p>
                    {value !== "—" && (
                      <button
                        type="button"
                        onClick={() => copyToClipboard(label, value)}
                        className="text-[#64748b] hover:text-[#0284c7]"
                        title={`Copy ${label}`}
                      >
                        {copiedField === label ? <CheckCircle2 className="h-2.5 w-2.5 text-emerald-600" /> : <Copy className="h-2.5 w-2.5" />}
                      </button>
                    )}
                  </div>
                  <p className="mt-0.5 truncate text-[10px] font-semibold text-[#1e293b]">{value}</p>
                </div>
              ))}
            </div>

            <div>
              <p className="mb-1 text-[8px] font-bold uppercase tracking-wide text-[#94a3b8]">What they want to plan</p>
              <div className="rounded-[4px] border border-[#e4e7eb] bg-[#f8fafc] p-3 text-[11px] leading-relaxed text-[#334155]">
                {viewing.plans && viewing.plans.length > 0 ? (
                  <ul className="list-disc space-y-0.5 pl-4">
                    {viewing.plans.map((p) => (
                      <li key={p}>{PLAN_LABELS[p] || p}</li>
                    ))}
                  </ul>
                ) : (
                  "None selected"
                )}
              </div>
            </div>

            <div>
              <p className="mb-1 text-[8px] font-bold uppercase tracking-wide text-[#94a3b8]">Special requests or family traditions</p>
              <div className="rounded-[4px] border border-[#e4e7eb] bg-[#f8fafc] p-3 text-[11px] leading-relaxed text-[#334155] whitespace-pre-wrap">
                {viewing.specialRequests || "—"}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
