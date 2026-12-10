"use client";

import Image from "next/image";
import { useMemo, useRef, useState, useEffect } from "react";
import Link from "next/link";
import Modal from "@/components/ui/Modal";
import { downloadCsv } from "@/components/chatbot/chatbotUtils";
import { Input, Select, Textarea } from "@/components/ui/Input";
import typography from "../pages/PagesTypography.module.css";
import {
  ArrowRight,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileText,
  Globe,
  Headphones,
  Lightbulb,
  Mail,
  MapPin,
  MessageSquare,
  MessageSquareText,
  MoreVertical,
  Notebook,
  Paperclip,
  Pencil,
  Phone,
  Plus,
  Quote,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  Tag,
  Trash2,
  Video,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import AnimatedCounter from "@/components/ui/AnimatedCounter";
import { reviewsApi, type Review } from "@/lib/reviewsApi";

// SweetAlert2 Toast configuration matching Exhibitor List
const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 3500,
  timerProgressBar: true,
  background: "#1e2433",
  color: "#e2e8f0",
  iconColor: "#4ade80",
  customClass: {
    popup: "swal-toast-popup",
    title: "swal-toast-title",
  },
  didOpen: (toast) => {
    toast.style.boxShadow = "none";
    toast.style.setProperty("-webkit-box-shadow", "none");
    toast.style.filter = "none";
  },
});

function showSuccess(message: string) {
  Toast.fire({ icon: "success", title: message });
}

function showError(message: string) {
  Toast.fire({ icon: "error", title: message, iconColor: "#f87171" });
}

function showInfo(message: string) {
  Toast.fire({ icon: "info", title: message, iconColor: "#60a5fa" });
}

export type FeedbackType = "Visitor" | "Exhibitor" | "Buyer" | "Speaker" | "Partner";
export type FeedbackStatus = "Published" | "Pending" | "Follow Up" | "Draft";
export type FeedbackSource = "Website Form" | "Event On-Site" | "Google Reviews" | "Email" | "Others";

export interface FeedbackItem {
  id: string;
  code: string;
  name: string;
  organisation: string;
  email?: string;
  phone?: string;
  type: FeedbackType;
  location?: string;
  rating: number;
  title: string;
  comment: string;
  status: FeedbackStatus;
  date: string;
  time: string;
  source: FeedbackSource;
  event?: string;
  author?: string;
  color?: string;
  logo?: string;
  ratingsBreakdown?: {
    overall: number;
    networking: number;
    participants: number;
    management: number;
  };
  improvementSuggestions?: string;
  mediaConsent?: boolean;
  attachments?: {
    photo?: string;
    photoName?: string;
    logo?: string;
    logoName?: string;
  };
  internalNotes?: string;
}

// A review as the backend stores it -> a row of this page
function toFeedbackItem(r: Review): FeedbackItem {
  const created = new Date(r.createdAt);
  const breakdown = r.ratingsBreakdown;
  const hasBreakdown = !!breakdown && Object.values(breakdown).some((v) => typeof v === "number" && v > 0);
  return {
    id: r._id,
    code: r.code,
    name: r.name,
    organisation: r.organisation || "Individual",
    email: r.email || "",
    phone: r.phone || "",
    location: r.location || "",
    type: r.type,
    rating: r.rating,
    title: r.title || "",
    comment: r.comment,
    status: r.status,
    date: created.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }),
    time: created.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", hour12: true }),
    source: r.source,
    event: r.event || "",
    author: r.updatedBy || "",
    ...(hasBreakdown
      ? {
          ratingsBreakdown: {
            overall: breakdown?.overall || r.rating,
            networking: breakdown?.networking || r.rating,
            participants: breakdown?.participants || r.rating,
            management: breakdown?.management || r.rating,
          },
        }
      : {}),
    improvementSuggestions: r.improvementSuggestions || "",
    mediaConsent: !!r.mediaConsent,
    attachments: r.attachments,
    internalNotes: r.internalNotes || "",
  };
}

// ─── Initials Generator (Matching Frontend Testimonials Carousel) ───
const getInitials = (name: string) => {
  if (!name || typeof name !== "string") return "";
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  if (words.length === 1) return words[0].substring(0, 2).toUpperCase();
  const cleanWords = words.filter(
    (w) => !["dr.", "dr", "mr.", "mr", "ms.", "ms", "prof.", "prof"].includes(w.toLowerCase())
  );
  const targetWords = cleanWords.length >= 2 ? cleanWords : words;
  const first = targetWords[0][0];
  const last = targetWords[targetWords.length - 1][0];
  return (first + last).toUpperCase();
};

// ─── Initials / Logo Circular Badge Component ───
function InitialsBadge({
  name,
  color = "#0b2a6b",
  logo,
  size = 36,
  textSize = 12,
}: {
  name: string;
  color?: string;
  logo?: string;
  size?: number;
  textSize?: number;
}) {
  if (logo && logo.trim() !== "") {
    return (
      <div
        className="relative shrink-0 overflow-hidden rounded-full border border-[#e4e7eb] shadow-xs bg-white"
        style={{ width: size, height: size }}
      >
        <Image width={100} height={100} unoptimized src={logo} alt={name} className="h-full w-full object-cover rounded-full" />
      </div>
    );
  }

  const initials = getInitials(name) || "BO";
  const activeColor = color || "#0b2a6b";

  return (
    <div
      className="relative shrink-0 flex items-center justify-center rounded-full font-bold uppercase tracking-wider font-poppins border-[2px] border-white shadow-sm transition-transform"
      style={{
        width: size,
        height: size,
        fontSize: textSize,
        color: activeColor,
        background: `linear-gradient(135deg, #ffffff 0%, ${activeColor}15 100%)`,
        boxShadow: "0 2px 8px rgba(0,0,0,0.08), 0 0 0 1.5px #e2e8f0",
      }}
    >
      {initials}
    </div>
  );
}

// ─── Rating Stars Component ───
function RatingStars({ value, size = 11 }: { value: number; size?: number }) {
  const rounded = Math.round(value * 2) / 2;
  return (
    <div className="flex items-center gap-[2px]">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= rounded;
        return (
          <span
            key={star}
            className="inline-block transition-transform hover:scale-110"
            style={{ fontSize: size, lineHeight: 1 }}
          >
            {filled ? (
              <span className="text-[#f59e0b]">★</span>
            ) : (
              <span className="text-[#e2e8f0]">★</span>
            )}
          </span>
        );
      })}
    </div>
  );
}

// ─── Date Matching Helpers for Choose Date / Custom Date ───
const parseItemDate = (dateStr?: string): { day: number; month: number; year: number } | null => {
  if (!dateStr) return null;
  const parts = dateStr.trim().split(/\s+/);
  if (parts.length >= 3) {
    const day = parseInt(parts[0], 10);
    const months: Record<string, number> = {
      jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5,
      jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11,
    };
    const monthKey = parts[1].toLowerCase().slice(0, 3);
    const month = months[monthKey];
    const year = parseInt(parts[2], 10);
    if (!isNaN(day) && month !== undefined && !isNaN(year)) {
      return { day, month, year };
    }
  }
  const d = new Date(dateStr);
  if (!isNaN(d.getTime())) {
    return { day: d.getDate(), month: d.getMonth(), year: d.getFullYear() };
  }
  return null;
};

const parseIsoDate = (isoStr?: string): { day: number; month: number; year: number } | null => {
  if (!isoStr) return null;
  const parts = isoStr.split("-");
  if (parts.length === 3) {
    const year = parseInt(parts[0], 10);
    const month = parseInt(parts[1], 10) - 1;
    const day = parseInt(parts[2], 10);
    if (!isNaN(day) && !isNaN(month) && !isNaN(year)) {
      return { day, month, year };
    }
  }
  return null;
};

const isSameDay = (
  d1: { day: number; month: number; year: number },
  d2: { day: number; month: number; year: number }
) => {
  return d1.day === d2.day && d1.month === d2.month && d1.year === d2.year;
};


const toneClass = {
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  blue: "bg-sky-50 text-sky-700 ring-sky-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
  teal: "bg-teal-50 text-teal-700 ring-teal-200",
} as const;

