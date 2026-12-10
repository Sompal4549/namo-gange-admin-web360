"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Download,
  Eye,
  Handshake,
  IndianRupee,
  Mail,
  Phone,
  Plus,
  Printer,
  Search,
  Sparkles,
  Trash2,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import Swal from "sweetalert2";
import typography from "../pages/PagesTypography.module.css";
import Modal from "@/components/ui/Modal";
import { ApiRequestError } from "@/lib/api";
import {
  donationApi,
  type CreateOfflineDonationPayload,
  type DonationFrequency,
  type DonationRecord,
  type DonationStatus,
} from "@/lib/donationApi";
import DateRangeFilter, {
  isInRange,
  rangeFileTag,
  rangeLabel,
  type DateRange,
} from "@/components/chatbot/DateRangeFilter";
import { downloadCsv, toCsvDate } from "@/components/chatbot/chatbotUtils";

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2200,
  timerProgressBar: true,
  background: "#1e2433",
  color: "#e2e8f0",
});

const showSuccess = (title: string) =>
  Toast.fire({ icon: "success", iconColor: "#34d399", title });
const showError = (title: string) =>
  Toast.fire({ icon: "error", iconColor: "#f87171", title });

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

function formatInr(value: number): string {
  return `₹${(value || 0).toLocaleString("en-IN")}`;
}

const isSameDay = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

const whatsappHref = (phone: string) => {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits.length === 10 ? `91${digits}` : digits}`;
};

const STATUS_STYLES: Record<DonationStatus, string> = {
  pending: "bg-[#fff8e1] text-[#b78103] border border-[#ffe082]",
  verified: "bg-[#e0f2fe] text-[#0369a1] border border-[#bae6fd]",
  completed: "bg-[#e8f5e9] text-[#23714a] border border-[#a5d6a7]",
  cancelled: "bg-[#fef2f2] text-[#b91c1c] border border-[#fecaca]",
};

const STATUS_LABEL: Record<DonationStatus, string> = {
  pending: "Pending",
  verified: "Verified",
  completed: "Completed",
  cancelled: "Cancelled",
};

const SELECT_ARROW = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='8' height='8' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`;

const toneClass = {
  slate: "bg-slate-50 text-slate-700 ring-slate-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  blue: "bg-sky-50 text-sky-700 ring-sky-200",
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
} as const;

interface StatCardItem {
  title: string;
  value: string | number;
  icon: LucideIcon;
  tone: keyof typeof toneClass;
  gradient: string;
  borderColor: string;
  numColor: string;
  footer: string;
  onClick: () => void;
}

const PAGE_SIZE = 10;

const TABS: { key: "all" | DonationStatus; label: string }[] = [
  { key: "all", label: "All Donations" },
  { key: "pending", label: "Pending" },
  { key: "verified", label: "Verified" },
  { key: "completed", label: "Completed" },
  { key: "cancelled", label: "Cancelled" },
];

const TH = "px-[8px] py-[6px] text-[8.5px] font-bold text-white uppercase tracking-wider";

