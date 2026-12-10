"use client";
import Image from "next/image";
import { showUploadError } from "@/lib/uploadLimit";
import { uploadApi } from "@/lib/uploadApi";

import { useMemo, useRef, useState, useEffect } from "react";
import Link from "next/link";
import Modal from "@/components/ui/Modal";
import { api, getBackendUrl } from "@/lib/api";
import { Input, Label } from "@/components/ui/Input";
import typography from "../pages/PagesTypography.module.css";
import { useAppSelector } from "@/store/hooks";
import {
  ArrowRight,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  Eye,
  Filter,
  Globe,
  Grid,
  Image as ImageIcon,
  Layers,
  List,
  MoreVertical,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Tag,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import Swal from "sweetalert2";
import AnimatedCounter from "@/components/ui/AnimatedCounter";

// SweetAlert2 theme matching admin portal dark style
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


/** An exhibitor as the website API returns it (older records use title / image) */
type RawExhibitor = Partial<ExhibitorItem> & { title?: string; image?: string };

export interface ExhibitorItem {
  id: number;
  _id: string;
  name: string;
  category: string;
  location: string;
  order: number;
  logo: string;
  altText: string;
  websiteUrl?: string;
  status: "Published" | "Draft";
  updatedAt: string;
  fileSize?: string;
  updatedBy?: string;
}

// Resolved at runtime from the actual page domain — not a build-time env var, which can
// end up baked in as a local address if the production build wasn't configured.
const BACKEND_URL = getBackendUrl();

const formatTimestamp = () => {
  const d = new Date();
  const dateStr = d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timeStr = d.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
  return `${dateStr}, ${timeStr}`;
};

const formatTimestampFrom = (val?: string) => {
  if (!val) return formatTimestamp();
  try {
    const d = new Date(val);
    if (isNaN(d.getTime())) return val;
    const dateStr = d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
    const timeStr = d.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
    return `${dateStr}, ${timeStr}`;
  } catch {
    return val;
  }
};

const ITEMS_PATH = "/website/participate/exhibitor-list/items";
const HEADER_PATH = "/website/participate/exhibitor-list/header";

const MAX_BULK_IMAGES = 10;

const CATEGORIES = [
  "ALL",
  "ORGANIC FOOD",
  "NATURAL CARE",
  "AGRICULTURE",
  "AYURVEDA",
  "HEALTH & WELLNESS",
  "OTHERS",
];

const CATEGORY_STYLES: Record<string, { badge: string; pill: string }> = {
  "ORGANIC FOOD": { badge: "bg-emerald-50 text-emerald-700 border-emerald-200", pill: "bg-emerald-600 text-white" },
  "NATURAL CARE": { badge: "bg-cyan-50 text-cyan-700 border-cyan-200", pill: "bg-cyan-600 text-white" },
  "AGRICULTURE": { badge: "bg-green-50 text-green-700 border-green-200", pill: "bg-green-600 text-white" },
  "AYURVEDA": { badge: "bg-amber-50 text-amber-700 border-amber-200", pill: "bg-amber-600 text-white" },
  "HEALTH & WELLNESS": { badge: "bg-purple-50 text-purple-700 border-purple-200", pill: "bg-purple-600 text-white" },
  "OTHERS": { badge: "bg-slate-100 text-slate-700 border-slate-200", pill: "bg-slate-700 text-white" },
};


const toneClass = {
  emerald: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  violet: "bg-violet-50 text-violet-700 ring-violet-200",
  amber: "bg-amber-50 text-amber-700 ring-amber-200",
  blue: "bg-sky-50 text-sky-700 ring-sky-200",
  rose: "bg-rose-50 text-rose-700 ring-rose-200",
  teal: "bg-teal-50 text-teal-700 ring-teal-200",
} as const;

export default function ExhibitorListPage() {
  const currentAdmin = useAppSelector((state) => state.auth.admin);

  const getAdminName = (): string => {
    if (currentAdmin?.name && currentAdmin.name.trim().length > 0) {
      return currentAdmin.name.trim();
    }
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("ng_admin_auth");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.admin?.name && typeof parsed.admin.name === "string" && parsed.admin.name.trim().length > 0) {
            return parsed.admin.name.trim();
          }
        }
      } catch {}
      try {
        const rawUser = localStorage.getItem("admin_user");
        if (rawUser) {
          const parsed = JSON.parse(rawUser);
          if (parsed?.name && typeof parsed.name === "string" && parsed.name.trim().length > 0) {
            return parsed.name.trim();
          }
        }
      } catch {}
    }
    return "Super Admin";
  };

  const loggedInAdminName = useMemo(() => getAdminName(), [currentAdmin]);

  const [exhibitors, setExhibitors] = useState<ExhibitorItem[]>([]);
  const [heading, setHeading] = useState("Our Previous Exhibitors");
  const [subheading, setSubheading] = useState("A Platform Trusted by Industry Leaders");
  const [headingSaved, setHeadingSaved] = useState(false);

  // Filters & Selection
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("All Status");

  const publishedCount = useMemo(
    () => exhibitors.filter((x) => x.status === "Published").length,
    [exhibitors]
  );
  const draftCount = useMemo(
    () => exhibitors.filter((x) => x.status === "Draft").length,
    [exhibitors]
  );
  const altConfiguredCount = useMemo(
    () => exhibitors.filter((x) => x.altText && x.altText.trim().length > 0).length,
    [exhibitors]
  );

  const statCards = useMemo(
    () => [
      {
        title: "TOTAL EXHIBITORS",
        value: exhibitors.length,
        suffix: "",
        icon: Building2,
        tone: "emerald" as const,
        gradient:
          "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #bbf7d0 100%)",
        borderColor: "#bbf7d0",
        numColor: "#15803d",
        footer: "View full directory",
        onClick: () => setStatusFilter("All Status"),
      },
      {
        title: "PUBLISHED BRANDS",
        value: publishedCount,
        suffix: "",
        icon: Check,
        tone: "violet" as const,
        gradient:
          "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #ddd6fe 100%)",
        borderColor: "#ddd6fe",
        numColor: "#6d28d9",
        footer: "View published brands",
        onClick: () => setStatusFilter("Published"),
      },
      {
        title: "LOGO ASSETS",
        value: exhibitors.length,
        suffix: "",
        icon: ImageIcon,
        tone: "amber" as const,
        gradient:
          "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #fed7aa 100%)",
        borderColor: "#fed7aa",
        numColor: "#c2410c",
        footer: "View logo assets",
        onClick: () => setStatusFilter("All Status"),
      },
      {
        title: "SEO ALT TAGS",
        value: altConfiguredCount,
        suffix: "",
        icon: Tag,
        tone: "blue" as const,
        gradient:
          "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #bae6fd 100%)",
        borderColor: "#bae6fd",
        numColor: "#0284c7",
        footer: "View SEO tags",
        onClick: () => setStatusFilter("All Status"),
      },
      {
        title: "DRAFT / INACTIVE",
        value: draftCount,
        suffix: "",
        icon: Sparkles,
        tone: "rose" as const,
        gradient:
          "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #fecdd3 100%)",
        borderColor: "#fecdd3",
        numColor: "#be123c",
        footer: "Review drafts",
        onClick: () => setStatusFilter("Draft"),
      },
      {
        title: "WEBSITE STATUS",
        value: "Active",
        suffix: "",
        icon: Globe,
        tone: "teal" as const,
        gradient:
          "linear-gradient(135deg, #ffffff 0%, #ffffff 42%, #99f6e4 100%)",
        borderColor: "#99f6e4",
        numColor: "#0f766e",
        footer: "Live on website",
        onClick: () => window.open("https://www.namogange.in/exhibitors", "_blank"),
      },
    ],
    [exhibitors, publishedCount, draftCount, altConfiguredCount]
  );
  const [selectedId, setSelectedId] = useState<number>(14); // Default to Ropuiliani
  const [selectedIds, setSelectedIds] = useState<number[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<ExhibitorItem | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedAlt, setCopiedAlt] = useState(false);

  // Form State
  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("ORGANIC FOOD");
  const [formLocation, setFormLocation] = useState("India");
  const [formOrder, setFormOrder] = useState(49);
  const [formLogo, setFormLogo] = useState("");
  const [formAltText, setFormAltText] = useState("");
  const [formStatus, setFormStatus] = useState<"Published" | "Draft">("Published");
  const [formWebsiteUrl, setFormWebsiteUrl] = useState("");
  const [formFileSize, setFormFileSize] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const replaceFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    void api.get<{ title: string; subtitle: string }>(HEADER_PATH, { forceFresh: true }).then((header) => {
      if (!active) return;
      setHeading(header.title);
      setSubheading(header.subtitle);
    }).catch((err) => { if (active) showError(err.message); });
    void api.get<RawExhibitor[]>(`${ITEMS_PATH}/admin`, { forceFresh: true }).then((items) => {
      if (!active) return;
      setExhibitors(items.filter((item) => item._id).map((item, idx): ExhibitorItem => ({
          id: idx + 1,
          _id: item._id!,
          name: item.name || item.title || "Exhibitor",
          category: item.category || "Other",
          logo: item.logo || item.image || "",
          altText: item.altText || item.name || "",
          location: item.location || "",
          order: item.order ?? idx + 1,
          status: item.status === "Draft" ? "Draft" : "Published",
          websiteUrl: item.websiteUrl || "",
          updatedAt: item.updatedAt ? formatTimestampFrom(item.updatedAt) : "",
          updatedBy: item.updatedBy || "",
          fileSize: item.fileSize || "",
      })).sort((a, b) => a.order - b.order));
    }).catch((err) => { if (active) showError(err.message); });
    return () => { active = false; };
  }, []);

  const handleSaveHeading = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.put(HEADER_PATH, { title: heading, subtitle: subheading });
      setHeadingSaved(true);
      showSuccess("Section heading saved.");
      setTimeout(() => setHeadingSaved(false), 2500);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not save the heading.");
    }
  };

  // Filtered rows (always sorted by order ascending: #1 at top, latest #49 at bottom)
  const filteredRows = useMemo(() => {
    const list = exhibitors.filter((item) => {
      const matchesSearch =
        searchQuery === "" ||
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.altText.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === "All Status" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
    return list.sort((a, b) => a.order - b.order);
  }, [exhibitors, searchQuery, statusFilter]);

  // Paginated rows
  const totalPages = Math.ceil(filteredRows.length / pageSize) || 1;
  const paginatedRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, currentPage, pageSize]);

  // Selected item for right details panel
  const selected = useMemo(() => {
    return exhibitors.find((item) => item.id === selectedId) || exhibitors[0];
  }, [exhibitors, selectedId]);

  const defaultCloudinaryLogo = "";

  // Open modal for Create
  const handleOpenCreate = () => {
    setEditingItem(null);
    setFormName("");
    setFormCategory("ORGANIC FOOD");
    setFormLocation("India");
    setFormOrder(exhibitors.length + 1);
    setFormLogo(defaultCloudinaryLogo);
    setFormAltText("");
    setFormStatus("Published");
    setFormWebsiteUrl("");
    setFormFileSize("");
    setIsModalOpen(true);
  };

  // Open modal for Edit
  const handleOpenEdit = (item: ExhibitorItem) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormCategory(item.category);
    setFormLocation(item.location);
    setFormOrder(item.order);
    setFormLogo(item.logo);
    setFormAltText(item.altText);
    setFormStatus(item.status);
    setFormWebsiteUrl(item.websiteUrl || "");
    setFormFileSize(item.fileSize || "");
    setIsModalOpen(true);
  };

  const [isUploading, setIsUploading] = useState(false);

  // Upload the file before saving its URL on the record
  const uploadImageFile = async (file: File): Promise<string> => {
    setIsUploading(true);
    try {
      const { url } = await uploadApi.file(file, "namo-gange/exhibitors");
      if (!url) throw new Error("No media URL returned for the upload.");
      return new URL(url, BACKEND_URL).href;
    } finally {
      setIsUploading(false);
    }
  };

  // Handle Logo Upload file
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, isReplace = false) => {
    const file = e.target.files?.[0];
    if (file) {
      const sizeStr = `${(file.size / 1024).toFixed(1)} KB`;

      try {
        const uploadedUrl = await uploadImageFile(file);
        if (isReplace && selected) {
          const saved = await api.put<ExhibitorItem>(`${ITEMS_PATH}/${selected._id}`, {
            logo: uploadedUrl, image: uploadedUrl, fileSize: sizeStr,
          });
          setExhibitors((items) => items.map((item) =>
            item._id === selected._id
              ? { ...item, ...saved, id: item.id, updatedAt: formatTimestampFrom(saved.updatedAt) }
              : item
          ));
          showSuccess(`Updated logo for "${selected.name}".`);
        } else {
          setFormLogo(uploadedUrl);
          if (!formAltText) setFormAltText(`${formName || "Exhibitor"} Logo`);
          setFormFileSize(sizeStr);
        }
      } catch (err) {
        showUploadError(err);
      } finally {
        e.target.value = "";
      }
    }
  };

  // ---------- Bulk Upload (up to 10 logos, one shared alt text) ----------
  const [isBulkOpen, setIsBulkOpen] = useState(false);
  const [bulkFiles, setBulkFiles] = useState<{ file: File; preview: string }[]>([]);
  const [bulkAltText, setBulkAltText] = useState("");
  const [bulkCategory, setBulkCategory] = useState("ORGANIC FOOD");
  const [bulkStatus, setBulkStatus] = useState<"Published" | "Draft">("Published");
  const [isBulkUploading, setIsBulkUploading] = useState(false);
  const bulkInputRef = useRef<HTMLInputElement>(null);
  const bulkUploads = useRef(new WeakMap<File, string>());

  const clearBulkFiles = () => {
    bulkFiles.forEach((f) => URL.revokeObjectURL(f.preview));
    setBulkFiles([]);
  };

  const handleOpenBulk = () => {
    clearBulkFiles();
    setBulkAltText("");
    setBulkCategory("ORGANIC FOOD");
    setBulkStatus("Published");
    setIsBulkOpen(true);
  };

  const handleCloseBulk = () => {
    if (isBulkUploading) return;
    clearBulkFiles();
    setIsBulkOpen(false);
  };

  const handleBulkSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/"));
    e.target.value = "";
    if (picked.length === 0) return;
    if (picked.length > MAX_BULK_IMAGES) {
      showError(`You can select up to ${MAX_BULK_IMAGES} images at a time (you picked ${picked.length}).`);
      return;
    }
    clearBulkFiles();
    setBulkFiles(picked.map((file) => ({ file, preview: URL.createObjectURL(file) })));
  };

  const removeBulkFile = (index: number) => {
    setBulkFiles((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleBulkUpload = async () => {
    if (bulkFiles.length === 0) {
      showError("Please select at least one image.");
      return;
    }
    const altText = bulkAltText.trim();
    if (!altText) {
      showError("Please enter a common alt text.");
      return;
    }

    setIsBulkUploading(true);
    try {
      const items = [];
      const nextOrder = Math.max(0, ...exhibitors.map((item) => item.order)) + 1;
      for (const [index, { file }] of bulkFiles.entries()) {
        const name = file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
        let logo = bulkUploads.current.get(file);
        if (!logo) {
          logo = await uploadImageFile(file);
          bulkUploads.current.set(file, logo);
        }
        items.push({
          name, title: name, logo, image: logo, altText,
          category: bulkCategory, status: bulkStatus, order: nextOrder + index,
          fileSize: `${(file.size / 1024).toFixed(1)} KB`, location: "India", websiteUrl: "",
        });
      }

      const saved = await api.post<ExhibitorItem[]>(`${ITEMS_PATH}/bulk`, { items });
      const nextId = Math.max(0, ...exhibitors.map((item) => item.id)) + 1;
      const created = saved.map((item, index) => ({
        ...item, id: nextId + index, updatedAt: formatTimestampFrom(item.updatedAt),
      }));
      setExhibitors((current) => [...current, ...created].sort((a, b) => a.order - b.order));
      if (created[0]) setSelectedId(created[0].id);

      clearBulkFiles();
      setIsBulkOpen(false);
      showSuccess(`${created.length} exhibitor logo(s) uploaded successfully!`);
    } catch (err) {
      showUploadError(err, "Bulk upload failed.");
    } finally {
      setIsBulkUploading(false);
    }
  };

  // Save Modal Form
  const handleSaveModal = async (e?: React.FormEvent) => {
    if (e?.preventDefault) e.preventDefault();

    const name = formName.trim();
    if (!name) {
      showError("Enter a name.");
      return;
    }
    const payload = {
      name, title: name, category: formCategory,
      location: formLocation.trim(), logo: formLogo.trim(), image: formLogo.trim(),
      altText: formAltText.trim() || name,
      order: Number(formOrder) || Math.max(0, ...exhibitors.map((item) => item.order)) + 1,
      status: formStatus, websiteUrl: formWebsiteUrl.trim(), fileSize: formFileSize,
    };
    try {
      const saved = editingItem
        ? await api.put<ExhibitorItem>(`${ITEMS_PATH}/${editingItem._id}`, payload)
        : await api.post<ExhibitorItem>(ITEMS_PATH, payload);
      const id = editingItem?.id ?? Math.max(0, ...exhibitors.map((item) => item.id)) + 1;
      const next = { ...saved, id, updatedAt: formatTimestampFrom(saved.updatedAt) };
      setExhibitors((current) => [...current.filter((item) => item._id !== saved._id), next].sort((a, b) => a.order - b.order));
      setSelectedId(id);
      setIsModalOpen(false);
      showSuccess(`Exhibitor "${name}" saved.`);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not save the record.");
    }
  };

  // Delete Exhibitor (SweetAlert2 Yes / No Confirmation)
  const handleDelete = async (item: ExhibitorItem) => {
    const result = await Swal.fire({
      title: "Delete Exhibitor?",
      text: `Remove "${item.name}" from the directory?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "No, Cancel",
      background: "#1e2433",
      color: "#e2e8f0",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#374151",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`${ITEMS_PATH}/${item._id}`);
      setExhibitors((current) => current.filter((entry) => entry._id !== item._id));
      setSelectedIds((ids) => ids.filter((id) => id !== item.id));
      showSuccess(`"${item.name}" removed.`);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not remove the record.");
    }
  };

  const handleStatusChange = async (id: number, status: "Published" | "Draft") => {
    const target = exhibitors.find((item) => item.id === id);
    if (!target) return;
    try {
      const saved = await api.put<ExhibitorItem>(`${ITEMS_PATH}/${target._id}`, { status });
      setExhibitors((current) => current.map((item) =>
        item._id === target._id
          ? { ...item, ...saved, id, updatedAt: formatTimestampFrom(saved.updatedAt) }
          : item
      ));
      showSuccess(`Status updated to ${status}.`);
    } catch (err) {
      showError(err instanceof Error ? err.message : "Could not update the status.");
    }
  };

  // Toggle Select All
  const handleToggleSelectAll = () => {
    if (selectedIds.length === paginatedRows.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedRows.map((r) => r.id));
    }
  };

  const handleToggleRowSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("ALL");
    setStatusFilter("All Status");
    setCurrentPage(1);
  };

  return (
    <main
      className={`${typography.pages} h-full min-h-0 w-full overflow-y-auto overflow-x-hidden bg-[#fffefb] px-[18px] py-[14px] text-[#142347] [&::-webkit-scrollbar]:w-[6px] [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300`}
    >
      <div className="min-h-full w-full">
        {/* TOP HEADING — Matching Staff & Team Members Style */}
        <div className="mb-[18px] flex shrink-0 items-center justify-between border-b-[2px] border-[#293681] pb-[8px]">
          <div>
            <h1
              className="text-[19px] font-bold leading-[1.15] tracking-[-0.018em] text-[#0b2a6b]"
              style={{ color: "#0b2a6b" }}
            >
              Exhibitor List
            </h1>
            <p className="mt-0.5 text-[9px] font-medium text-[#6c7587]">
              Super Admin only — defines what every internal role can see and do.
            </p>
          </div>

          <div className="flex items-center gap-[10px]">
            <a
              href="https://www.namogange.in/exhibitors"
              target="_blank"
              rel="noreferrer"
              className="flex h-[30px] items-center justify-center gap-[5px] rounded-[6px] border border-[#fed7aa] bg-[#fff7ed] px-[14px] text-[8.5px] font-semibold text-[#ea580c] transition hover:bg-[#ffedd5] shadow-sm"
            >
              <ExternalLink
                className="h-[12px] w-[12px] text-[#ea580c]"
                strokeWidth={1.7}
              />
              View on Website
            </a>

            <button
              type="button"
              onClick={handleOpenBulk}
              className="flex h-[30px] items-center justify-center gap-[5px] rounded-[6px] border border-[#bbf7d0] bg-[#f0fdf4] px-[14px] text-[8.5px] font-semibold text-[#15803d] transition hover:bg-[#dcfce7] shadow-sm"
            >
              <Upload
                className="h-[12px] w-[12px]"
                strokeWidth={1.7}
              />
              Bulk Upload
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="flex h-[30px] items-center justify-center gap-[5px] rounded-[6px] bg-[#0b2a6b] px-[14px] text-[8.5px] font-semibold text-white shadow-[0_5px_12px_rgba(75,20,38,0.25)] transition hover:bg-[#3a0f1d]"
            >
              <Plus
                className="h-[12px] w-[12px]"
                strokeWidth={1.7}
              />
              Add New Exhibitor
            </button>
          </div>
        </div>

        {/* METRIC STATS CARDS (Matching Dashboard KPI Style) */}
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

                    <div className="mt-1.5 flex items-end gap-1">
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
                        <span className="mb-0.5 text-[9.5px] font-bold">
                          {item.suffix}
                        </span>
                      )}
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

        {/* SECTION HEADER EDIT BAR (Heading & Subheading Settings) */}
        <section
          className="mt-[14px] rounded-[6px] border border-[#cbe2fc] bg-[#f0f7ff] p-[12px] px-[14px]"
        >
          <form onSubmit={handleSaveHeading} className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between w-full">
            {/* Title Info */}
            <div className="flex items-center gap-2.5 shrink-0">
              <span className="grid h-[32px] w-[32px] shrink-0 place-items-center rounded-[5px] bg-[#0284c7] text-white">
                <Settings className="h-[16px] w-[16px]" />
              </span>
              <div>
                <h2 className="text-[11.5px] font-bold text-[#0369a1]">
                  Exhibitors Showcase Section Content
                </h2>
                <p className="text-[9px] font-medium text-[#52637a]">
                  Changes here directly update the title and subtitle on the live website exhibitors page.
                </p>
              </div>
            </div>

            {/* Inputs + Button Container - Compact & Auto-fitting */}
            <div className="flex flex-1 items-end justify-end gap-2 min-w-0">
              <div className="flex-1 min-w-[130px] max-w-[180px]">
                <label className="mb-0.5 block text-[8px] font-bold uppercase tracking-wider text-[#34445f]">
                  Heading
                </label>
                <input
                  type="text"
                  value={heading}
                  onChange={(e) => setHeading(e.target.value)}
                  placeholder="e.g. Our Previous Exhibitors"
                  className="h-[32px] w-full rounded-[4px] border border-[#cbd8d1] bg-white px-2 text-[10px] font-semibold text-[#142347] outline-none focus:border-[#0284c7]"
                />
              </div>

              <div className="flex-1 min-w-[150px] max-w-[210px]">
                <label className="mb-0.5 block text-[8px] font-bold uppercase tracking-wider text-[#34445f]">
                  Sub Heading
                </label>
                <input
                  type="text"
                  value={subheading}
                  onChange={(e) => setSubheading(e.target.value)}
                  placeholder="e.g. A Platform Trusted by Industry Leaders"
                  className="h-[32px] w-full rounded-[4px] border border-[#cbd8d1] bg-white px-2 text-[10px] font-semibold text-[#142347] outline-none focus:border-[#0284c7]"
                />
              </div>

              <button
                type="submit"
                className="h-[32px] shrink-0 inline-flex items-center justify-center gap-1 rounded-[4px] bg-[#0284c7] px-3.5 text-[9.5px] font-bold text-white transition hover:bg-[#0369a1]"
              >
                {headingSaved ? <Check className="h-3 w-3 text-emerald-200" /> : null}
                {headingSaved ? "Saved!" : "Update Header"}
              </button>
            </div>
          </form>
        </section>



        {/* MAIN SPLIT CONTENT */}
        <section className="mt-[14px] grid items-start gap-[14px] xl:grid-cols-[minmax(0,1fr)_310px]">
          {/* LEFT COLUMN: FILTERS + TABLE / GRID */}
          <div className="min-w-0 overflow-hidden">
            {/* SEARCH & SECONDARY CONTROLS */}
            <div className="flex flex-wrap items-center gap-[10px]">
              <label className="relative min-w-[200px] flex-1">
                <Search className="absolute right-[13px] top-1/2 h-[15px] w-[15px] -translate-y-1/2 text-[#5d6b84]" />
                <input
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setCurrentPage(1);
                  }}
                  placeholder="Search exhibitor by name..."
                  className="h-[40px] w-full rounded-[6px] border border-[#dfe4e8] bg-white px-[14px] pr-[40px] text-[10.5px] font-semibold text-[#273655] outline-none placeholder:text-[#8b95a7]"
                />
              </label>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="h-[40px] min-w-[120px] rounded-[6px] border border-[#dfe4e8] bg-white px-[10px] text-[10px] font-semibold text-[#2a3855] outline-none"
              >
                <option>All Status</option>
                <option>Published</option>
                <option>Draft</option>
              </select>

              {/* VIEW SWITCHER */}
              <div className="flex h-[40px] items-center rounded-[6px] border border-[#dfe4e8] bg-white p-1">
                <button
                  type="button"
                  title="Table View"
                  onClick={() => setViewMode("table")}
                  className={`grid h-[30px] w-[30px] place-items-center rounded-[4px] ${
                    viewMode === "table" ? "bg-[#0b2a6b] text-white" : "text-[#586782] hover:bg-slate-100"
                  }`}
                >
                  <List className="h-[14px] w-[14px]" />
                </button>
                <button
                  type="button"
                  title="Grid View"
                  onClick={() => setViewMode("grid")}
                  className={`grid h-[30px] w-[30px] place-items-center rounded-[4px] ${
                    viewMode === "grid" ? "bg-[#0b2a6b] text-white" : "text-[#586782] hover:bg-slate-100"
                  }`}
                >
                  <Grid className="h-[14px] w-[14px]" />
                </button>
              </div>

              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex h-[40px] items-center justify-center gap-[6px] rounded-[6px] border border-[#dfe4e8] bg-white px-[12px] text-[10px] font-semibold text-[#35445f] shrink-0 hover:bg-slate-50"
              >
                <RefreshCw className="h-[13px] w-[13px]" />
                Clear
              </button>
            </div>

            {/* EXHIBITORS DATA: TABLE VIEW */}
            {viewMode === "table" ? (
              <div className="mt-[12px] flex min-h-0 flex-1 flex-col overflow-hidden rounded-[7px] bg-white border border-[#e8e5df]">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[920px] border-collapse text-left">
                    <thead>
                      <tr className="h-[32px] border-b border-[#e8e5df] bg-[#233D4D]">
                        <th className="w-[42px] rounded-tl-[6px] px-[12px] py-[6px] text-center">
                          <input
                            type="checkbox"
                            className="accent-[#233D4D]"
                            checked={paginatedRows.length > 0 && selectedIds.length === paginatedRows.length}
                            onChange={handleToggleSelectAll}
                          />
                        </th>
                        <th className="px-[12px] py-[6px] whitespace-nowrap text-[8.5px] font-bold text-white uppercase tracking-wider">
                          Order
                        </th>
                        <th
                          className="py-[6px] pr-[12px] text-[8.5px] font-bold text-white uppercase tracking-wider"
                          style={{ paddingLeft: "52px" }}
                        >
                          Exhibitor
                        </th>
                        <th className="px-[12px] py-[6px] text-[8.5px] font-bold text-white uppercase tracking-wider">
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
                          <td colSpan={6} className="py-12 text-center text-xs font-medium text-slate-500">
                            No exhibitors match your filter criteria.
                          </td>
                        </tr>
                      ) : (
                        paginatedRows.map((item) => {
                          const isCurrent = selectedId === item.id;
                          const adminName = item.updatedBy || loggedInAdminName || "Super Admin";
                          const formattedDate = item.updatedAt || "—";

                          return (
                            <tr
                              key={item.id}
                              onClick={() => setSelectedId(item.id)}
                              className={`transition hover:bg-slate-50/80 cursor-pointer ${
                                isCurrent ? "bg-[#f4faf6]" : ""
                              }`}
                            >
                              <td className="px-[12px] py-[8px] text-center">
                                <input
                                  type="checkbox"
                                  className="accent-[#233D4D]"
                                  checked={selectedIds.includes(item.id)}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={() => handleToggleRowSelect(item.id)}
                                />
                              </td>

                              <td className="px-[12px] py-[8px] whitespace-nowrap">
                                <span className="text-[8px] font-semibold text-[#293681]">
                                  #{item.order}
                                </span>
                              </td>

                              <td className="px-[12px] py-[8px]">
                                <div className="flex min-w-[210px] items-center gap-[10px]">
                                  <div className="relative flex h-[36px] w-[54px] shrink-0 items-center justify-center rounded-[4px] border border-[#e4e7eb] bg-white p-1 shadow-xs">
                                    <Image width={100} height={100} unoptimized
                                      src={item.logo}
                                      alt={item.altText}
                                      className="h-full w-full object-contain"
                                    />
                                  </div>
                                  <div className="min-w-0 overflow-hidden">
                                    <span className="truncate text-[8.5px] font-semibold text-[#0b2a6b] block">
                                      {item.name}
                                    </span>
                                    <span className="mt-[2px] inline-block rounded-[3px] bg-[#f0f4f8] px-[5px] py-[1px] font-mono text-[7px] font-semibold text-[#233D4D]">
                                      {item.fileSize || "14 KB"}
                                    </span>
                                  </div>
                                </div>
                              </td>

                              {/* UPDATED BY COLUMN WITH ADMIN NAME & DATE */}
                              <td className="px-[12px] py-[8px] max-w-[280px]">
                                <div className="flex flex-col">
                                  <span className="text-[8.5px] font-semibold text-[#dc2626]">
                                    {adminName}
                                  </span>
                                  <span className="text-[7.5px] font-medium text-[#64748b]">
                                    {formattedDate}
                                  </span>
                                </div>
                              </td>

                              {/* STATUS DROPDOWN — Styled Native Select identical to CMS publish dropdown */}
                              <td className="px-[12px] py-[8px]">
                                <select
                                  key={`${item.id}-${item.status}`}
                                  value={item.status}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    handleStatusChange(item.id, e.target.value as "Published" | "Draft");
                                  }}
                                  className={`h-[24px] cursor-pointer appearance-none rounded-[4px] px-[8px] pr-[22px] text-[8px] font-bold outline-none bg-no-repeat bg-[right_6px_center] shadow-xs transition ${
                                    item.status === "Published"
                                      ? "bg-[#e8f5e9] text-[#23714a] border border-[#a5d6a7]"
                                      : "bg-[#ffebee] text-[#c62828] border border-[#ef9a9a]"
                                  }`}
                                  style={{
                                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
                                  }}
                                >
                                  <option value="Published" className="bg-white text-[#23714a] font-bold">
                                    Published
                                  </option>
                                  <option value="Draft" className="bg-white text-[#c62828] font-bold">
                                    Draft
                                  </option>
                                </select>
                              </td>

                              {/* ACTIONS — Glassmorphism Effect matching Staff page */}
                              <td className="px-[12px] py-[8px] text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                  {/* View (Orange Glassmorphism) */}
                                  <button
                                    type="button"
                                    title="View Details"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedId(item.id);
                                    }}
                                    className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] bg-orange-500/10 text-orange-600 backdrop-blur-md border border-orange-400/30 shadow-[0_2px_6px_rgba(249,115,22,0.12)] transition-all hover:bg-orange-500/20 hover:border-orange-400/50 hover:shadow-[0_3px_10px_rgba(249,115,22,0.25)] hover:scale-105 active:scale-95"
                                  >
                                    <Eye className="h-[12px] w-[12px] text-orange-600" />
                                  </button>

                                  {/* Edit (Blue Glassmorphism) */}
                                  <button
                                    type="button"
                                    title="Edit Exhibitor"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenEdit(item);
                                    }}
                                    className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] bg-blue-500/10 text-blue-600 backdrop-blur-md border border-blue-400/30 shadow-[0_2px_6px_rgba(37,99,235,0.12)] transition-all hover:bg-blue-500/20 hover:border-blue-400/50 hover:shadow-[0_3px_10px_rgba(37,99,235,0.25)] hover:scale-105 active:scale-95"
                                  >
                                    <Pencil className="h-[12px] w-[12px] text-blue-600" />
                                  </button>

                                  {/* Delete (Red Glassmorphism) */}
                                  <button
                                    type="button"
                                    title="Delete Exhibitor"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDelete(item);
                                    }}
                                    className="flex h-[25px] w-[25px] items-center justify-center rounded-[6px] bg-red-500/10 text-red-600 backdrop-blur-md border border-red-400/30 shadow-[0_2px_6px_rgba(220,38,38,0.12)] transition-all hover:bg-red-500/20 hover:border-red-400/50 hover:shadow-[0_3px_10px_rgba(220,38,38,0.25)] hover:scale-105 active:scale-95"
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

                {/* Table Footer Stats & Pagination (Staff style) */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#e8e5df] bg-[#fafafa] px-[12px] py-[6px] text-[8px]">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-[#2563eb]">
                      Total Exhibitors: <strong className="font-bold text-[#1d4ed8]">{filteredRows.length}</strong>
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
                      className="flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border border-[#d8dce2] bg-white text-[#334155] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
                      title="Previous Page"
                    >
                      <ChevronLeft className="h-3 w-3" />
                    </button>

                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                      <button
                        key={pageNum}
                        type="button"
                        onClick={() => setCurrentPage(pageNum)}
                        className={`flex h-[22px] min-w-[22px] px-1.5 items-center justify-center rounded-[4px] border text-[8px] font-bold transition ${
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
                      className="flex h-[22px] w-[22px] items-center justify-center rounded-[4px] border border-[#d8dce2] bg-white text-[#334155] transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-30"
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
                      className="ml-2 h-[22px] rounded-[4px] border border-[#d8dce2] bg-white px-[6px] text-[8px] font-semibold text-[#334155] outline-none"
                    >
                      <option value={10}>10 / page</option>
                      <option value={20}>20 / page</option>
                      <option value={48}>All (48) / page</option>
                    </select>
                  </div>
                </div>
              </div>
            ) : (
              /* GRID VIEW (Similar to Website Card Showcase) */
              <div className="mt-[12px] grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {paginatedRows.map((item) => {
                  const isCurrent = selectedId === item.id;
                  return (
                    <div
                      key={item.id}
                      onClick={() => setSelectedId(item.id)}
                      className={`group relative flex flex-col items-center justify-center rounded-[10px] border bg-white p-3 shadow-sm transition-all cursor-pointer ${
                        isCurrent
                          ? "border-[#0b2a6b] ring-2 ring-[#0b2a6b]/20"
                          : "border-[#e4e7eb] hover:border-slate-300"
                      }`}
                    >
                      <div className="relative flex h-[90px] w-full items-center justify-center">
                        <Image width={0} height={0} unoptimized
                          src={item.logo}
                          alt={item.altText}
                          className="max-h-[80px] max-w-full object-contain w-auto h-auto"
                        />
                      </div>
                      <p className="mt-2 text-center text-[10px] font-bold text-[#19274a] line-clamp-1">
                        {item.name}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

          </div>

          {/* RIGHT SIDEBAR: EXHIBITOR DETAILS (Exact Media Library Style) */}
          <aside className="space-y-[12px]">
            {/* EXHIBITOR DETAILS CARD */}
            {selected ? (
            <section
              className="bg-white px-[14px] py-[13px]"
              style={{
                borderRadius: "0px",
                boxShadow:
                  "rgba(0, 0, 0, 0.05) 0px 0px 0px 1px, rgb(209, 213, 219) 0px 0px 0px 1px inset",
              }}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[12px] font-bold text-[#19274a]">
                  Exhibitor Details
                </h2>
                <ChevronDown className="h-[14px] w-[14px] rotate-180 text-[#59657a]" />
              </div>

              <div className="mt-[12px]">
                {/* LOGO PREVIEW CONTAINER */}
                <div className="relative flex h-[140px] w-full items-center justify-center rounded-[8px] border border-[#e4e7eb] bg-white p-3 shadow-inner">
                  <Image width={0} height={0} unoptimized
                    src={selected.logo}
                    alt={selected.altText}
                    className="max-h-[110px] max-w-full object-contain w-auto h-auto"
                  />
                </div>

                {/* NAME AND STATUS */}
                <div className="mt-[12px] flex items-center justify-between gap-[8px]">
                  <p className="truncate text-[11px] font-bold text-[#19274a]">
                    {selected.name}
                  </p>
                  <span
                    className={`shrink-0 rounded-[4px] px-[8px] py-[2px] text-[8.5px] font-bold ${
                      selected.status === "Published"
                        ? "bg-[#e8f5e9] text-[#23714a] border border-[#a5d6a7]"
                        : "bg-[#ffebee] text-[#c62828] border border-[#ef9a9a]"
                    }`}
                  >
                    {selected.status}
                  </span>
                </div>

                {/* DETAILS LIST */}
                <div className="mt-[12px] space-y-[7px] text-[9px]">
                  <p>
                    <span className="font-semibold text-[#69758c]">Display Order:</span>{" "}
                    <span className="font-bold" style={{ color: "#006199" }}>Position #{selected.order}</span>
                  </p>
                  <p>
                    <span className="font-semibold text-[#69758c]">Updated on:</span>{" "}
                    <span className="font-semibold" style={{ color: "#0b2a6b" }}>
                      {selected.updatedAt || "—"}
                    </span>
                  </p>
                  <p>
                    <span className="font-semibold text-[#69758c]">Updated by:</span>{" "}
                    <span className="font-semibold" style={{ color: "#dc2626" }}>
                      {selected.updatedBy || loggedInAdminName}
                    </span>
                  </p>
                </div>

                {/* LOGO ALT TEXT TAG DISPLAY */}
                <div className="mt-[12px]">
                  <div className="flex items-center justify-between mb-1">
                    <p className="text-[9px] font-bold text-[#34425e]">Logo Alt Tag (SEO):</p>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(selected.altText);
                        setCopiedAlt(true);
                        setTimeout(() => setCopiedAlt(false), 2000);
                      }}
                      className="text-[8px] font-semibold text-[#0b2a6b] hover:underline"
                    >
                      {copiedAlt ? "Copied!" : "Copy Tag"}
                    </button>
                  </div>
                  <div className="rounded-[6px] border border-[#e2e6ea] bg-[#fbfcfd] p-2">
                    <p className="text-[8.5px] font-medium leading-[1.4] text-[#475569] break-words">
                      {selected.altText}
                    </p>
                  </div>
                </div>

                {/* LOGO URL */}
                <div className="mt-[10px]">
                  <p className="mb-[4px] text-[9px] font-semibold text-[#34425e]">Logo Asset URL:</p>
                  <div className="flex items-center gap-[8px] rounded-[6px] border border-[#e2e6ea] bg-[#fbfcfd] px-[9px] py-[7px]">
                    <p className="min-w-0 flex-1 truncate text-[8px] font-semibold leading-[1.35] text-[#59657a]">
                      {selected.logo}
                    </p>
                    <Copy
                      className="h-[13px] w-[13px] shrink-0 text-[#60708a] cursor-pointer hover:text-[#0b2a6b]"
                      onClick={() => {
                        navigator.clipboard?.writeText(selected.logo);
                        setCopiedUrl(true);
                        setTimeout(() => setCopiedUrl(false), 2000);
                      }}
                    />
                  </div>
                  {copiedUrl && (
                    <span className="text-[8px] font-medium text-emerald-600">URL copied to clipboard!</span>
                  )}
                </div>

                {/* ACTION BUTTONS (Edit / Replace / Delete) */}
                <div className="mt-[14px] grid grid-cols-3 gap-[7px]">
                  <button
                    type="button"
                    onClick={() => handleOpenEdit(selected)}
                    className="inline-flex h-[34px] items-center justify-center gap-[6px] rounded-[5px] border border-[#e0e4e8] bg-white text-[8.5px] font-semibold text-[#33415b] transition hover:bg-slate-50"
                  >
                    <Pencil className="h-[12px] w-[12px] text-blue-600" />
                    Edit
                  </button>

                  <input
                    type="file"
                    ref={replaceFileRef}
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => handleFileUpload(e, true)}
                  />

                  <button
                    type="button"
                    onClick={() => replaceFileRef.current?.click()}
                    className="inline-flex h-[34px] items-center justify-center gap-[6px] rounded-[5px] border border-[#e0e4e8] bg-white text-[8.5px] font-semibold text-[#33415b] transition hover:bg-slate-50"
                  >
                    <RefreshCw className="h-[12px] w-[12px] text-orange-600" />
                    Replace
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(selected)}
                    className="inline-flex h-[34px] items-center justify-center gap-[6px] rounded-[5px] border border-red-400/30 bg-red-500/10 text-[8.5px] font-bold text-red-600 transition-all hover:bg-red-500/20 hover:border-red-400/50 active:scale-95"
                  >
                    <Trash2 className="h-[12px] w-[12px] text-red-600" />
                    Delete
                  </button>
                </div>
              </div>
            </section>
            ) : (
              <section className="border border-slate-200 bg-white p-4">
                <h2 className="text-[12px] font-bold text-[#19274a]">Exhibitor Details</h2>
                <p className="mt-2 text-xs text-slate-500">Add a record to see its details here.</p>
              </section>
            )}

            {/* QUICK ACTIONS CARD */}
            <section className="rounded-[8px] border border-[#e7e9ec] bg-white px-[14px] py-[13px] shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
              <h2 className="text-[12px] font-bold text-[#19274a]">
                Quick Actions
              </h2>

              <div className="mt-[10px] grid grid-cols-2 gap-[8px]">
                <button
                  type="button"
                  onClick={handleOpenCreate}
                  className="inline-flex h-[36px] items-center justify-center gap-[7px] rounded-[5px] border border-[#e2e6ea] bg-white text-[8.5px] font-semibold text-[#33415b] transition hover:bg-slate-50"
                >
                  <Plus className="h-[13px] w-[13px] text-[#0b2a6b]" />
                  Add Exhibitor
                </button>

                <a
                  href="https://www.namogange.in/exhibitors"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex h-[36px] items-center justify-center gap-[7px] rounded-[5px] border border-[#e2e6ea] bg-white text-[8.5px] font-semibold text-[#33415b] transition hover:bg-slate-50"
                >
                  <Globe className="h-[13px] w-[13px] text-[#0b2a6b]" />
                  Live Preview
                </a>
              </div>
            </section>
          </aside>
        </section>

        {/* MODAL: ADD / EDIT EXHIBITOR (Matching Staff New Account Modal UI & Animations) */}
        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title={editingItem ? "Edit Exhibitor" : "New Exhibitor"}
          size="md"
          footer={
            <>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-red-600 transition-all hover:bg-red-100 active:scale-95"
                style={{
                  background: "#fff1f2",
                  borderRadius: "4px",
                  boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(220,38,38,0.15) 0px 0px 0px 1px",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleSaveModal()}
                className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-white transition-all hover:opacity-90 active:scale-95"
                style={{
                  background: "#16a34a",
                  borderRadius: "4px",
                  boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(22,163,74,0.2) 0px 0px 0px 1px",
                }}
              >
                {editingItem ? "Save Changes" : "Create Account"}
              </button>
            </>
          }
        >
          <div className="space-y-3">
            <Input
              label="Name"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="e.g. Ropuiliani"
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Display Order #"
                type="number"
                value={formOrder}
                onChange={(e) => setFormOrder(Number(e.target.value))}
              />

              <div>
                <Label>Status</Label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as "Published" | "Draft")}
                  className={`h-[38px] w-full cursor-pointer appearance-none rounded-[4px] px-[12px] pr-[28px] text-[11px] font-bold outline-none bg-no-repeat bg-[right_10px_center] shadow-xs transition ${
                    formStatus === "Published"
                      ? "bg-[#e8f5e9] text-[#23714a] border border-[#a5d6a7]"
                      : "bg-[#ffebee] text-[#c62828] border border-[#ef9a9a]"
                  }`}
                  style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='10' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")`,
                  }}
                >
                  <option value="Published" className="bg-white text-[#23714a] font-bold">
                    Published
                  </option>
                  <option value="Draft" className="bg-white text-[#c62828] font-bold">
                    Draft
                  </option>
                </select>
              </div>
            </div>

            <div>
              <Label required>Exhibitor Logo</Label>
              <div className="flex gap-3 items-center">
                <div className="relative flex h-[64px] w-[80px] shrink-0 items-center justify-center overflow-hidden border border-surface-border bg-surface-card p-1 shadow-xs">
                  {formLogo ? (
                    <Image width={100} height={100} unoptimized src={formLogo} alt="Logo Preview" className="h-full w-full object-contain" />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-slate-300" />
                  )}
                </div>

                <div className="flex flex-1 flex-col gap-2">
                  <input
                    type="text"
                    value={formLogo}
                    onChange={(e) => setFormLogo(e.target.value)}
                    placeholder="Image URL or select file below"
                    className="w-full border border-surface-border bg-surface-card px-3 py-1.5 text-sm text-text-primary placeholder:text-text-muted transition-all hover:border-[#FF9D50] focus:border-[#FF9D50] focus:outline-none [box-shadow:rgba(0,0,0,0.02)_0px_1px_3px_0px,rgba(27,31,35,0.15)_0px_0px_0px_1px]"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, false)}
                    />
                    <button
                      type="button"
                      disabled={isUploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex h-[28px] items-center gap-1.5 border border-[#cbd5e1] bg-[#f8fafc] px-3 text-[11px] font-semibold text-[#334155] transition hover:bg-slate-100 disabled:opacity-50 active:scale-95"
                      style={{
                        borderRadius: "4px",
                        boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(27,31,35,0.15) 0px 0px 0px 1px",
                      }}
                    >
                      {isUploading ? (
                        <>
                          <RefreshCw className="h-3 w-3 text-slate-600 animate-spin" />
                          Uploading to Cloudinary...
                        </>
                      ) : (
                        <>
                          <Upload className="h-3 w-3 text-slate-600" />
                          Choose Local Image
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <Input
              label="Logo Alt Tag (SEO & Accessibility)"
              required
              value={formAltText}
              onChange={(e) => setFormAltText(e.target.value)}
              placeholder="e.g. Exhibitor Logo"
              hint="Unique for every exhibitor. Embedded into HTML <Image width={64} height={64} unoptimized alt='...'> tag for image SEO and screen readers."
            />
          </div>
        </Modal>

        {/* MODAL: BULK UPLOAD (up to 10 logos, one shared alt text) */}
        <Modal
          isOpen={isBulkOpen}
          onClose={handleCloseBulk}
          title={`Bulk Upload Exhibitor Logos (max ${MAX_BULK_IMAGES})`}
          size="lg"
          footer={
            <>
              <button
                type="button"
                onClick={handleCloseBulk}
                disabled={isBulkUploading}
                className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-red-600 transition-all hover:bg-red-100 active:scale-95 disabled:opacity-50"
                style={{
                  background: "#fff1f2",
                  borderRadius: "4px",
                  boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(220,38,38,0.15) 0px 0px 0px 1px",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkUpload}
                disabled={isBulkUploading || bulkFiles.length === 0}
                className="inline-flex h-[32px] items-center gap-1.5 px-[14px] text-[12px] font-semibold text-white transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
                style={{
                  background: "#16a34a",
                  borderRadius: "4px",
                  boxShadow: "rgba(0,0,0,0.02) 0px 1px 3px 0px, rgba(22,163,74,0.2) 0px 0px 0px 1px",
                }}
              >
                {isBulkUploading ? (
                  <>
                    <RefreshCw className="h-3 w-3 animate-spin" />
                    Uploading {bulkFiles.length} image(s)...
                  </>
                ) : (
                  <>
                    <Upload className="h-3 w-3" />
                    Upload {bulkFiles.length > 0 ? `${bulkFiles.length} ` : ""}Image(s)
                  </>
                )}
              </button>
            </>
          }
        >
          <div className="space-y-3">
            <div>
              <Label required>Exhibitor Logos</Label>
              <input
                type="file"
                ref={bulkInputRef}
                className="hidden"
                accept="image/*"
                multiple
                onChange={handleBulkSelect}
              />
              <button
                type="button"
                disabled={isBulkUploading}
                onClick={() => bulkInputRef.current?.click()}
                className="flex w-full flex-col items-center justify-center gap-1 border border-dashed border-[#94a3b8] bg-[#f8fafc] px-3 py-4 text-[11px] font-semibold text-[#334155] transition hover:bg-slate-100 disabled:opacity-50"
                style={{ borderRadius: "4px" }}
              >
                <Upload className="h-4 w-4 text-slate-600" />
                {bulkFiles.length > 0 ? "Choose different images" : "Choose images from your computer"}
                <span className="text-[10px] font-medium text-slate-500">
                  Select up to {MAX_BULK_IMAGES} images at once.
                </span>
              </button>
            </div>

            {bulkFiles.length > 0 && (
              <div>
                <p className="mb-1.5 text-[11px] font-semibold text-slate-600">
                  {bulkFiles.length} / {MAX_BULK_IMAGES} selected — exhibitor names are taken from the file names (you can edit them later).
                </p>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                  {bulkFiles.map(({ file, preview }, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="relative flex flex-col items-center gap-1 border border-surface-border bg-surface-card p-1.5 shadow-xs"
                    >
                      <button
                        type="button"
                        onClick={() => removeBulkFile(idx)}
                        disabled={isBulkUploading}
                        className="absolute right-0.5 top-0.5 flex h-[18px] w-[18px] items-center justify-center rounded-full bg-white/90 text-red-500 shadow hover:bg-red-50 disabled:opacity-50"
                        title="Remove"
                      >
                        <X className="h-3 w-3" />
                      </button>
                      <Image width={120} height={56} unoptimized src={preview} alt={file.name} className="h-[56px] w-full object-contain" />
                      <span className="w-full truncate text-center text-[9.5px] font-medium text-slate-600" title={file.name}>
                        {file.name}
                      </span>
                      <span className="text-[9px] text-slate-400">{(file.size / 1024).toFixed(1)} KB</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <Input
              label="Common Alt Text (applied to all images)"
              required
              value={bulkAltText}
              onChange={(e) => setBulkAltText(e.target.value)}
              placeholder="e.g. "
              hint="Every logo in this batch gets this alt text. You can make it unique per exhibitor later from Edit."
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category</Label>
                <select
                  value={bulkCategory}
                  onChange={(e) => setBulkCategory(e.target.value)}
                  className="h-[38px] w-full cursor-pointer rounded-[4px] border border-surface-border bg-white px-[12px] text-[11px] font-semibold text-[#334155] outline-none shadow-xs"
                >
                  {CATEGORIES.filter((c) => c !== "ALL").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label>Status</Label>
                <select
                  value={bulkStatus}
                  onChange={(e) => setBulkStatus(e.target.value as "Published" | "Draft")}
                  className={`h-[38px] w-full cursor-pointer rounded-[4px] px-[12px] text-[11px] font-bold outline-none shadow-xs ${
                    bulkStatus === "Published"
                      ? "bg-[#e8f5e9] text-[#23714a] border border-[#a5d6a7]"
                      : "bg-[#ffebee] text-[#c62828] border border-[#ef9a9a]"
                  }`}
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
              </div>
            </div>
          </div>
        </Modal>
      </div>
    </main>
  );
}