export default function FeedbackReviewsPage() {
  // Navigation Tabs state
  const [activeTab, setActiveTab] = useState<"all" | "testimonials" | "videos" | "google">("all");

  // Main data state
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");

  const loadFeedback = () => {
    setLoading(true);
    setLoadError(null);
    return reviewsApi
      .list()
      .then((items) => setFeedbackList(items.map(toFeedbackItem)))
      .catch((err) => setLoadError(err instanceof Error ? err.message : "Could not load feedback."))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadFeedback();
  }, []);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("All Types");
  const [ratingFilter, setRatingFilter] = useState("All Ratings");
  const [statusFilter, setStatusFilter] = useState("All Status");
  const [eventFilter, setEventFilter] = useState("All Events");
  const [datePreset, setDatePreset] = useState<string>("");
  const [customDate, setCustomDate] = useState<string>("");
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (datePickerRef.current && !datePickerRef.current.contains(event.target as Node)) {
        setIsDatePickerOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleClearDate = () => {
    setDatePreset("");
    setCustomDate("");
    setIsDatePickerOpen(false);
    setCurrentPage(1);
  };

  const getDateFilterLabel = () => {
    if (customDate) {
      const parsed = parseIsoDate(customDate);
      if (parsed) {
        const monthNames = [
          "Jan", "Feb", "Mar", "Apr", "May", "Jun",
          "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
        ];
        return `${parsed.day} ${monthNames[parsed.month]} ${parsed.year}`;
      }
      return customDate;
    }
    if (datePreset === "today") return "Today";
    if (datePreset === "yesterday") return "Yesterday";
    if (datePreset === "last7") return "Last 7 Days";
    if (datePreset === "month") return "This Month";
    return "Choose Date";
  };

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeItem, setActiveItem] = useState<FeedbackItem | null>(null);
  const drawerItem = feedbackList.find((f) => f.id === (activeItem?.id ?? selectedId)) ?? null;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape" && isDrawerOpen) {
        setIsDrawerOpen(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isDrawerOpen]);

  // Form state for Add/Edit
  const [formData, setFormData] = useState<Partial<FeedbackItem>>({
    name: "",
    organisation: "",
    email: "",
    type: "Visitor",
    rating: 5,
    title: "",
    comment: "",
    status: "Published",
    source: "Website Form",
    event: "",
  });

  // Every number on the page comes from the saved feedback
  const stats = useMemo(() => {
    const now = new Date();
    const inThisMonth = (item: FeedbackItem) => {
      const d = parseItemDate(item.date);
      return !!d && d.year === now.getFullYear() && d.month === now.getMonth();
    };
    const total = feedbackList.length;
    const average = total ? feedbackList.reduce((sum, item) => sum + item.rating, 0) / total : 0;
    const testimonials = feedbackList.filter((item) => item.rating >= 4);
    const videos = feedbackList.filter((item) => item.source === "Event On-Site");
    const google = feedbackList.filter((item) => item.source === "Google Reviews");
    const followUp = feedbackList.filter((item) => item.status === "Follow Up");
    const newThisMonth = (list: FeedbackItem[]) => `+${list.filter(inThisMonth).length} new`;
    const byStars = [5, 4, 3, 2, 1].map((stars) => feedbackList.filter((item) => item.rating === stars).length);
    const sources = (["Website Form", "Event On-Site", "Google Reviews", "Email", "Others"] as FeedbackSource[]).map(
      (source) => feedbackList.filter((item) => item.source === source).length
    );
    return {
      total,
      average: Math.round(average * 10) / 10,
      testimonials: testimonials.length,
      videos: videos.length,
      google: google.length,
      followUp: followUp.length,
      newTotal: newThisMonth(feedbackList),
      newTestimonials: newThisMonth(testimonials),
      newVideos: newThisMonth(videos),
      newGoogle: newThisMonth(google),
      newFollowUp: newThisMonth(followUp),
      byStars,
      sources,
    };
  }, [feedbackList]);

  // Metric Stat Cards configuration matching Exhibitor List
  const statCards = [
    {
      title: "TOTAL FEEDBACK",
      value: stats.total,
      suffix: "",
      icon: Building2,
      tone: "emerald" as const,
      gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #bbf7d0 100%)",
      borderColor: "#bbf7d0",
      numColor: "#15803d",
      trend: stats.newTotal,
      footer: "View all feedback",
      onClick: () => {
        setActiveTab("all");
        setStatusFilter("All Status");
        setTypeFilter("All Types");
        setRatingFilter("All Ratings");
        setCurrentPage(1);
      },
    },
    {
      title: "AVERAGE RATING",
      value: stats.average,
      suffix: "/ 5",
      icon: Check,
      tone: "violet" as const,
      gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #ddd6fe 100%)",
      borderColor: "#ddd6fe",
      numColor: "#6d28d9",
      trend: `${stats.total} rated`,
      footer: "View 5-star reviews",
      onClick: () => {
        setRatingFilter("5 Star");
        setCurrentPage(1);
      },
    },
    {
      title: "TESTIMONIALS",
      value: stats.testimonials,
      suffix: "",
      icon: Star,
      tone: "amber" as const,
      gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #fed7aa 100%)",
      borderColor: "#fed7aa",
      numColor: "#c2410c",
      trend: stats.newTestimonials,
      footer: "View 4-5 star reviews",
      onClick: () => {
        setActiveTab("testimonials");
        setCurrentPage(1);
      },
    },
    {
      title: "VIDEO STORIES",
      value: stats.videos,
      suffix: "",
      icon: Video,
      tone: "blue" as const,
      gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #bae6fd 100%)",
      borderColor: "#bae6fd",
      numColor: "#0284c7",
      trend: stats.newVideos,
      footer: "View on-site stories",
      onClick: () => {
        setActiveTab("videos");
        setCurrentPage(1);
      },
    },
    {
      title: "GOOGLE REVIEWS",
      value: stats.google,
      suffix: "",
      icon: Globe,
      tone: "rose" as const,
      gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #fecdd3 100%)",
      borderColor: "#fecdd3",
      numColor: "#be123c",
      trend: stats.newGoogle,
      footer: "View Google reviews",
      onClick: () => {
        setActiveTab("google");
        setCurrentPage(1);
      },
    },
    {
      title: "NEEDS FOLLOW-UP",
      value: stats.followUp,
      suffix: "",
      icon: Clock,
      tone: "teal" as const,
      gradient: "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #99f6e4 100%)",
      borderColor: "#99f6e4",
      numColor: "#0f766e",
      trend: stats.newFollowUp,
      footer: "View follow-ups",
      onClick: () => {
        setStatusFilter("Follow Up");
        setCurrentPage(1);
      },
    },
  ];

  // Filtered rows calculation
  const filteredRows = useMemo(() => {
    return feedbackList.filter((item) => {
      // Tab filter
      if (activeTab === "testimonials" && item.rating < 4) return false;
      if (activeTab === "videos" && item.source !== "Event On-Site") return false;
      if (activeTab === "google" && item.source !== "Google Reviews") return false;

      // Text search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          item.name.toLowerCase().includes(q) ||
          item.organisation.toLowerCase().includes(q) ||
          item.comment.toLowerCase().includes(q) ||
          (item.email && item.email.toLowerCase().includes(q)) ||
          item.code.toLowerCase().includes(q);
        if (!matches) return false;
      }

      // Type dropdown filter
      if (typeFilter !== "All Types" && item.type !== typeFilter) {
        return false;
      }

      // Rating dropdown filter
      if (ratingFilter !== "All Ratings") {
        const starNum = parseInt(ratingFilter[0], 10);
        if (!isNaN(starNum) && item.rating !== starNum) {
          return false;
        }
      }

      // Status dropdown filter
      if (statusFilter !== "All Status" && item.status !== statusFilter) {
        return false;
      }

      // Event dropdown filter
      if (eventFilter !== "All Events" && item.event && item.event !== eventFilter) {
        return false;
      }

      // Date filter (Presets & Custom Date Picker)
      if (customDate) {
        const target = parseIsoDate(customDate);
        const itemD = parseItemDate(item.date);
        if (!target || !itemD || !isSameDay(target, itemD)) {
          return false;
        }
      } else if (datePreset) {
        const itemD = parseItemDate(item.date);
        if (!itemD) return false;
        const itemDay = new Date(itemD.year, itemD.month, itemD.day).getTime();
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
        const DAY = 24 * 60 * 60 * 1000;
        if (datePreset === "today" && itemDay !== today) return false;
        if (datePreset === "yesterday" && itemDay !== today - DAY) return false;
        if (datePreset === "last7" && (itemDay > today || itemDay < today - 6 * DAY)) return false;
        if (datePreset === "month" && (itemD.year !== now.getFullYear() || itemD.month !== now.getMonth())) return false;
      }

      return true;
    });
  }, [
    feedbackList,
    activeTab,
    searchQuery,
    typeFilter,
    ratingFilter,
    statusFilter,
    eventFilter,
    datePreset,
    customDate,
  ]);

  // Paginated Rows
  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, currentPage, pageSize]);

  // Select all handler
  const isAllSelected = paginatedRows.length > 0 && paginatedRows.every((item) => selectedIds.includes(item.id));
  const toggleSelectAll = () => {
    if (isAllSelected) {
      setSelectedIds([]);
    } else {
      const pageIds = paginatedRows.map((item) => item.id);
      setSelectedIds(Array.from(new Set([...selectedIds, ...pageIds])));
    }
  };

  const toggleSelectItem = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Reset all filters
  const handleResetFilters = () => {
    setSearchQuery("");
    setTypeFilter("All Types");
    setRatingFilter("All Ratings");
    setStatusFilter("All Status");
    setEventFilter("All Events");
    setDatePreset("");
    setCustomDate("");
    setIsDatePickerOpen(false);
    setCurrentPage(1);
    showInfo("Filters reset to default.");
  };

  // The server's copy of a saved row replaces the one on screen
  const applySaved = (saved: Review) =>
    setFeedbackList((prev) => prev.map((item) => (item.id === saved._id ? toFeedbackItem(saved) : item)));

  const failure = (err: unknown, fallback: string) => showError(err instanceof Error && err.message ? err.message : fallback);

  // Status Change directly on table row
  const handleStatusChange = async (id: string, newStatus: FeedbackStatus) => {
    try {
      applySaved(await reviewsApi.update(id, { status: newStatus }));
      showSuccess(`Status changed to ${newStatus}`);
    } catch (err) {
      failure(err, "Could not change the status.");
    }
  };

  // Open Create Modal
  const handleOpenCreate = () => {
    setFormData({
      name: "",
      organisation: "",
      email: "",
      type: "Visitor",
      rating: 5,
      title: "",
      comment: "",
      status: "Published",
      source: "Website Form",
      event: "",
    });
    setIsAddModalOpen(true);
  };

  // Save new feedback
  const handleSaveCreate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!formData.name?.trim() || !formData.comment?.trim()) {
      showError("Please enter name and feedback comment.");
      return;
    }
    setSaving(true);
    try {
      const saved = await reviewsApi.create({
        name: formData.name.trim(),
        organisation: formData.organisation?.trim() || "Individual",
        email: formData.email?.trim() || "",
        type: (formData.type as FeedbackType) || "Visitor",
        rating: formData.rating || 5,
        title: formData.title?.trim() || "",
        comment: formData.comment.trim(),
        status: (formData.status as FeedbackStatus) || "Published",
        source: (formData.source as FeedbackSource) || "Website Form",
        event: formData.event?.trim() || "",
      });
      setFeedbackList((prev) => [toFeedbackItem(saved), ...prev]);
      setIsAddModalOpen(false);
      showSuccess("New feedback added successfully!");
    } catch (err) {
      failure(err, "Could not add the feedback.");
    } finally {
      setSaving(false);
    }
  };

  // Open Edit Modal
  const handleOpenEdit = (item: FeedbackItem) => {
    setActiveItem(item);
    setFormData({ ...item });
    setIsEditModalOpen(true);
  };

  // Save Edit
  const handleSaveEdit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!activeItem) return;
    if (!formData.name?.trim() || !formData.comment?.trim()) {
      showError("Please enter name and feedback comment.");
      return;
    }
    setSaving(true);
    try {
      applySaved(
        await reviewsApi.update(activeItem.id, {
          name: formData.name.trim(),
          organisation: formData.organisation?.trim() || "Individual",
          email: formData.email?.trim() || "",
          type: (formData.type as FeedbackType) || activeItem.type,
          rating: formData.rating || activeItem.rating,
          title: formData.title?.trim() || "",
          comment: formData.comment.trim(),
          status: (formData.status as FeedbackStatus) || activeItem.status,
          source: (formData.source as FeedbackSource) || activeItem.source,
        })
      );
      setIsEditModalOpen(false);
      showSuccess("Feedback updated successfully!");
    } catch (err) {
      failure(err, "Could not save the changes.");
    } finally {
      setSaving(false);
    }
  };

  // Delete Feedback
  const handleDelete = (item: FeedbackItem) => {
    Swal.fire({
      title: "Delete Feedback?",
      text: `Are you sure you want to delete feedback from ${item.name}? This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, delete",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (!result.isConfirmed) return;
      try {
        await reviewsApi.remove(item.id);
        setFeedbackList((prev) => prev.filter((i) => i.id !== item.id));
        setSelectedIds((prev) => prev.filter((id) => id !== item.id));
        if (activeItem?.id === item.id) {
          setActiveItem(null);
          setIsDrawerOpen(false);
        }
        showSuccess(`Feedback ${item.code} deleted.`);
      } catch (err) {
        failure(err, "Could not delete the feedback.");
      }
    });
  };

  // Export dataset as CSV
  const handleExport = () => {
    const headers = ["ID", "Name", "Organisation", "Email", "Type", "Rating", "Status", "Date", "Time", "Source", "Comment"];
    const rows = filteredRows.map((item) => [
      item.code,
      item.name,
      item.organisation,
      item.email || "",
      item.type,
      item.rating,
      item.status,
      item.date,
      item.time,
      item.source,
      item.comment,
    ]);
    downloadCsv(`feedback_reviews_export_${new Date().toISOString().split("T")[0]}.csv`, [headers, ...rows], {
      title: "Namo Gange Trust — Feedback & Reviews",
    });

    showSuccess(`Exported ${filteredRows.length} feedback records to CSV.`);
  };

  // Helper for badge colors
  const getTypeBadgeClass = (type: FeedbackType) => {
    switch (type) {
      case "Visitor":
        return "bg-[#eff6ff] text-[#2563eb] border border-[#bfdbfe]";
      case "Exhibitor":
        return "bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]";
      case "Buyer":
        return "bg-[#f5f3ff] text-[#7c3aed] border border-[#ddd6fe]";
      case "Speaker":
        return "bg-[#eef2ff] text-[#4f46e5] border border-[#c7d2fe]";
      case "Partner":
        return "bg-[#fff7ed] text-[#ea580c] border border-[#fed7aa]";
      default:
        return "bg-slate-100 text-slate-700 border border-slate-200";
    }
  };

  const getStatusBadgeClass = (status: FeedbackStatus) => {
    switch (status) {
      case "Published":
        return "bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]";
      case "Pending":
        return "bg-[#fffbeb] text-[#d97706] border border-[#fde68a]";
      case "Follow Up":
        return "bg-[#fff1f2] text-[#e11d48] border border-[#fecdd3]";
      case "Draft":
        return "bg-[#f1f5f9] text-[#64748b] border border-[#cbd5e1]";
      default:
        return "bg-slate-100 text-slate-700";
    }
  };

  // Render 5 stars helper
  const renderStars = (rating: number, size = 10) => {
    return (
      <div className="flex items-center gap-[1.5px]">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            style={{ width: `${size}px`, height: `${size}px` }}
            className={`${
              star <= rating
                ? "text-[#f59e0b] fill-[#f59e0b]"
                : "text-[#e2e8f0] fill-[#f1f5f9]"
            }`}
          />
        ))}
      </div>
    );
  };

  // Right card box-shadow matching Exhibitor List exact CSS
  const exhibitorCardShadow = {
    boxShadow: "rgba(0, 0, 0, 0.05) 0px 0px 0px 1px, rgb(209, 213, 219) 0px 0px 0px 1px inset",
  };

  // Metric card box shadow
  const metricCardShadow = {
    boxShadow: "rgba(0, 0, 0, 0.02) 0px 1px 3px 0px, rgba(27, 31, 35, 0.15) 0px 0px 0px 1px",
  };

  return (
    <main
      className={`${typography.pages} h-full min-h-0 w-full overflow-y-auto overflow-x-hidden bg-[#fffefb] px-[18px] py-[14px] text-[#142347] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300`}
    >
      <div className="min-h-full w-full">
        {/* TOP HEADING — Matching Exhibitor List Style */}
        <div className="mb-[16px] flex shrink-0 items-center justify-between border-b-[2px] border-[#293681] pb-[8px]">
          <div>
            <h1
              className="text-[19px] font-bold leading-[1.15] tracking-[-0.018em] text-[#0b2a6b]"
              style={{ color: "#0b2a6b" }}
            >
              Feedback & Reviews
            </h1>
            <p className="mt-0.5 text-[9px] font-medium text-[#6c7587]">
              Manage visitor, exhibitor and partner feedback, reviews and testimonials.
            </p>
          </div>

          <div className="flex items-center gap-[10px]">
            {/* 1. EXPORT BUTTON (Matching View on Website Style: Peach #fff7ed bg, #fed7aa border, #ea580c text) */}
            <button
              type="button"
              onClick={handleExport}
              className="flex h-[30px] items-center justify-center gap-[5px] rounded-[6px] border border-[#fed7aa] bg-[#fff7ed] px-[14px] text-[8.5px] font-semibold text-[#ea580c] transition hover:bg-[#ffedd5] shadow-sm active:scale-95 cursor-pointer"
            >
              <Download className="h-[12px] w-[12px] text-[#ea580c]" strokeWidth={1.7} />
              Export
            </button>

            {/* 2. FILTERS BUTTON (Matching Add Category & Year Style: Blue #006199 bg, White text) */}
            <button
              type="button"
              onClick={handleResetFilters}
              title="Reset all search & filter terms"
              className="flex h-[30px] items-center justify-center gap-[5px] rounded-[6px] bg-[#006199] px-[14px] text-[8.5px] font-semibold text-white shadow-sm transition hover:bg-[#005180] active:scale-95 cursor-pointer"
              style={{ backgroundColor: "#006199", color: "#ffffff" }}
            >
              <SlidersHorizontal className="h-[12px] w-[12px] text-white" strokeWidth={1.7} />
              Filters
            </button>

            {/* 3. ADD FEEDBACK BUTTON (Matching Upload New Media Style: Maroon #0b2a6b bg, White text, 12px shadow) */}
            <button
              type="button"
              onClick={handleOpenCreate}
              className="flex h-[30px] items-center justify-center gap-[5px] rounded-[6px] bg-[#0b2a6b] px-[14px] text-[8.5px] font-semibold text-white shadow-[0_5px_12px_rgba(75,20,38,0.25)] transition hover:bg-[#3a0f1d] active:scale-95 cursor-pointer"
              style={{ backgroundColor: "#0b2a6b", color: "#ffffff" }}
            >
              <Plus className="h-[12px] w-[12px] text-white" strokeWidth={1.7} />
              Add Feedback
            </button>
          </div>
        </div>

        {/* TABS NAVIGATION WITH ACTIVE GREEN UNDERLINE */}
        <div className="mb-[14px] flex items-center gap-[28px] border-b border-[#e2e8f0]">
          <button
            type="button"
            onClick={() => {
              setActiveTab("all");
              setCurrentPage(1);
            }}
            className={`relative pb-[9px] text-[10.5px] font-bold transition-all cursor-pointer ${
              activeTab === "all" ? "text-[#0b2a6b]" : "text-[#64748b] hover:text-[#1e293b]"
            }`}
          >
            All Feedback
            {activeTab === "all" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full bg-[#0b2a6b]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("testimonials");
              setCurrentPage(1);
            }}
            className={`relative pb-[9px] text-[10.5px] font-bold transition-all cursor-pointer ${
              activeTab === "testimonials" ? "text-[#0b2a6b]" : "text-[#64748b] hover:text-[#1e293b]"
            }`}
          >
            Testimonials
            {activeTab === "testimonials" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full bg-[#0b2a6b]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("videos");
              setCurrentPage(1);
            }}
            className={`relative pb-[9px] text-[10.5px] font-bold transition-all cursor-pointer ${
              activeTab === "videos" ? "text-[#0b2a6b]" : "text-[#64748b] hover:text-[#1e293b]"
            }`}
          >
            Video Stories
            {activeTab === "videos" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full bg-[#0b2a6b]" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("google");
              setCurrentPage(1);
            }}
            className={`relative pb-[9px] text-[10.5px] font-bold transition-all cursor-pointer ${
              activeTab === "google" ? "text-[#0b2a6b]" : "text-[#64748b] hover:text-[#1e293b]"
            }`}
          >
            Google Reviews
            {activeTab === "google" && (
              <span className="absolute bottom-0 left-0 right-0 h-[2.5px] rounded-t-full bg-[#0b2a6b]" />
            )}
          </button>
        </div>

        {/* METRIC STATS CARDS (Matching Exhibitor List Style) */}
        <div className="mt-[12px] grid grid-cols-2 gap-2 md:grid-cols-3 xl:grid-cols-6">
          {statCards.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="relative flex h-[98px] flex-col overflow-hidden rounded-[11px] border border-[#e5e7e6] bg-white p-2 !pb-5.5 transition-all hover:translate-y-[-1px]"
                style={{
                  background: item.gradient,
                  borderColor: item.borderColor || undefined,
                  boxShadow:
                    "rgba(0, 0, 0, 0.02) 0px 1px 3px 0px, rgba(27, 31, 35, 0.15) 0px 0px 0px 1px",
                }}
              >
                <div className="flex items-start gap-1.5">
                  <div
                    className={`grid h-[30px] w-[30px] shrink-0 place-items-center rounded-full ring-1 bg-white/80 shadow-xs ${
                      toneClass[item.tone as keyof typeof toneClass]
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p
                      className="truncate text-[8.5px] !font-semibold tracking-[0.01em] text-slate-900"
                      style={{
                        fontWeight: 600,
                        color: "#0f172a",
                      }}
                    >
                      {item.title}
                    </p>

                    <div className="mt-1.5 flex items-end justify-between">
                      <div className="flex items-end gap-1">
                        <span
                          className="text-[21px] !font-semibold leading-none tracking-[-0.04em]"
                          style={{
                            color: item.numColor,
                            fontWeight: 600,
                          }}
                        >
                          <AnimatedCounter value={item.value} />
                        </span>

                        {item.suffix && (
                          <span className="mb-0.5 text-[9.5px] font-bold text-[#64748b]">
                            {item.suffix}
                          </span>
                        )}
                      </div>

                      {/* Micro trend indicator */}
                      <span
                        className={`mb-0.5 text-[7.5px] font-bold flex items-center gap-0.5 ${
                          item.trend.startsWith("↓")
                            ? "text-[#dc2626]"
                            : "text-[#16a34a]"
                        }`}
                      >
                        {item.trend.split(" ")[0]} {item.trend.split(" ")[1]}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  onClick={item.onClick}
                  className="absolute bottom-1 left-2 right-2 flex cursor-pointer items-center justify-center gap-1 text-[8px] font-semibold text-[#293957] transition hover:text-blue-600"
                >
                  {item.footer}
                  <ArrowRight className="h-3 w-3" />
                </div>
              </div>
            );
          })}
        </div>

        {/* SEARCH & FILTERS CONTROLS BAR */}
        <div className="mt-[14px] flex flex-wrap items-center gap-[10px]">
          {/* Search by name, company, email or keywords */}
          <label className="relative min-w-[240px] flex-1">
            <Search className="absolute left-[12px] top-1/2 h-[14px] w-[14px] -translate-y-1/2 text-[#8b95a7]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by name, company, email or keywords..."
              className="h-[36px] w-full rounded-[6px] border border-[#dfe4e8] bg-white pl-[34px] pr-[14px] text-[10px] font-medium text-[#273655] outline-none placeholder:text-[#8b95a7] focus:border-[#0b2a6b]"
            />
          </label>

          {/* All Types */}
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-[36px] min-w-[110px] rounded-[6px] border border-[#dfe4e8] bg-white px-[10px] text-[9.5px] font-semibold text-[#2a3855] outline-none cursor-pointer hover:border-slate-300"
          >
            <option>All Types</option>
            <option>Visitor</option>
            <option>Exhibitor</option>
            <option>Buyer</option>
            <option>Speaker</option>
            <option>Partner</option>
          </select>

          {/* All Ratings */}
          <select
            value={ratingFilter}
            onChange={(e) => {
              setRatingFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-[36px] min-w-[110px] rounded-[6px] border border-[#dfe4e8] bg-white px-[10px] text-[9.5px] font-semibold text-[#2a3855] outline-none cursor-pointer hover:border-slate-300"
          >
            <option>All Ratings</option>
            <option>5 Star</option>
            <option>4 Star</option>
            <option>3 Star</option>
            <option>2 Star</option>
            <option>1 Star</option>
          </select>

          {/* All Status */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-[36px] min-w-[110px] rounded-[6px] border border-[#dfe4e8] bg-white px-[10px] text-[9.5px] font-semibold text-[#2a3855] outline-none cursor-pointer hover:border-slate-300"
          >
            <option>All Status</option>
            <option>Published</option>
            <option>Pending</option>
            <option>Follow Up</option>
          </select>

          {/* All Events */}
          <select
            value={eventFilter}
            onChange={(e) => {
              setEventFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="h-[36px] min-w-[110px] rounded-[6px] border border-[#dfe4e8] bg-white px-[10px] text-[9.5px] font-semibold text-[#2a3855] outline-none cursor-pointer hover:border-slate-300"
          >
            <option>All Events</option>
            {Array.from(new Set(feedbackList.map((item) => item.event).filter((event): event is string => !!event))).map((event) => (
              <option key={event}>{event}</option>
            ))}
          </select>

          {/* Choose Date with Custom Date Picker & Presets */}
          <div className="relative" ref={datePickerRef}>
            <button
              type="button"
              onClick={() => setIsDatePickerOpen(!isDatePickerOpen)}
              className={`flex h-[36px] items-center gap-2 rounded-[6px] border px-[12px] text-[9.5px] font-semibold transition cursor-pointer ${
                customDate || datePreset
                  ? "border-[#0b2a6b] bg-[#f0fdf4] text-[#0b2a6b] shadow-xs"
                  : "border-[#dfe4e8] bg-white text-[#2a3855] hover:border-slate-300"
              }`}
            >
              <Calendar
                className={`h-[13px] w-[13px] shrink-0 ${
                  customDate || datePreset ? "text-[#0b2a6b]" : "text-[#64748b]"
                }`}
              />
              <span className="whitespace-nowrap">{getDateFilterLabel()}</span>
              {customDate || datePreset ? (
                <span
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClearDate();
                  }}
                  title="Clear date filter"
                  className="ml-1 flex h-4 w-4 items-center justify-center rounded-full hover:bg-emerald-200/60 text-[#0b2a6b]"
                >
                  <X className="h-3 w-3" />
                </span>
              ) : (
                <ChevronDown className="h-3 w-3 text-[#64748b] opacity-60 ml-0.5" />
              )}
            </button>

            {/* POPOVER DROPDOWN FOR DATE SELECTION */}
            {isDatePickerOpen && (
              <div className="absolute left-0 top-[calc(100%+4px)] z-50 w-[240px] rounded-[8px] border border-[#d1d5db] bg-white p-3 shadow-xl animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <span className="text-[10px] font-bold text-[#19274a]">Choose Date</span>
                  {(customDate || datePreset) && (
                    <button
                      type="button"
                      onClick={handleClearDate}
                      className="text-[8px] font-semibold text-red-600 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* QUICK PRESETS */}
                <div className="mt-2 space-y-1">
                  {[
                    { label: "All Dates", value: "" },
                    { label: "Today", value: "today" },
                    { label: "Yesterday", value: "yesterday" },
                    { label: "Last 7 Days", value: "last7" },
                    { label: "This Month", value: "month" },
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => {
                        setDatePreset(preset.value);
                        setCustomDate("");
                        setIsDatePickerOpen(false);
                        setCurrentPage(1);
                      }}
                      className={`flex w-full items-center justify-between rounded-[4px] px-2 py-1.5 text-[9px] font-semibold transition cursor-pointer ${
                        datePreset === preset.value && !customDate
                          ? "bg-[#0b2a6b] text-white"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span>{preset.label}</span>
                      {datePreset === preset.value && !customDate && <Check className="h-3 w-3" />}
                    </button>
                  ))}
                </div>

                {/* CUSTOM DATE PICKER */}
                <div className="mt-3 border-t border-slate-100 pt-2.5">
                  <label className="block text-[8px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Select Custom Date
                  </label>
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => {
                      setCustomDate(e.target.value);
                      setDatePreset("custom");
                      setCurrentPage(1);
                    }}
                    className="h-[32px] w-full rounded-[5px] border border-slate-300 bg-slate-50/50 px-2 text-[9.5px] font-semibold text-slate-800 outline-none focus:border-[#0b2a6b] focus:bg-white cursor-pointer"
                  />
                </div>

                <div className="mt-3 flex items-center justify-end gap-1.5 border-t border-slate-100 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsDatePickerOpen(false)}
                    className="rounded-[4px] bg-[#0b2a6b] px-3 py-1 text-[8.5px] font-bold text-white shadow-xs hover:bg-[#064e2b] cursor-pointer"
                  >
                    Apply Filter
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Reset button */}
          <button
            type="button"
            onClick={handleResetFilters}
            className="flex h-[36px] items-center justify-center gap-1.5 rounded-[6px] border border-[#fecaca] bg-[#fef2f2] px-[14px] text-[9.5px] font-semibold text-[#dc2626] transition hover:bg-[#fee2e2] hover:border-[#fca5a5] active:scale-95 shadow-xs cursor-pointer"
          >
            <RotateCcw className="h-[12px] w-[12px] text-[#dc2626]" />
            Reset
          </button>
        </div>

        {/* MAIN SPLIT CONTENT */}
        <section className="mt-[14px] grid items-start gap-[14px] xl:grid-cols-[minmax(0,1fr)_310px]">
          {/* LEFT COLUMN: TABLE & PAGINATION */}
          <div className="min-w-0 overflow-hidden">
            <div className="overflow-hidden rounded-[8px] border border-[#e4e7eb] bg-white shadow-xs">
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[920px] border-collapse text-left">
                  <thead>
                    <tr className="h-[32px] border-b border-[#e8e5df] bg-[#233D4D]">
                      <th className="w-[42px] rounded-tl-[6px] px-[12px] py-[6px] text-center">
                        <input
                          type="checkbox"
                          className="accent-[#233D4D] cursor-pointer"
                          checked={paginatedRows.length > 0 && selectedIds.length === paginatedRows.length}
                          onChange={toggleSelectAll}
                        />
                      </th>
                      <th className="w-[50px] px-[12px] py-[6px] whitespace-nowrap text-[8.5px] font-bold text-white uppercase tracking-wider">
                        S.No.
                      </th>
                      <th className="px-[12px] py-[6px] text-[8.5px] font-bold text-white uppercase tracking-wider">
                        Name / Organisation
                      </th>
                      <th className="px-[12px] py-[6px] text-[8.5px] font-bold text-white uppercase tracking-wider">
                        Location
                      </th>
                      <th className="px-[12px] py-[6px] text-[8.5px] font-bold text-white uppercase tracking-wider">
                        Rating
                      </th>
                      <th className="px-[12px] py-[6px] text-[8.5px] font-bold text-white uppercase tracking-wider">
                        Feedback
                      </th>
                      <th className="px-[12px] py-[6px] whitespace-nowrap text-[8.5px] font-bold text-white uppercase tracking-wider">
                        Updated By
                      </th>
                      <th className="px-[12px] py-[6px] text-[8.5px] font-bold text-white uppercase tracking-wider">
                        Status
                      </th>
                      <th className="rounded-tr-[6px] px-[12px] py-[6px] text-right text-[8.5px] font-bold text-white uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#f0f0ec]">
                    {paginatedRows.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-12 text-center text-xs font-medium text-slate-500">
                          {loading
                            ? "Loading feedback..."
                            : loadError
                            ? loadError
                            : feedbackList.length === 0
                            ? "No feedback yet. Use \"Add New Feedback\" to record the first one."
                            : "No feedback entries match your filter criteria."}
                        </td>
                      </tr>
                    ) : (
                      paginatedRows.map((item, index) => {
                        const isCurrent = selectedId === item.id;
                        const serialNumber = (currentPage - 1) * pageSize + index + 1;

                        return (
                          <tr
                            key={item.id}
                            onClick={() => {
                              setSelectedId(item.id);
                              setActiveItem(item);
                              setIsDrawerOpen(true);
                            }}
                            className={`transition hover:bg-slate-50/80 cursor-pointer ${
                              isCurrent ? "bg-[#f4faf6]" : ""
                            }`}
                          >
                            <td className="px-[12px] py-[8px] text-center">
                              <input
                                type="checkbox"
                                className="accent-[#233D4D] cursor-pointer"
                                checked={selectedIds.includes(item.id)}
                                onClick={(e) => e.stopPropagation()}
                                onChange={() => toggleSelectItem(item.id)}
                              />
                            </td>

                            <td className="px-[12px] py-[8px] whitespace-nowrap">
                              <span className="text-[8.5px] font-semibold text-[#293681]">
                                {serialNumber}
                              </span>
                            </td>

                            <td
                              className="px-[12px] py-[8px] cursor-pointer"
                              onClick={() => {
                                setActiveItem(item);
                                setSelectedId(item.id);
                                setIsDrawerOpen(true);
                              }}
                              title="Click to open Side Drawer"
                            >
                              <div className="flex items-center gap-[10px] min-w-[200px] group">
                                <InitialsBadge
                                  name={item.name}
                                  color={item.color}
                                  logo={item.logo}
                                  size={32}
                                  textSize={10.5}
                                />
                                <div className="min-w-0 flex-1">
                                  <p
                                    className="text-[10.5px] font-bold truncate group-hover:underline group-hover:text-[#006199] transition-colors"
                                    style={{ color: item.color || "#19274a" }}
                                  >
                                    {item.name}
                                  </p>
                                  <p className="text-[8px] font-semibold text-[#0b2a6b] truncate">
                                    {item.organisation}
                                  </p>
                                </div>
                              </div>
                            </td>

                            {/* LOCATION COLUMN */}
                            <td className="px-[12px] py-[8px] whitespace-nowrap">
                              <div className="flex flex-col">
                                <div className="flex items-center gap-1 text-[9px] font-bold text-[#0f766e]">
                                  <MapPin className="h-3 w-3 text-[#d26019] shrink-0" />
                                  <span>{item.location || "—"}</span>
                                </div>
                                <span className="text-[7.5px] font-semibold text-[#64748b] pl-4">
                                  {item.type}
                                </span>
                              </div>
                            </td>

                            {/* RATING */}
                            <td className="px-[12px] py-[8px] whitespace-nowrap">
                              <div className="flex items-center gap-[6px]">
                                <RatingStars value={item.rating} size={11} />
                                <span className="text-[8.5px] font-bold text-[#b45309]">
                                  {item.rating.toFixed(1)}
                                </span>
                              </div>
                            </td>

                            {/* FEEDBACK / TITLE */}
                            <td className="px-[12px] py-[8px] max-w-[200px]">
                              <p className="line-clamp-1 text-[8.5px] font-medium text-[#475569] italic" title={item.comment}>
                                &quot;{item.title || item.comment}&quot;
                              </p>
                            </td>

                            {/* UPDATED BY COLUMN */}
                            <td className="px-[12px] py-[8px] whitespace-nowrap">
                              <div className="flex flex-col items-start leading-tight">
                                <span className="text-[9px] font-bold text-[#dc2626] whitespace-nowrap">
                                  {item.author || "—"}
                                </span>
                                <span className="text-[8px] font-medium mt-0.5 whitespace-nowrap">
                                  <span className="text-[#010736] font-semibold">{item.date}</span>,{" "}
                                  <span className="text-[#0b2a6b] font-semibold">{item.time}</span>
                                </span>
                              </div>
                            </td>

                            {/* STATUS DROPDOWN */}
                            <td className="px-[12px] py-[8px]">
                              <select
                                key={`${item.id}-${item.status}`}
                                value={item.status}
                                onClick={(e) => e.stopPropagation()}
                                onChange={(e) => {
                                  handleStatusChange(item.id, e.target.value as FeedbackStatus);
                                }}
                                className={`h-[24px] cursor-pointer appearance-none rounded-[4px] px-[8px] pr-[22px] text-[8px] font-bold outline-none bg-no-repeat bg-[right_6px_center] shadow-xs transition ${
                                  item.status === "Published"
                                    ? "bg-[#e8f5e9] text-[#23714a] border border-[#a5d6a7]"
                                    : item.status === "Pending"
                                    ? "bg-[#fff8e1] text-[#b78103] border border-[#ffe082]"
                                    : item.status === "Follow Up"
                                    ? "bg-[#fff1f2] text-[#c62828] border border-[#fecdd3]"
                                    : "bg-[#ffebee] text-[#c62828] border border-[#ef9a9a]"
                                }`}
                                style={{
                                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
                                }}
                              >
                                <option value="Published" className="bg-white text-[#23714a] font-bold">
                                  Published
                                </option>
                                <option value="Pending" className="bg-white text-[#b78103] font-bold">
                                  Pending
                                </option>
                                <option value="Follow Up" className="bg-white text-[#c62828] font-bold">
                                  Follow Up
                                </option>
                                <option value="Draft" className="bg-white text-[#64748b] font-bold">
                                  Draft
                                </option>
                              </select>
                            </td>

                            {/* ACTIONS */}
                            <td className="px-[12px] py-[8px] text-right">
                              <div className="flex items-center justify-end gap-1.5">
                                {/* View */}
                                <button
                                  type="button"
                                  title="View in Side Drawer"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedId(item.id);
                                    setActiveItem(item);
                                    setIsDrawerOpen(true);
                                  }}
                                  className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] bg-orange-500/10 text-orange-600 backdrop-blur-md border border-orange-400/30 shadow-[0_2px_6px_rgba(249,115,22,0.12)] transition-all hover:bg-orange-500/20 hover:border-orange-400/50 hover:shadow-[0_3px_10px_rgba(249,115,22,0.25)] hover:scale-105 active:scale-95 cursor-pointer"
                                >
                                  <Eye className="h-[12px] w-[12px] text-orange-600" />
                                </button>

                                {/* Edit */}
                                <button
                                  type="button"
                                  title="Edit Feedback"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenEdit(item);
                                  }}
                                  className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] bg-blue-500/10 text-blue-600 backdrop-blur-md border border-blue-400/30 shadow-[0_2px_6px_rgba(37,99,235,0.12)] transition-all hover:bg-blue-500/20 hover:border-blue-400/50 hover:shadow-[0_3px_10px_rgba(37,99,235,0.25)] hover:scale-105 active:scale-95 cursor-pointer"
                                >
                                  <Pencil className="h-[12px] w-[12px] text-blue-600" />
                                </button>

                                {/* Delete */}
                                <button
                                  type="button"
                                  title="Delete Feedback"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDelete(item);
                                  }}
                                  className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] bg-red-500/10 text-red-600 backdrop-blur-md border border-red-400/30 shadow-[0_2px_6px_rgba(220,38,38,0.12)] transition-all hover:bg-red-500/20 hover:border-red-400/50 hover:shadow-[0_3px_10px_rgba(220,38,38,0.25)] hover:scale-105 active:scale-95 cursor-pointer"
                                >
                                  <Trash2 className="h-[12px] w-[12px] text-red-600" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* Table Footer Stats & Pagination */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8e5df] bg-[#fafafa] px-[12px] py-[6px] text-[8px]">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-[#2563eb]">
                    Total Feedback: <strong className="font-bold text-[#1d4ed8]">{filteredRows.length}</strong>
                  </span>
                  <span className="text-[7.5px] text-[#8a92a0]">
                    (Showing {(currentPage - 1) * pageSize + 1}–{Math.min(currentPage * pageSize, filteredRows.length)} of {filteredRows.length})
                  </span>
                </div>

                <div className="flex items-center gap-[4px]">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    className="flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border border-[#d8dce2] bg-white text-[#334155] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                    title="Previous Page"
                  >
                    <ChevronLeft className="h-3 w-3" />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => setCurrentPage(pageNum)}
                      className={`flex h-[22px] min-w-[22px] px-1.5 items-center justify-center rounded-[4px] border text-[8px] font-bold transition cursor-pointer ${
                        currentPage === pageNum
                          ? "border-[#233D4D] bg-[#233D4D] text-white shadow-xs"
                          : "border-[#d8dce2] bg-white text-[#334155] hover:bg-slate-50"
                      }`}
                    >
                      {pageNum}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    className="flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border border-[#d8dce2] bg-white text-[#334155] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30 cursor-pointer"
                    title="Next Page"
                  >
                    <ChevronRight className="h-3 w-3" />
                  </button>

                  <select
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="ml-2 h-[22px] rounded-[4px] border border-[#d8dce2] bg-white px-[6px] text-[8px] font-semibold text-[#334155] outline-none cursor-pointer"
                  >
                    <option value={10}>10 / page</option>
                    <option value={15}>15 / page</option>
                    <option value={20}>20 / page</option>
                    <option value={50}>50 / page</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT SIDEBAR: METRICS & WIDGETS */}
          <aside className="space-y-[12px]">
            {/* WIDGET 1: RATING DISTRIBUTION */}
            <section
              className="rounded-[6px] bg-white p-[14px]"
              style={exhibitorCardShadow}
            >
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-[11px] font-bold text-[#0f172a]">
                  Rating Distribution
                </h3>
                <button
                  type="button"
                  onClick={() => showInfo("Generating comprehensive ratings report...")}
                  className="flex items-center gap-1 text-[8px] font-semibold text-[#059669] hover:underline cursor-pointer"
                >
                  View Report →
                </button>
              </div>

              <div className="space-y-1.5">
                {[5, 4, 3, 2, 1].map((stars, index) => {
                  const count = stats.byStars[index];
                  const percent = stats.total ? (count / stats.total) * 100 : 0;
                  const barColor = ["bg-[#10b981]", "bg-[#93c5fd]", "bg-[#fbbf24]", "bg-[#fb923c]", "bg-[#f87171]"][index];
                  return (
                    <div key={stars} className="flex items-center gap-1.5 text-[7px]">
                      <span className="flex w-[42px] items-center gap-1 font-semibold text-[#334155]">
                        <span className={`${stars === 1 ? "text-[#ef4444]" : "text-[#f59e0b]"} text-[6.5px]`}>★</span> {stars} Star
                      </span>
                      <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-[#f1f5f9]">
                        <div className={`h-full rounded-full ${barColor}`} style={{ width: `${percent}%` }} />
                      </div>
                      <span className="w-[56px] text-right font-medium text-[#64748b]">
                        {count} ({percent.toFixed(1)}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* WIDGET 2: FEEDBACK SOURCES (DONUT CHART) */}
            <section
              className="rounded-[6px] bg-white p-[14px]"
              style={exhibitorCardShadow}
            >
              <h3 className="mb-3 text-[11px] font-bold text-[#0f172a]">
                Feedback Sources
              </h3>

              <div className="flex items-center justify-between gap-3">
                {/* SVG DONUT */}
                <div className="relative flex h-[90px] w-[90px] shrink-0 items-center justify-center">
                  <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                    {/* Background track */}
                    <circle cx="18" cy="18" r="14" fill="transparent" stroke="#f1f5f9" strokeWidth="4.5" />
                    {(() => {
                      const colors = ["#10b981", "#3b82f6", "#06b6d4", "#f97316", "#f43f5e"];
                      const circumference = 88;
                      let offset = 0;
                      return stats.sources.map((count, index) => {
                        const length = stats.total ? (count / stats.total) * circumference : 0;
                        const circle = (
                          <circle
                            key={index}
                            cx="18"
                            cy="18"
                            r="14"
                            fill="transparent"
                            stroke={colors[index]}
                            strokeWidth="4.5"
                            strokeDasharray={`${length} ${circumference}`}
                            strokeDashoffset={-offset}
                          />
                        );
                        offset += length;
                        return circle;
                      });
                    })()}
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                    <span className="text-[14px] font-extrabold leading-none text-[#0f172a]">
                      {stats.total}
                    </span>
                    <span className="text-[7.5px] font-medium text-[#64748b]">Total</span>
                  </div>
                </div>

                {/* LEGEND LIST */}
                <div className="flex-1 space-y-1.5 text-[8px]">
                  {(["Website Form", "Event On-Site", "Google Reviews", "Email", "Others"] as const).map((label, index) => {
                    const count = stats.sources[index];
                    const percent = stats.total ? (count / stats.total) * 100 : 0;
                    const dot = ["bg-[#10b981]", "bg-[#3b82f6]", "bg-[#06b6d4]", "bg-[#f97316]", "bg-[#f43f5e]"][index];
                    return (
                      <div key={label} className="flex items-center justify-between">
                        <span className="flex items-center gap-1.5 font-medium text-[#334155]">
                          <span className={`h-[6px] w-[6px] rounded-full ${dot}`} />
                          {label}
                        </span>
                        <span className="font-semibold text-[#64748b]">
                          {count} ({percent.toFixed(1)}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* WIDGET 3: QUICK ACTIONS */}
            <section
              className="rounded-[6px] bg-white p-[14px]"
              style={exhibitorCardShadow}
            >
              <h3 className="mb-2 text-[11px] font-bold text-[#0f172a]">
                Quick Actions
              </h3>

              <div className="divide-y divide-[#f1f5f9]">
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="flex w-full items-center justify-between py-2 text-[8.5px] font-semibold text-black transition hover:text-[#0b2a6b] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Plus className="h-[12px] w-[12px] text-[#0b2a6b]" />
                    Add New Feedback
                  </span>
                  <ArrowRight className="h-[11px] w-[11px] text-slate-400" />
                </button>

                <Link
                  href="/testimonials"
                  className="flex w-full items-center justify-between py-2 text-[8.5px] font-semibold text-black transition hover:text-[#0b2a6b]"
                >
                  <span className="flex items-center gap-2">
                    <MessageSquare className="h-[12px] w-[12px] text-[#2563eb]" />
                    Manage Testimonials
                  </span>
                  <ArrowRight className="h-[11px] w-[11px] text-slate-400" />
                </Link>

                <Link
                  href="/testimonial-videos"
                  className="flex w-full items-center justify-between py-2 text-[8.5px] font-semibold text-black transition hover:text-[#0b2a6b]"
                >
                  <span className="flex items-center gap-2">
                    <Video className="h-[12px] w-[12px] text-[#dc2626]" />
                    Manage Video Stories
                  </span>
                  <ArrowRight className="h-[11px] w-[11px] text-slate-400" />
                </Link>

                <Link
                  href="/google-reviews"
                  className="flex w-full items-center justify-between py-2 text-[8.5px] font-semibold text-black transition hover:text-[#0b2a6b]"
                >
                  <span className="flex items-center gap-2">
                    <Star className="h-[12px] w-[12px] text-[#f59e0b]" />
                    Sync Google Reviews
                  </span>
                  <ArrowRight className="h-[11px] w-[11px] text-slate-400" />
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter("Follow Up");
                    showInfo("Filtered entries requiring follow up.");
                  }}
                  className="flex w-full items-center justify-between py-2 text-[8.5px] font-semibold text-black transition hover:text-[#0b2a6b] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Clock className="h-[12px] w-[12px] text-[#ea580c]" />
                    Follow-up Reminders
                  </span>
                  <ArrowRight className="h-[11px] w-[11px] text-slate-400" />
                </button>

                <button
                  type="button"
                  onClick={handleExport}
                  className="flex w-full items-center justify-between py-2 text-[8.5px] font-semibold text-black transition hover:text-[#0b2a6b] cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <Download className="h-[12px] w-[12px] text-[#059669]" />
                    Export Reports
                  </span>
                  <ArrowRight className="h-[11px] w-[11px] text-slate-400" />
                </button>
              </div>
            </section>

            {/* WIDGET 4: NEED HELP? */}
            <section
              className="rounded-[6px] border border-[#bbf7d0] bg-[#f0fdf4] p-[14px]"
              style={exhibitorCardShadow}
            >
              <div className="flex items-start gap-2.5">
                <div className="grid h-[32px] w-[32px] shrink-0 place-items-center rounded-full bg-[#15803d] text-white">
                  <Headphones className="h-[16px] w-[16px]" />
                </div>
                <div>
                  <h4 className="text-[10.5px] font-bold text-[#081c4e]">
                    Need Help?
                  </h4>
                  <p className="text-[8px] font-medium text-[#166534]">
                    For any assistance, contact our team.
                  </p>
                </div>
              </div>

              <div className="mt-3 space-y-1.5 text-[8.5px]">
                <a
                  href="tel:+919220147229"
                  className="flex items-center gap-2 font-semibold text-[#15803d] transition hover:underline"
                >
                  <Phone className="h-[12px] w-[12px]" />
                  +91 92201 47229
                </a>
                <a
                  href="mailto:support@namogange.in"
                  className="flex items-center gap-2 font-semibold text-[#15803d] transition hover:underline"
                >
                  <Mail className="h-[12px] w-[12px]" />
                  support@namogange.in
                </a>
              </div>
            </section>
          </aside>
        </section>

        {/* BOTTOM FOOTER CREDITS MATCHING THE SCREENSHOT */}
        <footer className="mt-8 flex flex-wrap items-center justify-between border-t border-[#e2e8f0] pt-4 text-[8px] text-[#64748b]">
          <div className="flex items-center gap-2">
            <span className="text-[#ea580c] font-bold">⊙</span>
            <span>Together, we serve people, planet and the sacred Ganga.</span>
            <span className="font-semibold text-slate-700">© {new Date().getFullYear()} Namo Gange Trust. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-medium text-slate-600">An Initiative of Namo Gange Trust</span>
            <Link href="#" className="hover:underline">Privacy Policy</Link>
            <Link href="#" className="hover:underline">Terms & Conditions</Link>
            <Link href="#" className="hover:underline">Support</Link>
          </div>
        </footer>
      </div>

      {/* MODAL 1: ADD NEW FEEDBACK (Matching New Staff Account Modal Design) */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add New Feedback"
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-red-600 transition-all hover:bg-red-100 active:scale-95 cursor-pointer"
              style={{ background: "#fff1f2", borderRadius: "4px", boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(220,38,38,0.15) 0px 0px 0px 1px" }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleSaveCreate()}
              disabled={saving}
              className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-white transition-all hover:opacity-90 active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: "#16a34a", borderRadius: "4px", boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(22,163,74,0.2) 0px 0px 0px 1px" }}
            >
              {saving ? "Saving..." : "Save Feedback"}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <Input
            label="Full Name"
            required
            value={formData.name || ""}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Dr. Neha Sharma"
          />

          <Input
            label="Organisation / Company"
            value={formData.organisation || ""}
            onChange={(e) => setFormData({ ...formData, organisation: e.target.value })}
            placeholder="e.g. Aarogya Wellness Clinic"
          />

          <Input
            label="Email Address"
            type="email"
            value={formData.email || ""}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="e.g. info@company.com"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="User Type"
              value={formData.type || "Visitor"}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as FeedbackType })}
            >
              <option value="Visitor">Visitor</option>
              <option value="Exhibitor">Exhibitor</option>
              <option value="Buyer">Buyer</option>
              <option value="Speaker">Speaker</option>
              <option value="Partner">Partner</option>
            </Select>

            <Select
              label="Rating (Stars)"
              value={formData.rating || 5}
              onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
            >
              <option value={5}>5 Stars ★★★★★</option>
              <option value={4}>4 Stars ★★★★☆</option>
              <option value={3}>3 Stars ★★★☆☆</option>
              <option value={2}>2 Stars ★★☆☆☆</option>
              <option value={1}>1 Star ★☆☆☆☆</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Status"
              value={formData.status || "Published"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as FeedbackStatus })}
            >
              <option value="Published">Published</option>
              <option value="Pending">Pending</option>
              <option value="Follow Up">Follow Up</option>
              <option value="Draft">Draft</option>
            </Select>

            <Select
              label="Source"
              value={formData.source || "Website Form"}
              onChange={(e) => setFormData({ ...formData, source: e.target.value as FeedbackSource })}
            >
              <option value="Website Form">Website Form</option>
              <option value="Event On-Site">Event On-Site</option>
              <option value="Google Reviews">Google Reviews</option>
              <option value="Email">Email</option>
              <option value="Others">Others</option>
            </Select>
          </div>

          <Input
            label="Feedback Title / One-Liner"
            value={formData.title || ""}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Excellent organisation and stalls ..."
          />

          <Textarea
            label="Full Feedback Comment"
            required
            rows={3}
            value={formData.comment || ""}
            onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
            placeholder="Enter detailed feedback or review text..."
          />
        </div>
      </Modal>

      {/* MODAL 2: EDIT FEEDBACK (Matching New Staff Account Modal Design) */}
      <Modal
        isOpen={isEditModalOpen && Boolean(activeItem)}
        onClose={() => setIsEditModalOpen(false)}
        title={activeItem ? `Edit Feedback (${activeItem.code})` : "Edit Feedback"}
        footer={
          <>
            <button
              type="button"
              onClick={() => setIsEditModalOpen(false)}
              className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-red-600 transition-all hover:bg-red-100 active:scale-95 cursor-pointer"
              style={{ background: "#fff1f2", borderRadius: "4px", boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(220,38,38,0.15) 0px 0px 0px 1px" }}
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => handleSaveEdit()}
              disabled={saving}
              className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-white transition-all hover:opacity-90 active:scale-95 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ background: "#16a34a", borderRadius: "4px", boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(22,163,74,0.2) 0px 0px 0px 1px" }}
            >
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </>
        }
      >
        <div className="space-y-3">
          <Input
            label="Full Name"
            required
            value={formData.name || ""}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Dr. Neha Sharma"
          />

          <Input
            label="Organisation / Company"
            value={formData.organisation || ""}
            onChange={(e) => setFormData({ ...formData, organisation: e.target.value })}
            placeholder="e.g. Aarogya Wellness Clinic"
          />

          <Input
            label="Email Address"
            type="email"
            value={formData.email || ""}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="e.g. info@company.com"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="User Type"
              value={formData.type || "Visitor"}
              onChange={(e) => setFormData({ ...formData, type: e.target.value as FeedbackType })}
            >
              <option value="Visitor">Visitor</option>
              <option value="Exhibitor">Exhibitor</option>
              <option value="Buyer">Buyer</option>
              <option value="Speaker">Speaker</option>
              <option value="Partner">Partner</option>
            </Select>

            <Select
              label="Rating (Stars)"
              value={formData.rating || 5}
              onChange={(e) => setFormData({ ...formData, rating: Number(e.target.value) })}
            >
              <option value={5}>5 Stars ★★★★★</option>
              <option value={4}>4 Stars ★★★★☆</option>
              <option value={3}>3 Stars ★★★☆☆</option>
              <option value={2}>2 Stars ★★☆☆☆</option>
              <option value={1}>1 Star ★☆☆☆☆</option>
            </Select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Select
              label="Status"
              value={formData.status || "Published"}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as FeedbackStatus })}
            >
              <option value="Published">Published</option>
              <option value="Pending">Pending</option>
              <option value="Follow Up">Follow Up</option>
              <option value="Draft">Draft</option>
            </Select>

            <Select
              label="Source"
              value={formData.source || "Website Form"}
              onChange={(e) => setFormData({ ...formData, source: e.target.value as FeedbackSource })}
            >
              <option value="Website Form">Website Form</option>
              <option value="Event On-Site">Event On-Site</option>
              <option value="Google Reviews">Google Reviews</option>
              <option value="Email">Email</option>
              <option value="Others">Others</option>
            </Select>
          </div>

          <Input
            label="Feedback Title / One-Liner"
            value={formData.title || ""}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Excellent organisation and stalls ..."
          />

          <Textarea
            label="Full Feedback Comment"
            required
            rows={3}
            value={formData.comment || ""}
            onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
            placeholder="Enter detailed feedback or review text..."
          />
        </div>
      </Modal>

      {/* ============================================================ */}
      {/* SIDE DRAWER: FEEDBACK DETAILS (Matching media_1789810208982) */}
      {/* ============================================================ */}
      {/* Backdrop overlay */}
      <div
        className={`fixed inset-0 z-50 bg-black/35 backdrop-blur-[1px] transition-opacity duration-300 ${
          isDrawerOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsDrawerOpen(false)}
      />

      {/* Side Drawer Panel */}
      {drawerItem && (
      <aside
        className={`fixed top-0 right-0 z-50 h-full w-full max-w-[400px] sm:max-w-[420px] bg-white shadow-[-12px_0px_40px_rgba(0,0,0,0.18)] border-l border-slate-200 flex flex-col transition-transform duration-300 ease-in-out ${
          isDrawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Top Header Bar */}
        <div className="flex h-[50px] items-center justify-between px-4 sm:px-5 border-b border-[#cbd5e1] shrink-0 bg-white">
          <h2 className="text-[14px] font-bold text-[#1e293b] tracking-[-0.01em]">
            Feedback Details
          </h2>
          <button
            type="button"
            onClick={() => setIsDrawerOpen(false)}
            className="flex h-7 w-7 items-center justify-center rounded-md bg-red-50 text-red-500 border border-red-100 transition hover:bg-red-100 hover:text-red-600 cursor-pointer"
            title="Close Drawer"
          >
            <X className="h-4 w-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 [&::-webkit-scrollbar]:w-[4px] [&::-webkit-scrollbar-thumb]:bg-slate-200 [&::-webkit-scrollbar-thumb]:rounded-full">
          {/* 1. Meta status bar */}
          <div className="flex items-center justify-between px-4 sm:px-5 py-2.5 bg-slate-50/80 text-[8.5px] border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-800 tracking-tight">
                {drawerItem.code}
              </span>
              <span
                className={`inline-flex items-center rounded-[3px] px-1.5 py-0.5 font-semibold text-[8px] ${
                  drawerItem.status === "Published"
                    ? "bg-[#ecfdf5] text-[#059669] border border-[#a7f3d0]"
                    : drawerItem.status === "Pending"
                    ? "bg-[#fffbeb] text-[#d97706] border border-[#fde68a]"
                    : "bg-[#fff1f2] text-[#e11d48] border border-[#fecdd3]"
                }`}
              >
                {drawerItem.status}
              </span>
            </div>
            <span className="font-semibold text-[8px] text-[#2563eb]">
              {drawerItem.date}, {drawerItem.time}
            </span>
          </div>

          {/* 2. User Info Card */}
          <div className="px-4 sm:px-5 pt-3.5 pb-2.5 space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-[#f1f5f9] text-[10px] font-bold text-[#475569] shadow-xs">
                  {drawerItem.name
                    .split(" ")
                    .map((n) => n[0])
                    .filter(Boolean)
                    .slice(0, 2)
                    .join("")
                    .toUpperCase() || "FB"}
                </span>
                <div className="min-w-0">
                  <h3 className="text-[11px] font-bold text-slate-900 leading-tight truncate">
                    {drawerItem.name}
                  </h3>
                  <p className="text-[8.5px] text-slate-500 truncate leading-none mt-0.5">
                    {drawerItem.organisation}
                  </p>
                </div>
              </div>

              <span className="shrink-0 rounded-[3px] border border-[#bfdbfe] bg-[#eff6ff] px-1.5 py-0.2 text-[7.5px] font-semibold text-[#2563eb]">
                {drawerItem.type}
              </span>
            </div>

            {/* Contact Details with Icons */}
            <div className="space-y-0.5 pt-0.5 text-[8px]">
              {drawerItem.email && (
                <div className="flex items-center gap-1.5 truncate text-[#2563eb]">
                  <Mail className="h-2.5 w-2.5 text-[#2563eb] shrink-0" />
                  <span className="truncate font-medium">{drawerItem.email}</span>
                </div>
              )}
              {drawerItem.phone && (
                <div className="flex items-center gap-1.5 text-[#0b2a6b]">
                  <Phone className="h-2.5 w-2.5 text-[#0b2a6b] shrink-0" />
                  <span className="font-medium">{drawerItem.phone}</span>
                </div>
              )}
              {drawerItem.location && (
                <div className="flex items-center gap-1.5 text-[#1D4533]">
                  <MapPin className="h-2.5 w-2.5 text-[#1D4533] shrink-0" />
                  <span className="font-medium">{drawerItem.location}</span>
                </div>
              )}
            </div>
          </div>

          {/* 3. Ratings Breakdown */}
          <div className="px-4 sm:px-5 py-2.5 space-y-1">
            <div className="flex items-center gap-1.5">
              <Notebook className="h-3 w-3 text-[#22396F]" />
              <h4 className="text-[8.5px] font-bold uppercase tracking-wider text-[#22396F]">
                Ratings
              </h4>
            </div>

            <div className="space-y-1 text-[8px]">
              <div className="flex items-center justify-between py-0.2 text-black font-medium">
                <span>Overall Experience</span>
                {renderStars(drawerItem.ratingsBreakdown?.overall ?? drawerItem.rating ?? 5, 9)}
              </div>
              <div className="flex items-center justify-between py-0.2 text-black font-medium">
                <span>Business Networking</span>
                {renderStars(drawerItem.ratingsBreakdown?.networking ?? drawerItem.rating ?? 5, 9)}
              </div>
              <div className="flex items-center justify-between py-0.2 text-black font-medium">
                <span>Quality of Participants</span>
                {renderStars(drawerItem.ratingsBreakdown?.participants ?? (drawerItem.rating > 4 ? 4 : drawerItem.rating), 9)}
              </div>
              <div className="flex items-center justify-between py-0.2 text-black font-medium">
                <span>Event Management</span>
                {renderStars(drawerItem.ratingsBreakdown?.management ?? drawerItem.rating ?? 5, 9)}
              </div>
            </div>
          </div>

          {/* 4. Your Feedback */}
          <div className="px-4 sm:px-5 py-2.5 space-y-1">
            <div className="flex items-center gap-1.5">
              <Quote className="h-2.5 w-2.5 text-[#22396F] fill-[#22396F]" />
              <h4 className="text-[8.5px] font-bold uppercase tracking-wider text-[#22396F]">
                Your Feedback
              </h4>
            </div>
            <p className="rounded-[4px] bg-slate-50/80 p-2 text-[8px] leading-relaxed text-black border border-slate-200/80 italic font-normal">
              &quot;{drawerItem.comment}&quot;
            </p>
          </div>

          {/* 5. Improvement Suggestions */}
          <div className="px-4 sm:px-5 py-2.5 space-y-1">
            <div className="flex items-center gap-1.5">
              <Lightbulb className="h-2.5 w-2.5 text-[#22396F]" />
              <h4 className="text-[8.5px] font-bold uppercase tracking-wider text-[#22396F]">
                Improvement Suggestions
              </h4>
            </div>
            <p className="text-[8px] leading-relaxed text-black font-medium">
              {drawerItem.improvementSuggestions || "No suggestions given."}
            </p>
          </div>

          {/* 6. Media Consent */}
          <div className="px-4 sm:px-5 py-2.5 space-y-1">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-2.5 w-2.5 text-[#22396F]" />
              <h4 className="text-[8.5px] font-bold uppercase tracking-wider text-[#22396F]">
                Media Consent
              </h4>
            </div>
            <p className="flex items-center gap-1.5 text-[8px] text-black font-medium">
              {drawerItem.mediaConsent ? (
                <>
                  <Check className="h-2.5 w-2.5 text-[#22396F] stroke-[2.5]" />
                  <span>Yes, you may feature my feedback.</span>
                </>
              ) : (
                <>
                  <X className="h-2.5 w-2.5 text-slate-400 stroke-[2.5]" />
                  <span>No consent given to feature this feedback.</span>
                </>
              )}
            </p>
          </div>

          {/* 7. Attachments */}
          <div className="px-4 sm:px-5 py-2.5 space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Paperclip className="h-2.5 w-2.5 text-[#123F36]" />
              <h4 className="text-[8.5px] font-bold uppercase tracking-wider text-[#123F36]">
                Attachments
              </h4>
            </div>

            <div className="grid grid-cols-2 gap-1.5">
              {/* Photo */}
              <div className="rounded-[4px] border border-slate-200 bg-white p-1 shadow-2xs hover:border-slate-300 transition">
                <div className="relative flex h-8 w-full items-center justify-center overflow-hidden rounded bg-slate-100">
                  {drawerItem.attachments?.photo ? (
                    <Image
                      width={400}
                      height={240}
                      unoptimized
                      src={drawerItem.attachments.photo}
                      alt="Feedback Photo"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span className="text-[6.5px] text-slate-400">No photo</span>
                  )}
                </div>
                <div className="mt-0.5 leading-none">
                  <span className="block text-[7.5px] font-semibold text-slate-700">Photo</span>
                  <span className="block text-[6.5px] text-slate-400 truncate">
                    {drawerItem.attachments?.photoName || "—"}
                  </span>
                </div>
              </div>

              {/* Logo */}
              <div className="rounded-[4px] border border-slate-200 bg-white p-1 shadow-2xs hover:border-slate-300 transition">
                <div className="relative flex h-8 w-full items-center justify-center overflow-hidden rounded bg-[#f8fafc] border border-slate-100">
                  {drawerItem.attachments?.logo ? (
                    <Image
                      width={400}
                      height={240}
                      unoptimized
                      src={drawerItem.attachments.logo}
                      alt="Logo"
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <span className="text-[6.5px] text-slate-400">No logo</span>
                  )}
                </div>
                <div className="mt-0.5 leading-none">
                  <span className="block text-[7.5px] font-semibold text-slate-700">Logo</span>
                  <span className="block text-[6.5px] text-slate-400 truncate">
                    {drawerItem.attachments?.logoName || "—"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 8. Internal Notes */}
          <div className="px-3.5 py-1.5 space-y-0.5">
            <div className="flex items-center gap-1">
              <FileText className="h-2.5 w-2.5 text-[#16a34a]" />
              <h4 className="text-[8.5px] font-bold uppercase tracking-wider text-slate-700">
                Internal Notes
              </h4>
            </div>
            <p className="rounded-[4px] bg-slate-50/80 p-1.5 text-[8px] leading-relaxed text-slate-600 border border-slate-100">
              {drawerItem.internalNotes || "No notes yet."}
            </p>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex items-center justify-between gap-1.5 border-t border-slate-200 bg-white px-3.5 py-1.5 shrink-0">
          <button
            type="button"
            onClick={() => handleStatusChange(drawerItem.id, "Published")}
            className="flex-1 h-[25px] rounded-[4px] bg-[#15803d] px-2 text-[8.5px] font-semibold text-white transition hover:bg-[#166534] active:scale-95 shadow-xs cursor-pointer whitespace-nowrap"
          >
            Approve & Publish
          </button>

          <button
            type="button"
            onClick={() => handleStatusChange(drawerItem.id, "Follow Up")}
            className="h-[25px] rounded-[4px] border border-slate-300 bg-white px-2 text-[8.5px] font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-95 shadow-xs cursor-pointer whitespace-nowrap"
          >
            Mark for Follow-up
          </button>

          <button
            type="button"
            onClick={() => handleOpenEdit(drawerItem)}
            className="flex h-[25px] items-center gap-1 rounded-[4px] border border-slate-300 bg-white px-2 text-[8.5px] font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-95 shadow-xs cursor-pointer whitespace-nowrap"
          >
            <span>More</span>
            <ChevronDown className="h-3 w-3 text-slate-500" />
          </button>
        </div>
      </aside>
      )}
    </main>
  );
}