export default function DonationsPage() {
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [tab, setTab] = useState<"all" | DonationStatus>("all");
  const [frequencyFilter, setFrequencyFilter] = useState<"all" | DonationFrequency>("all");
  const [search, setSearch] = useState("");
  const [range, setRange] = useState<DateRange>({ key: "all" });
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<DonationRecord | null>(null);
  const [notesDraft, setNotesDraft] = useState("");
  const [savingNotes, setSavingNotes] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [offlineOpen, setOfflineOpen] = useState(false);
  const [offlineSaving, setOfflineSaving] = useState(false);
  const [offlineForm, setOfflineForm] = useState<CreateOfflineDonationPayload>({
    sewaTitle: "Antim Sanskar Sewa",
    amount: 1100,
    frequency: "one-time",
    paymentMethod: "cash",
    fullName: "",
    phone: "",
    email: "",
    pinCode: "",
    pan: "",
    inMemory: "",
    transactionId: "",
    notes: "",
    sendEmail: true,
  });

  const fetchItems = () =>
    donationApi
      .list()
      .then((data) => setDonations(data.donations || []))
      .catch((err) =>
        setLoadError(err instanceof ApiRequestError ? err.message : "Failed to load donations.")
      )
      .finally(() => setLoading(false));

  useEffect(() => {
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

  const openModal = (item: DonationRecord) => {
    setViewing(item);
    setNotesDraft(item.notes || "");
  };

  const handleStatusChange = async (id: string, nextStatus: DonationStatus) => {
    const previous = donations;
    const previousViewing = viewing;
    setDonations((prev) => prev.map((d) => (d._id === id ? { ...d, status: nextStatus } : d)));
    setViewing((v) => (v && v._id === id ? { ...v, status: nextStatus } : v));
    setUpdatingId(id);
    try {
      await donationApi.update(id, { status: nextStatus });
      showSuccess(`Marked as "${STATUS_LABEL[nextStatus]}"`);
    } catch (err) {
      setDonations(previous);
      setViewing(previousViewing);
      showError(err instanceof ApiRequestError ? err.message : "Failed to update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const handleOpenReceipt = async (id: string) => {
    try {
      const html = await donationApi.receiptHtml(id);
      const win = window.open("", "_blank");
      if (win) {
        win.document.write(html);
        win.document.close();
      }
    } catch (err) {
      showError(err instanceof ApiRequestError ? err.message : "Failed to load receipt.");
    }
  };

  const handleCreateOffline = async (e: React.FormEvent) => {
    e.preventDefault();
    setOfflineSaving(true);
    try {
      const created = await donationApi.createOffline({
        ...offlineForm,
        amount: Number(offlineForm.amount),
      });
      setDonations((prev) => [created, ...prev]);
      setOfflineOpen(false);
      setOfflineForm((prev) => ({
        ...prev,
        fullName: "",
        phone: "",
        email: "",
        pinCode: "",
        pan: "",
        inMemory: "",
        transactionId: "",
        notes: "",
      }));
      showSuccess(`Recorded ${created.receiptNumber}`);
    } catch (err) {
      showError(err instanceof ApiRequestError ? err.message : "Failed to record offline donation.");
    } finally {
      setOfflineSaving(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!viewing) return;
    setSavingNotes(true);
    try {
      const updated = await donationApi.update(viewing._id, { notes: notesDraft.trim() });
      setDonations((prev) => prev.map((d) => (d._id === viewing._id ? updated : d)));
      setViewing(updated);
      showSuccess("Notes saved");
    } catch (err) {
      showError(err instanceof ApiRequestError ? err.message : "Failed to save notes.");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleDelete = async (record: DonationRecord) => {
    const result = await Swal.fire({
      title: `Delete donation ${record.receiptNumber}?`,
      text: `${record.fullName} — ${formatInr(record.amount)} (${record.sewaTitle})`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#dc2626",
      background: "#1e2433",
      color: "#e2e8f0",
    });
    if (!result.isConfirmed) return;

    const previous = donations;
    setDonations((prev) => prev.filter((d) => d._id !== record._id));
    setViewing((v) => (v && v._id === record._id ? null : v));
    try {
      await donationApi.remove(record._id);
      showSuccess("Donation deleted");
    } catch (err) {
      setDonations(previous);
      showError(err instanceof ApiRequestError ? err.message : "Failed to delete donation.");
    }
  };

  const counts = useMemo(() => {
    const active = donations.filter((d) => d.status !== "cancelled");
    const completed = donations.filter((d) => d.status === "completed" || d.status === "verified");
    return {
      all: donations.length,
      pending: donations.filter((d) => d.status === "pending").length,
      completed: completed.length,
      cancelled: donations.filter((d) => d.status === "cancelled").length,
      totalAmount: active.reduce((acc, d) => acc + (d.amount || 0), 0),
      completedAmount: completed.reduce((acc, d) => acc + (d.amount || 0), 0),
      today: donations.filter((d) => isSameDay(new Date(d.createdAt), new Date())).length,
    };
  }, [donations]);

  const inRange = useMemo(
    () => donations.filter((d) => isInRange(d.createdAt, range)),
    [donations, range]
  );

  const tabCounts = useMemo(
    () => ({
      all: inRange.length,
      pending: inRange.filter((d) => d.status === "pending").length,
      verified: inRange.filter((d) => d.status === "verified").length,
      completed: inRange.filter((d) => d.status === "completed").length,
      cancelled: inRange.filter((d) => d.status === "cancelled").length,
    }),
    [inRange]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return inRange.filter((d) => {
      if (tab !== "all" && d.status !== tab) return false;
      if (frequencyFilter !== "all" && d.frequency !== frequencyFilter) return false;
      if (!q) return true;
      return (
        (d.receiptNumber || "").toLowerCase().includes(q) ||
        (d.fullName || "").toLowerCase().includes(q) ||
        (d.email || "").toLowerCase().includes(q) ||
        (d.phone || "").toLowerCase().includes(q) ||
        (d.sewaTitle || "").toLowerCase().includes(q) ||
        (d.pan || "").toLowerCase().includes(q) ||
        (d.inMemory || "").toLowerCase().includes(q)
      );
    });
  }, [inRange, tab, frequencyFilter, search]);

  const exportCsv = () => {
    downloadCsv(`namo-gange-donations-${tab === "all" ? "" : `${tab}-`}${rangeFileTag(range)}.csv`, [
      [
        "S.No",
        "Date",
        "Receipt No.",
        "Donor Name",
        "Phone",
        "Email",
        "Sewa Offered",
        "Amount (INR)",
        "Frequency",
        "Payment Mode",
        "PAN",
        "PIN Code",
        "In Memory Of",
        "Keep Private",
        "Status",
        "Transaction Ref",
        "Notes",
      ],
      ...filtered.map((d, i) => [
        i + 1,
        toCsvDate(d.createdAt),
        d.receiptNumber,
        d.fullName,
        d.phone,
        d.email,
        d.sewaTitle,
        d.amount,
        d.frequency,
        d.paymentMethod,
        d.pan || "",
        d.pinCode || "",
        d.inMemory || "",
        d.keepPrivate ? "Yes" : "No",
        STATUS_LABEL[d.status],
        d.transactionId || "",
        d.notes || "",
      ]),
    ], { title: "Namo Gange Trust — Donations", period: rangeLabel(range) });
  };

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const startIndex = (safePage - 1) * PAGE_SIZE;
  const endIndex = Math.min(startIndex + PAGE_SIZE, filtered.length);
  const paginatedRows = filtered.slice(startIndex, endIndex);

  const statCards: StatCardItem[] = useMemo(
    () => [
      {
        title: "TOTAL PLEDGED",
        value: formatInr(counts.totalAmount),
        icon: IndianRupee,
        tone: "blue",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #bae6fd 100%)",
        borderColor: "#bae6fd",
        numColor: "#0284c7",
        footer: "View all donations",
        onClick: () => {
          setTab("all");
          setPage(1);
        },
      },
      {
        title: "VERIFIED / COMPLETED",
        value: formatInr(counts.completedAmount),
        icon: CheckCircle2,
        tone: "emerald",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #bbf7d0 100%)",
        borderColor: "#bbf7d0",
        numColor: "#15803d",
        footer: "View completed",
        onClick: () => {
          setTab("completed");
          setPage(1);
        },
      },
      {
        title: "TOTAL RECORDS",
        value: counts.all,
        icon: Handshake,
        tone: "slate",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #e2e8f0 100%)",
        borderColor: "#e2e8f0",
        numColor: "#334155",
        footer: "All contributors",
        onClick: () => {
          setTab("all");
          setPage(1);
        },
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
        onClick: () => {
          setTab("pending");
          setPage(1);
        },
      },
      {
        title: "TODAY",
        value: counts.today,
        icon: Sparkles,
        tone: "violet",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #ddd6fe 100%)",
        borderColor: "#ddd6fe",
        numColor: "#6d28d9",
        footer: "Received today",
        onClick: () => {
          setTab("all");
          setRange({ key: "today" });
          setPage(1);
        },
      },
      {
        title: "CANCELLED",
        value: counts.cancelled,
        icon: XCircle,
        tone: "rose",
        gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #fecdd3 100%)",
        borderColor: "#fecdd3",
        numColor: "#be123c",
        footer: "View cancelled",
        onClick: () => {
          setTab("cancelled");
          setPage(1);
        },
      },
    ],
    [counts]
  );

  return (
    <div className={`${typography.pages} min-h-[calc(100vh-100px)] w-full bg-white text-[#18233b]`}>
      <div className="flex min-h-full flex-col px-[18px] pb-[16px] pt-[14px]">
        <div className="mb-[14px] flex flex-wrap items-start justify-between gap-[10px] border-b-[2px] border-[#293681] pb-[10px]">
          <div>
            <h1 className="text-[19px] font-bold leading-[1.15] tracking-[-0.018em] text-[#0b2a6b]">
              Donations (Namo Gange Trust)
            </h1>
            <p className="mt-0.5 text-[9px] font-medium text-[#6c7587]">
              Sewa contributions submitted from the website&apos;s Donate (/donate) page and offline records.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOfflineOpen(true)}
            className="inline-flex h-[32px] items-center gap-1.5 rounded-[6px] bg-[#0b2a6b] px-3 text-[10px] font-semibold text-white shadow-xs transition hover:brightness-110"
          >
            <Plus className="h-3.5 w-3.5" /> Record Offline Donation
          </button>
        </div>

        {/* STATS ROW */}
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
                  boxShadow:
                    "rgba(0, 0, 0, 0.02) 0px 1px 3px 0px, rgba(27, 31, 35, 0.15) 0px 0px 0px 1px",
                }}
              >
                <div className="flex items-start gap-1.5">
                  <div
                    className={`grid h-[24px] w-[24px] shrink-0 place-items-center rounded-full bg-white/80 ring-1 shadow-xs ${toneClass[item.tone]}`}
                  >
                    <Icon className="h-3 w-3" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[7px] !font-semibold tracking-[0.01em] text-slate-900">
                      {item.title}
                    </p>
                    <div className="mt-1 flex items-end justify-between">
                      <span
                        className="text-[15px] !font-semibold leading-none tracking-[-0.03em]"
                        style={{ color: item.numColor }}
                      >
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

        {/* TABLE CARD */}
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
                {tab === t.key && (
                  <span className="absolute bottom-0 left-0 right-0 h-[2px] rounded-full bg-[#123a8a]" />
                )}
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
                placeholder="Search by receipt, donor name, phone, email, sewa, PAN or in-memory..."
                className="h-[30px] w-full rounded-[5px] border border-[#e5e6e2] bg-white pl-[26px] pr-[9px] text-[9.5px] font-medium text-[#414b5e] outline-none placeholder:text-[#9aa0aa] focus:border-[#8fa98e]"
              />
            </div>
            <select
              value={frequencyFilter}
              onChange={(e) => {
                setFrequencyFilter(e.target.value as "all" | DonationFrequency);
                setPage(1);
              }}
              aria-label="Filter by donation frequency"
              className="h-[30px] rounded-[5px] border border-[#e5e6e2] bg-white px-2.5 text-[9.5px] font-semibold text-[#414b5e] outline-none"
            >
              <option value="all">All Frequencies</option>
              <option value="one-time">One-Time</option>
              <option value="monthly">Monthly</option>
            </select>
            <button
              type="button"
              onClick={exportCsv}
              disabled={loading || !filtered.length}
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
                  <th className={TH}>Receipt No.</th>
                  <th className={TH}>Donor Name</th>
                  <th className={TH}>Sewa Offered</th>
                  <th className={TH}>Amount</th>
                  <th className={TH}>Freq / Mode</th>
                  <th className={TH}>Phone</th>
                  <th className={TH}>Status</th>
                  <th className={TH}>Received</th>
                  <th className={`${TH} text-right`}>Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f0f0ec]">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="py-12 text-center text-[10px] text-[#6c7587]">
                      Loading donations…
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
                      No donation records match your filters.
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((d, rowIndex) => (
                    <tr key={d._id} className="transition hover:bg-slate-50/80">
                      <td className="px-[8px] py-[6px] text-[8.5px] font-semibold text-[#6c7587]">
                        {startIndex + rowIndex + 1}
                      </td>
                      <td className="px-[8px] py-[6px] font-mono text-[8.5px] font-bold text-[#123a8a]">
                        {d.receiptNumber}
                      </td>
                      <td className="px-[8px] py-[6px]">
                        <button
                          type="button"
                          onClick={() => openModal(d)}
                          className="text-[8.5px] font-bold text-[#0b2a6b] hover:underline"
                        >
                          {d.fullName}
                        </button>
                      </td>
                      <td className="px-[8px] py-[6px] text-[8.5px] font-medium text-[#334155]">
                        {d.sewaTitle}
                      </td>
                      <td className="px-[8px] py-[6px] text-[8.5px] font-bold text-[#15803d]">
                        {formatInr(d.amount)}
                      </td>
                      <td className="px-[8px] py-[6px] text-[8.5px] font-medium text-[#334155] capitalize">
                        {d.frequency || "one-time"} · {(d.paymentMethod || "upi").toUpperCase()}
                      </td>
                      <td className="px-[8px] py-[6px] text-[8.5px] font-bold text-[#334155]">
                        {d.phone}
                      </td>
                      <td className="px-[8px] py-[6px]">
                        <select
                          value={d.status}
                          disabled={updatingId === d._id}
                          onChange={(e) =>
                            handleStatusChange(d._id, e.target.value as DonationStatus)
                          }
                          className={`h-[22px] cursor-pointer appearance-none rounded-[4px] bg-no-repeat bg-[right_6px_center] px-[8px] pr-[22px] text-[8px] font-bold outline-none shadow-xs transition disabled:opacity-50 ${STATUS_STYLES[d.status]}`}
                          style={{ backgroundImage: SELECT_ARROW }}
                        >
                          <option value="pending" className="bg-white font-bold text-[#b78103]">
                            Pending
                          </option>
                          <option value="verified" className="bg-white font-bold text-[#0369a1]">
                            Verified
                          </option>
                          <option value="completed" className="bg-white font-bold text-[#23714a]">
                            Completed
                          </option>
                          <option value="cancelled" className="bg-white font-bold text-[#b91c1c]">
                            Cancelled
                          </option>
                        </select>
                      </td>
                      <td className="px-[8px] py-[6px] text-[8px] font-medium text-[#6c7587]">
                        {formatDateTime(d.createdAt)}
                      </td>
                      <td className="px-[8px] py-[6px]">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            title="View Details"
                            onClick={() => openModal(d)}
                            className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] border border-orange-400/30 bg-orange-500/10 text-orange-600 transition hover:bg-orange-500/20"
                          >
                            <Eye className="h-[12px] w-[12px]" />
                          </button>
                          <button
                            type="button"
                            title="View / Print Receipt"
                            onClick={() => void handleOpenReceipt(d._id)}
                            className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] border border-indigo-400/30 bg-indigo-500/10 text-indigo-600 transition hover:bg-indigo-500/20"
                          >
                            <Printer className="h-[12px] w-[12px]" />
                          </button>
                          <a
                            href={whatsappHref(d.phone)}
                            target="_blank"
                            rel="noreferrer"
                            title="Chat on WhatsApp"
                            className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] border border-emerald-400/30 bg-emerald-500/10 text-emerald-600 transition hover:bg-emerald-500/20"
                          >
                            <Phone className="h-[12px] w-[12px]" />
                          </a>
                          <a
                            href={`mailto:${d.email}`}
                            title="Send Email"
                            className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] border border-sky-400/30 bg-sky-500/10 text-sky-600 transition hover:bg-sky-500/20"
                          >
                            <Mail className="h-[12px] w-[12px]" />
                          </a>
                          <button
                            type="button"
                            title="Delete"
                            onClick={() => handleDelete(d)}
                            className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] border border-red-400/30 bg-red-500/10 text-red-600 transition hover:bg-red-500/20"
                          >
                            <Trash2 className="h-[12px] w-[12px]" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* PAGINATION */}
          <div className="flex flex-wrap items-center justify-between gap-[8px] border-t border-[#f0f0ec] px-[16px] py-[10px]">
            <p className="text-[8.5px] font-semibold text-[#6c7587]">
              Showing {filtered.length === 0 ? 0 : startIndex + 1}–{endIndex} of {filtered.length}
            </p>
            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="flex h-[26px] w-[26px] items-center justify-center rounded-[5px] border border-[#e5e6e2] text-[#334155] disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <span className="px-2 text-[9px] font-semibold text-[#334155]">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="flex h-[26px] w-[26px] items-center justify-center rounded-[5px] border border-[#e5e6e2] text-[#334155] disabled:opacity-40"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* VIEW / EDIT MODAL */}
      <Modal
        isOpen={Boolean(viewing)}
        onClose={() => setViewing(null)}
        title={viewing ? `Donation ${viewing.receiptNumber}` : "Donation Details"}
        size="md"
      >
        {viewing && (
          <div className="space-y-4 text-xs text-slate-700">
            <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3">
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">Sewa Offered</p>
                <p className="font-bold text-slate-900">{viewing.sewaTitle}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">Amount & Mode</p>
                <p className="font-bold text-emerald-700">
                  {formatInr(viewing.amount)} ({viewing.frequency} ·{" "}
                  {(viewing.paymentMethod || "upi").toUpperCase()})
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">Donor Name</p>
                <p className="font-semibold text-slate-900">{viewing.fullName}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">Phone</p>
                <p className="font-semibold text-slate-900">{viewing.phone}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">Email</p>
                <p className="font-semibold text-slate-900">{viewing.email}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">PIN / PAN</p>
                <p className="font-semibold text-slate-900">
                  {viewing.pinCode || "—"} / {viewing.pan || "—"}
                </p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">In Memory Of</p>
                <p className="font-semibold text-slate-900">{viewing.inMemory || "—"}</p>
              </div>
              <div>
                <p className="text-[10px] font-semibold uppercase text-slate-400">
                  Public Privacy
                </p>
                <p className="font-semibold text-slate-900">
                  {viewing.keepPrivate ? "Keep Private" : "Allowed"}
                </p>
              </div>
              {viewing.transactionId && (
                <div className="col-span-2">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Transaction / UPI Ref
                  </p>
                  <p className="font-mono font-semibold text-slate-900">
                    {viewing.transactionId}
                  </p>
                </div>
              )}
              {(viewing.razorpayOrderId || viewing.razorpaySubscriptionId || viewing.razorpayPaymentId) && (
                <div className="col-span-2 space-y-0.5">
                  <p className="text-[10px] font-semibold uppercase text-slate-400">
                    Razorpay References
                  </p>
                  {viewing.razorpayPaymentId && (
                    <p className="font-mono text-[11px] text-slate-800">Payment: {viewing.razorpayPaymentId}</p>
                  )}
                  {viewing.razorpayOrderId && (
                    <p className="font-mono text-[11px] text-slate-800">Order: {viewing.razorpayOrderId}</p>
                  )}
                  {viewing.razorpaySubscriptionId && (
                    <p className="font-mono text-[11px] text-slate-800">Subscription: {viewing.razorpaySubscriptionId}</p>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                Internal Admin Notes / Transaction Ref
              </label>
              <textarea
                rows={3}
                value={notesDraft}
                onChange={(e) => setNotesDraft(e.target.value)}
                placeholder="Add UPI ref / verification notes..."
                className="w-full rounded-lg border border-slate-200 p-2.5 text-xs outline-none focus:border-[#123a8a]"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => void handleOpenReceipt(viewing._id)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0b2a6b] hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" /> View / Print Receipt
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setViewing(null)}
                  className="rounded-lg border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  disabled={savingNotes}
                  onClick={handleSaveNotes}
                  className="rounded-lg bg-[#123a8a] px-4 py-1.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-50"
                >
                  {savingNotes ? "Saving..." : "Save Notes"}
                </button>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* RECORD OFFLINE DONATION MODAL */}
      <Modal
        isOpen={offlineOpen}
        onClose={() => setOfflineOpen(false)}
        title="Record Offline Donation"
        size="md"
      >
        <form onSubmit={(e) => void handleCreateOffline(e)} className="space-y-3 text-xs text-slate-700">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block font-semibold">Donor Full Name *</label>
              <input
                required
                value={offlineForm.fullName}
                onChange={(e) => setOfflineForm((p) => ({ ...p, fullName: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 outline-none focus:border-[#123a8a]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Mobile Number *</label>
              <input
                required
                value={offlineForm.phone}
                onChange={(e) => setOfflineForm((p) => ({ ...p, phone: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 outline-none focus:border-[#123a8a]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Email Address *</label>
              <input
                required
                type="email"
                value={offlineForm.email}
                onChange={(e) => setOfflineForm((p) => ({ ...p, email: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 outline-none focus:border-[#123a8a]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Sewa / Cause *</label>
              <input
                required
                value={offlineForm.sewaTitle}
                onChange={(e) => setOfflineForm((p) => ({ ...p, sewaTitle: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 outline-none focus:border-[#123a8a]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Amount (₹ min 100) *</label>
              <input
                required
                type="number"
                min={100}
                value={offlineForm.amount}
                onChange={(e) => setOfflineForm((p) => ({ ...p, amount: Number(e.target.value) }))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 outline-none focus:border-[#123a8a]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">Payment Mode *</label>
              <select
                value={offlineForm.paymentMethod}
                onChange={(e) =>
                  setOfflineForm((p) => ({
                    ...p,
                    paymentMethod: e.target.value as CreateOfflineDonationPayload["paymentMethod"],
                  }))
                }
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 outline-none focus:border-[#123a8a]"
              >
                <option value="cash">Cash</option>
                <option value="cheque">Cheque</option>
                <option value="bank_transfer">Bank Transfer (NEFT/RTGS/IMPS)</option>
                <option value="upi">UPI</option>
                <option value="card">Card</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold">Reference / Cheque No.</label>
              <input
                value={offlineForm.transactionId || ""}
                onChange={(e) => setOfflineForm((p) => ({ ...p, transactionId: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 outline-none focus:border-[#123a8a]"
              />
            </div>
            <div>
              <label className="mb-1 block font-semibold">PAN (for 80G)</label>
              <input
                value={offlineForm.pan || ""}
                onChange={(e) => setOfflineForm((p) => ({ ...p, pan: e.target.value.toUpperCase() }))}
                className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 outline-none focus:border-[#123a8a]"
              />
            </div>
          </div>
          <div>
            <label className="mb-1 block font-semibold">Notes</label>
            <textarea
              rows={2}
              value={offlineForm.notes || ""}
              onChange={(e) => setOfflineForm((p) => ({ ...p, notes: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 p-2 outline-none focus:border-[#123a8a]"
            />
          </div>
          <label className="flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={offlineForm.sendEmail !== false}
              onChange={(e) => setOfflineForm((p) => ({ ...p, sendEmail: e.target.checked }))}
            />
            Send confirmation email &amp; WhatsApp receipt to donor
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setOfflineOpen(false)}
              className="rounded-lg border border-slate-200 px-3.5 py-1.5 font-semibold text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={offlineSaving}
              className="rounded-lg bg-[#0b2a6b] px-4 py-1.5 font-semibold text-white hover:brightness-110 disabled:opacity-50"
            >
              {offlineSaving ? "Recording..." : "Save & Issue Receipt"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
