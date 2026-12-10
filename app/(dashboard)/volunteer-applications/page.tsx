"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardList,
  Download,
  ExternalLink,
  Eye,
  Filter,
  Mail,
  MapPin,
  Phone,
  Printer,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Trash2,
  UsersRound,
  UserPlus,
  Clock3,
} from "lucide-react";
import Modal from "@/components/ui/Modal";
import { downloadCsv } from "@/components/chatbot/chatbotUtils";
import { ApiRequestError } from "@/lib/api";
import { PUBLIC_SITE_URL } from "@/lib/cmsPages";
import {
  volunteerApplicationsApi,
  type VolunteerApplication,
  type VolunteerApplicationFile,
  type VolunteerApplicationPage,
  type VolunteerApplicationStatus,
  type VolunteerApplicationSummary,
} from "@/lib/volunteerApplicationsApi";

const STATUSES: VolunteerApplicationStatus[] = ["pending", "contacted", "approved", "rejected"];
const STATUS_LABELS: Record<VolunteerApplicationStatus, string> = {
  pending: "Pending",
  contacted: "Contacted",
  approved: "Approved",
  rejected: "Rejected",
};
const STATUS_STYLES: Record<VolunteerApplicationStatus, string> = {
  pending: "border-amber-200 bg-amber-50 text-amber-800",
  contacted: "border-sky-200 bg-sky-50 text-sky-800",
  approved: "border-emerald-200 bg-emerald-50 text-emerald-800",
  rejected: "border-rose-200 bg-rose-50 text-rose-800",
};
const STATUS_COLORS: Record<VolunteerApplicationStatus, string> = {
  pending: "#f59e0b",
  contacted: "#0ea5e9",
  approved: "#16a34a",
  rejected: "#ef4444",
};
const EMPTY_DASHBOARD: VolunteerApplicationPage["dashboard"] = {
  total: 0,
  newThisMonth: 0,
  statusCounts: { pending: 0, contacted: 0, approved: 0, rejected: 0 },
  roleCounts: [],
  locationCounts: [],
  availabilityOptions: [],
};

function formatDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() ?? "").join("");
}

function donutGradient(counts: Record<VolunteerApplicationStatus, number>, total: number) {
  if (!total) return "conic-gradient(#e2e8f0 0% 100%)";
  let start = 0;
  const segments = STATUSES.map((status) => {
    const end = start + (counts[status] / total) * 100;
    const segment = `${STATUS_COLORS[status]} ${start}% ${end}%`;
    start = end;
    return segment;
  });
  return `conic-gradient(${segments.join(", ")})`;
}

function MetricCard({
  label,
  value,
  detail,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number | string;
  detail: string;
  icon: typeof UsersRound;
  tone: string;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        <span>{label}</span>
        <span className={`flex h-8 w-8 items-center justify-center rounded-full ${tone}`}>
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div className="mt-1 text-2xl font-semibold text-slate-800">{value}</div>
      <div className="mt-1 text-xs text-slate-500">{detail}</div>
    </div>
  );
}

function BreakdownCard({
  title,
  icon: Icon,
  items,
}: {
  title: string;
  icon: typeof UsersRound;
  items: { _id: string; count: number }[];
}) {
  const max = Math.max(1, ...items.map((item) => item.count));
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h2 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-emerald-800">
        <Icon className="h-4 w-4" /> {title}
      </h2>
      {items.length ? (
        <ul className="mt-4 space-y-3">
        {items.slice(0, 5).map((item) => (
            <li key={item._id} className="grid grid-cols-[minmax(0,1fr)_70px_22px] items-center gap-2 text-xs">
              <span className="truncate text-slate-600" title={item._id}>{item._id}</span>
              <span className="h-2 overflow-hidden rounded-full bg-slate-100">
                <span className="block h-full rounded-full bg-emerald-500" style={{ width: `${(item.count / max) * 100}%` }} />
              </span>
              <span className="text-right font-medium text-slate-700">{item.count}</span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-xs text-slate-500">No application data yet.</p>
      )}
    </section>
  );
}

function VolunteerAvatar({ application }: { application: VolunteerApplicationSummary }) {
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoUnavailable, setPhotoUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;
    volunteerApplicationsApi.download(application._id, "photograph")
      .then(({ blob }) => {
        objectUrl = URL.createObjectURL(blob);
        if (active) setPhotoUrl(objectUrl);
        else URL.revokeObjectURL(objectUrl);
      })
      .catch(() => {
        if (active) setPhotoUnavailable(true);
      });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [application._id]);

  return photoUrl ? (
    <img src={photoUrl} alt={`${application.name} volunteer photo`} className="h-8 w-8 shrink-0 rounded-full object-cover" />
  ) : (
    <span
      title={photoUnavailable ? "Applicant photo unavailable" : "Loading applicant photo"}
      aria-label={photoUnavailable ? "Applicant photo unavailable" : "Loading applicant photo"}
      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-[10px] font-semibold text-emerald-800"
    >
      {initials(application.name)}
    </span>
  );
}

function display(value?: string | string[] | boolean | null) {
  if (Array.isArray(value)) return value.length ? value.join(", ") : "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return value?.trim() || "—";
}

function Field({ label, value }: { label: string; value?: string | string[] | boolean | null }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 whitespace-pre-wrap break-words text-sm text-slate-900">{display(value)}</div>
    </div>
  );
}

export default function VolunteerApplicationsPage() {
  const [applications, setApplications] = useState<VolunteerApplicationSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(0);
  const [page, setPage] = useState(1);
  const [reloadToken, setReloadToken] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<VolunteerApplicationStatus | "">("");
  const [role, setRole] = useState("");
  const [city, setCity] = useState("");
  const [availability, setAvailability] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [pageSize, setPageSize] = useState(10);
  const [dashboard, setDashboard] = useState(EMPTY_DASHBOARD);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selected, setSelected] = useState<VolunteerApplication | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [downloading, setDownloading] = useState<VolunteerApplicationFile | null>(null);
  const [officeForm, setOfficeForm] = useState({
    verified: false,
    assignedRole: "",
    assignedArea: "",
    joiningDate: "",
    notes: "",
  });
  const [officeSaving, setOfficeSaving] = useState(false);
  const [officeNotice, setOfficeNotice] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [printing, setPrinting] = useState(false);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setLoadError("");
      volunteerApplicationsApi
        .list({
          status: status || undefined,
          search: search.trim() || undefined,
          role: role || undefined,
          city: city || undefined,
          availability: availability || undefined,
          dateFrom: dateFrom || undefined,
          dateTo: dateTo || undefined,
          page,
          limit: pageSize,
        })
        .then((result) => {
          if (!active) return;
          setApplications(result.applications);
          setTotal(result.total);
          setPages(result.pages);
          setDashboard(result.dashboard ?? EMPTY_DASHBOARD);
        })
        .catch((error: unknown) => {
          if (!active) return;
          setLoadError(error instanceof ApiRequestError ? error.message : "Could not load volunteer applications.");
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, search ? 250 : 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [availability, city, dateFrom, dateTo, page, pageSize, reloadToken, role, search, status]);

  useEffect(() => {
    if (!selectedId) {
      setSelected(null);
      return;
    }
    let active = true;
    setDetailLoading(true);
    volunteerApplicationsApi
      .get(selectedId)
      .then((application) => {
        if (active) {
          setSelected(application);
          setOfficeForm({
            verified: Boolean(application.verified),
            assignedRole: application.assignedRole || "",
            assignedArea: application.assignedArea || "",
            joiningDate: application.joiningDate ? application.joiningDate.slice(0, 10) : "",
            notes: application.notes || "",
          });
          setOfficeNotice("");
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setLoadError(error instanceof ApiRequestError ? error.message : "Could not load application details.");
          setSelectedId(null);
        }
      })
      .finally(() => {
        if (active) setDetailLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedId]);

  const changeStatus = async (id: string, nextStatus: VolunteerApplicationStatus) => {
    const previous = applications;
    setApplications((items) => items.map((item) => item._id === id ? { ...item, status: nextStatus } : item));
    setSelected((item) => item?._id === id ? { ...item, status: nextStatus } : item);
    setUpdatingId(id);
    try {
      const saved = await volunteerApplicationsApi.updateStatus(id, nextStatus);
      setApplications((items) => items.map((item) => item._id === id ? { ...item, status: saved.status } : item));
      setSelected((item) => item?._id === id ? { ...item, status: saved.status } : item);
    } catch (error) {
      setApplications(previous);
      setSelected((item) => item?._id === id
        ? { ...item, status: previous.find((application) => application._id === id)?.status ?? item.status }
        : item);
      setLoadError(error instanceof ApiRequestError ? error.message : "Could not update application status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const downloadFile = async (file: VolunteerApplicationFile) => {
    if (!selected) return;
    setDownloading(file);
    try {
      const result = await volunteerApplicationsApi.download(selected._id, file);
      const url = URL.createObjectURL(result.blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = result.filename || `${selected.code}-${file}`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error) {
      setLoadError(error instanceof ApiRequestError ? error.message : "Could not download the document.");
    } finally {
      setDownloading(null);
    }
  };

  const saveOfficeUse = async () => {
    if (!selected) return;
    setOfficeSaving(true);
    setOfficeNotice("");
    try {
      const updated = await volunteerApplicationsApi.updateOfficeUse(selected._id, {
        verified: officeForm.verified,
        assignedRole: officeForm.assignedRole.trim(),
        assignedArea: officeForm.assignedArea.trim(),
        joiningDate: officeForm.joiningDate || null,
        notes: officeForm.notes.trim(),
      });
      setSelected(updated);
      setApplications((items) =>
        items.map((item) =>
          item._id === updated._id
            ? {
                ...item,
                verified: updated.verified,
                assignedRole: updated.assignedRole,
                assignedArea: updated.assignedArea,
                joiningDate: updated.joiningDate,
              }
            : item
        )
      );
      setOfficeNotice("Office details saved.");
    } catch (error) {
      setLoadError(error instanceof ApiRequestError ? error.message : "Could not save office details.");
    } finally {
      setOfficeSaving(false);
    }
  };

  const handlePrint = async () => {
    if (!selected) return;
    setPrinting(true);
    try {
      const html = await volunteerApplicationsApi.printHtml(selected._id);
      const win = window.open("", "_blank");
      if (win) {
        win.document.write(html);
        win.document.close();
      }
    } catch (error) {
      setLoadError(error instanceof ApiRequestError ? error.message : "Could not load print view.");
    } finally {
      setPrinting(false);
    }
  };

  const handleDelete = async () => {
    if (!selected) return;
    if (!window.confirm(`Delete volunteer application ${selected.code} (${selected.name})?`)) return;
    setDeleting(true);
    try {
      await volunteerApplicationsApi.remove(selected._id);
      setSelectedId(null);
      setSelected(null);
      setReloadToken((v) => v + 1);
    } catch (error) {
      setLoadError(error instanceof ApiRequestError ? error.message : "Could not delete application.");
    } finally {
      setDeleting(false);
    }
  };

  const exportApplications = () => {
    const rows = [
      ["Application ID", "Name", "Phone", "Email", "City", "Role", "Skills", "Status", "Applied"],
      ...applications.map((application) => [
        application.code,
        application.name,
        application.phone,
        application.email,
        application.city,
        application.preferredRole || "",
        application.skills.join(", "),
        STATUS_LABELS[application.status],
        formatDate(application.createdAt),
      ]),
    ];
    downloadCsv("volunteer-applications.csv", rows, {
      title: "Namo Gange Trust — Volunteer Applications",
    });
  };

  const donutStyle = { background: donutGradient(dashboard.statusCounts, dashboard.total) };
  const newThisMonthPercent = dashboard.total
    ? Math.round((dashboard.newThisMonth / dashboard.total) * 100)
    : 0;
  const firstItem = total ? (page - 1) * pageSize + 1 : 0;
  const lastItem = Math.min(page * pageSize, total);

  return (
    <div className="space-y-4 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs font-medium text-slate-500">Volunteers</div>
          <h1 className="mt-1 text-2xl font-semibold text-emerald-800">Volunteers</h1>
          <p className="mt-1 text-sm text-slate-600">Review applications, track follow-ups and manage volunteer status.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setStatus("pending");
              setPage(1);
            }}
            className="inline-flex items-center gap-2 rounded-md bg-indigo-800 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-900"
          >
            <Send className="h-4 w-4" /> Review Pending
          </button>
          <button
            type="button"
            onClick={exportApplications}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Download className="h-4 w-4" /> Export Volunteers
          </button>
          <a
            href={`${PUBLIC_SITE_URL}/volunteer/register`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md bg-emerald-800 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-900"
          >
            <UserPlus className="h-4 w-4" /> Add New Volunteer <ExternalLink className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={() => setReloadToken((current) => current + 1)}
            className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            aria-label="Refresh applications"
            title="Refresh applications"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        <MetricCard label="Total volunteers" value={dashboard.total} detail="Live application data" icon={UsersRound} tone="bg-emerald-50 text-emerald-700" />
        <MetricCard label="New this month" value={dashboard.newThisMonth} detail={`↑ ${newThisMonthPercent}% of total`} icon={UserPlus} tone="bg-sky-50 text-sky-700" />
        <MetricCard label="Approved volunteers" value={dashboard.statusCounts.approved} detail="Approved applications" icon={CheckCircle2} tone="bg-violet-50 text-violet-700" />
        <MetricCard label="Hours contributed" value="—" detail="Not tracked in Voyage yet" icon={Clock3} tone="bg-amber-50 text-amber-700" />
        <MetricCard label="Assignments" value="—" detail="Volunteer dispatch not connected" icon={ClipboardList} tone="bg-cyan-50 text-cyan-700" />
      </div>

      {loadError && <p role="alert" className="rounded-md bg-rose-50 p-3 text-sm text-rose-700">{loadError}</p>}

      <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_260px]">
        <section className="min-w-0 rounded-lg border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative min-w-[220px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Search by name, email or phone"
                className="h-10 w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
              />
            </label>
            <select
              value={status}
              onChange={(event) => {
                setStatus(event.target.value as VolunteerApplicationStatus | "");
                setPage(1);
              }}
              className="h-10 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700"
              aria-label="Filter by status"
            >
              <option value="">All Status</option>
              {STATUSES.map((item) => <option key={item} value={item}>{STATUS_LABELS[item]}</option>)}
            </select>
            <select
              value={role}
              onChange={(event) => { setRole(event.target.value); setPage(1); }}
              className="h-10 max-w-40 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700"
              aria-label="Filter by role"
            >
              <option value="">All Roles</option>
              {dashboard.roleCounts.map((item) => <option key={item._id} value={item._id}>{item._id}</option>)}
            </select>
            <select
              value={city}
              onChange={(event) => { setCity(event.target.value); setPage(1); }}
              className="h-10 max-w-40 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700"
              aria-label="Filter by location"
            >
              <option value="">All Locations</option>
              {dashboard.locationCounts.map((item) => <option key={item._id} value={item._id}>{item._id}</option>)}
            </select>
            <select
              value={availability}
              onChange={(event) => { setAvailability(event.target.value); setPage(1); }}
              className="h-10 max-w-40 rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-700"
              aria-label="Filter by availability"
            >
              <option value="">All Availability</option>
              {dashboard.availabilityOptions.map((item) => <option key={item._id} value={item._id}>{item._id}</option>)}
            </select>
            <button
              type="button"
              onClick={() => setShowFilters((value) => !value)}
              className={`inline-flex h-10 items-center gap-1.5 rounded-md border px-3 text-sm ${showFilters ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-slate-300 text-slate-600 hover:bg-slate-50"}`}
            >
              <Filter className="h-3.5 w-3.5" /> Filters
            </button>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatus("");
                setRole("");
                setCity("");
                setAvailability("");
                setDateFrom("");
                setDateTo("");
                setPage(1);
              }}
              className="h-10 rounded-md border border-slate-300 px-3 text-sm text-slate-600 hover:bg-slate-50"
            >
              Reset
            </button>
          </div>
          {showFilters && (
            <div className="mt-3 flex flex-wrap items-end gap-3 rounded-md bg-slate-50 p-3">
              <label className="grid gap-1 text-xs font-medium text-slate-600">
                Applied from
                <input type="date" value={dateFrom} max={dateTo || undefined} onChange={(event) => { setDateFrom(event.target.value); setPage(1); }} className="h-9 rounded border border-slate-300 bg-white px-2 text-sm" />
              </label>
              <label className="grid gap-1 text-xs font-medium text-slate-600">
                Applied through
                <input type="date" value={dateTo} min={dateFrom || undefined} onChange={(event) => { setDateTo(event.target.value); setPage(1); }} className="h-9 rounded border border-slate-300 bg-white px-2 text-sm" />
              </label>
            </div>
          )}

          <div className="mt-4 flex items-center gap-2 border-b border-slate-200 pb-3">
            <h2 className="text-sm font-semibold text-slate-800">Volunteer Directory</h2>
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
              {total} {total === 1 ? "Application" : "Applications"}
            </span>
          </div>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-xs">
              <thead className="bg-slate-50 uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-2.5 py-3">ID</th>
                  <th className="px-2.5 py-3">Name</th>
                  <th className="px-2.5 py-3">Contact</th>
                  <th className="px-2.5 py-3">Role / Skills</th>
                  <th className="px-2.5 py-3">Location</th>
                  <th className="px-2.5 py-3">Status</th>
                  <th className="px-2.5 py-3">Applied</th>
                  <th className="px-2.5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr><td colSpan={8} className="px-3 py-10 text-center text-slate-500">Loading volunteers…</td></tr>
                ) : applications.length === 0 ? (
                  <tr><td colSpan={8} className="px-3 py-10 text-center text-slate-500">No volunteer applications found.</td></tr>
                ) : applications.map((application) => (
                  <tr key={application._id} className="hover:bg-emerald-50/30">
                    <td className="whitespace-nowrap px-2.5 py-3 font-medium text-emerald-800">{application.code}</td>
                    <td className="px-2.5 py-3">
                      <div className="flex min-w-[145px] items-center gap-2">
                        <VolunteerAvatar application={application} />
                        <span className="min-w-0">
                          <span className="block truncate font-medium text-slate-800">{application.name}</span>
                          <span className="block truncate text-[10px] text-slate-500">{application.email}</span>
                        </span>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-3 text-slate-600">
                      <a className="hover:text-emerald-700" href={`tel:${application.phone}`}>{application.phone}</a>
                    </td>
                    <td className="px-2.5 py-3">
                      <span className="block max-w-[150px] truncate text-slate-700">{application.preferredRole || "Not specified"}</span>
                      <span className="mt-1 block max-w-[150px] truncate rounded bg-amber-50 px-1.5 py-0.5 text-[10px] text-amber-800">{application.skills?.[0] || "No skills listed"}</span>
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-3 text-slate-600"><span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{application.city}</span></td>
                    <td className="px-2.5 py-3">
                      <select
                        value={application.status}
                        disabled={updatingId === application._id}
                        onChange={(event) => void changeStatus(application._id, event.target.value as VolunteerApplicationStatus)}
                        className={`max-w-28 rounded-md border px-2 py-1 text-[10px] font-semibold disabled:opacity-60 ${STATUS_STYLES[application.status]}`}
                        aria-label={`Status for ${application.name}`}
                      >
                        {STATUSES.map((item) => <option key={item} value={item}>{STATUS_LABELS[item]}</option>)}
                      </select>
                    </td>
                    <td className="whitespace-nowrap px-2.5 py-3 text-slate-600">{formatDate(application.createdAt)}</td>
                    <td className="px-2.5 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          setLoadError("");
                          setSelected(null);
                          setSelectedId(application._id);
                        }}
                        className="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-emerald-700"
                        aria-label={`View ${application.name}`}
                        title="View application"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
            <span>Showing {firstItem} to {lastItem} of {total} applications</span>
            <div className="flex items-center gap-2">
              <button type="button" disabled={page <= 1 || loading} onClick={() => setPage((value) => value - 1)} className="rounded border px-2.5 py-1.5 disabled:opacity-40">‹</button>
              <span className="min-w-6 text-center font-medium text-emerald-800">{page}</span>
              <button type="button" disabled={page >= pages || loading} onClick={() => setPage((value) => value + 1)} className="rounded border px-2.5 py-1.5 disabled:opacity-40">›</button>
              <select value={pageSize} onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }} className="ml-1 rounded border bg-white px-2 py-1.5">
                {[10, 25, 50].map((size) => <option key={size} value={size}>{size} per page</option>)}
              </select>
            </div>
          </div>
        </section>

        <aside className="space-y-4">
          <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-700">Volunteer Overview</h2>
              <span className="text-xs text-emerald-700">Live applications</span>
            </div>
            <div className="mt-4 flex items-center gap-4">
              <div className="relative flex h-28 w-28 shrink-0 items-center justify-center rounded-full" style={donutStyle}>
                <div className="flex h-[72px] w-[72px] flex-col items-center justify-center rounded-full bg-white">
                  <span className="text-xl font-semibold text-slate-800">{dashboard.total}</span>
                  <span className="text-[10px] text-slate-500">Total</span>
                </div>
              </div>
              <ul className="min-w-0 flex-1 space-y-2">
                {STATUSES.map((item) => (
                  <li key={item} className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="flex items-center gap-1.5 text-slate-600">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: STATUS_COLORS[item] }} />
                      {STATUS_LABELS[item]}
                    </span>
                    <span className="whitespace-nowrap font-medium text-slate-700">
                      {dashboard.statusCounts[item]} ({dashboard.total ? Math.round((dashboard.statusCounts[item] / dashboard.total) * 100) : 0}%)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
          <BreakdownCard title="Volunteers by role" icon={UsersRound} items={dashboard.roleCounts} />
          <BreakdownCard title="Top locations" icon={MapPin} items={dashboard.locationCounts} />
          <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-emerald-800">Quick Actions</h2>
            <div className="mt-3 space-y-1">
              <button
                type="button"
                onClick={() => { setStatus("pending"); setPage(1); }}
                className="flex w-full items-center justify-between rounded px-1 py-2 text-left text-xs text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <span className="inline-flex items-center gap-2"><Send className="h-3.5 w-3.5" /> Review pending applications</span><span>›</span>
              </button>
              <button
                type="button"
                onClick={exportApplications}
                className="flex w-full items-center justify-between rounded px-1 py-2 text-left text-xs text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <span className="inline-flex items-center gap-2"><Download className="h-3.5 w-3.5" /> Export current results</span><span>›</span>
              </button>
              <a
                href={`${PUBLIC_SITE_URL}/volunteer/register`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded px-1 py-2 text-xs text-slate-700 hover:bg-emerald-50 hover:text-emerald-800"
              >
                <span className="inline-flex items-center gap-2"><UserPlus className="h-3.5 w-3.5" /> Open registration form</span><span>›</span>
              </a>
            </div>
          </section>
        </aside>
      </div>

      <Modal
        isOpen={Boolean(selectedId)}
        onClose={() => {
          setSelectedId(null);
          setSelected(null);
        }}
        title={selected ? `${selected.name} · ${selected.code}` : "Volunteer application"}
        size="lg"
      >
        {detailLoading || !selected ? (
          <div className="py-10 text-center text-sm text-slate-500">Loading application details…</div>
        ) : (
          <div className="space-y-5">
            {loadError && <p role="alert" className="rounded-md bg-rose-50 p-3 text-sm text-rose-700">{loadError}</p>}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <a href={`tel:${selected.phone}`} className="inline-flex items-center gap-2 rounded-md bg-sky-50 px-3 py-2 text-sm font-medium text-sky-800">
                  <Phone className="h-4 w-4" /> Call
                </a>
                <a href={`mailto:${selected.email}`} className="inline-flex items-center gap-2 rounded-md bg-slate-100 px-3 py-2 text-sm font-medium text-slate-800">
                  <Mail className="h-4 w-4" /> Email
                </a>
                <button
                  type="button"
                  disabled={printing}
                  onClick={() => void handlePrint()}
                  className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                >
                  <Printer className="h-4 w-4" /> {printing ? "Loading…" : "Print Form"}
                </button>
                <button
                  type="button"
                  disabled={deleting}
                  onClick={() => void handleDelete()}
                  className="inline-flex items-center gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100 disabled:opacity-60"
                >
                  <Trash2 className="h-4 w-4" /> {deleting ? "Deleting…" : "Delete"}
                </button>
              </div>
              <select
                value={selected.status}
                disabled={updatingId === selected._id}
                onChange={(event) => void changeStatus(selected._id, event.target.value as VolunteerApplicationStatus)}
                className={`rounded-full border px-3 py-2 text-sm font-semibold disabled:opacity-60 ${STATUS_STYLES[selected.status]}`}
                aria-label="Update application status"
              >
                {STATUSES.map((item) => <option key={item} value={item}>{STATUS_LABELS[item]}</option>)}
              </select>
            </div>

            <section>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">Personal details</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                <Field label="Name" value={selected.name} />
                <Field label="Phone" value={selected.phone} />
                <Field label="Email" value={selected.email} />
                <Field label="WhatsApp" value={selected.whatsappPhone} />
                <Field label="Date of birth" value={selected.dateOfBirth ? formatDate(selected.dateOfBirth) : undefined} />
                <Field label="Gender" value={selected.gender} />
                <Field label="Blood group" value={selected.bloodGroup} />
                <Field label="Occupation" value={selected.occupation} />
                <Field label="Organisation" value={selected.organisation} />
                <Field label="Address" value={selected.address} />
                <Field label="City" value={selected.city} />
                <Field label="State / PIN" value={[selected.state, selected.pincode].filter(Boolean).join(" / ")} />
              </div>
            </section>

            <section>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">Volunteering preferences</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                <Field label="Preferred role" value={selected.preferredRole} />
                <Field label="Volunteer areas" value={selected.volunteerAreas} />
                <Field label="Skills" value={selected.skills} />
                <Field label="Availability days" value={selected.availabilityDays} />
                <Field label="Preferred times" value={selected.preferredTimes} />
                <Field label="Schedule preference" value={selected.schedulePreference} />
                <Field label="Hours per week" value={selected.hoursPerWeek} />
                <Field label="Languages" value={selected.languagesKnown} />
                <Field label="Emergency on-call" value={selected.emergencyOnCall} />
                <Field label="Field cases" value={selected.canParticipateFieldCases} />
                <Field label="Own vehicle" value={selected.ownVehicle} />
                <Field label="Volunteered before" value={selected.volunteeredBefore} />
                <Field label="Previous organisation / role" value={selected.previousOrganisationRole} />
                <Field label="Experience" value={selected.experience} />
                <Field label="Motivation" value={selected.motivation} />
              </div>
            </section>

            <section>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">Emergency contact & verification</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                <Field label="Emergency contact" value={selected.emergencyContact?.name} />
                <Field label="Relationship" value={selected.emergencyContact?.relationship} />
                <Field label="Emergency phone" value={selected.emergencyContact?.phone} />
                <Field label="ID proof type" value={selected.idProofType} />
                <Field label="ID proof number" value={selected.idProofNumber} />
                <Field label="Declaration accepted" value={selected.declarationAccepted} />
                <Field label="Submitted" value={formatDate(selected.createdAt)} />
              </div>
              {selected.idProofScan && (
                <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-800">
                      <ShieldCheck className="h-4 w-4 text-emerald-600" />
                      AI / OCR ID Proof Verification ({selected.idProofScan.source?.toUpperCase() || "SCAN"})
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        selected.idProofScan.isValidFormat
                          ? "bg-emerald-100 text-emerald-800"
                          : selected.idProofScan.scanned
                            ? "bg-amber-100 text-amber-800"
                            : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {selected.idProofScan.isValidFormat
                        ? "Valid Format"
                        : selected.idProofScan.scanned
                          ? "Needs Manual Check"
                          : "Unscanned"}
                    </span>
                  </div>
                  <div className="mt-2 grid gap-1 sm:grid-cols-3 text-slate-700">
                    <div>Type: <b>{selected.idProofScan.documentType || "—"}</b></div>
                    <div>Detected No.: <b>{selected.idProofScan.displayNumber || selected.idProofScan.idNumber || "—"}</b></div>
                    <div>Confidence: <b>{selected.idProofScan.confidence || "—"}</b></div>
                  </div>
                  {selected.idProofScan.hint && (
                    <p className="mt-1 text-slate-600">{selected.idProofScan.hint}</p>
                  )}
                </div>
              )}
            </section>

            <section className="rounded-lg border border-slate-200 bg-slate-50 p-3">
              <div className="mb-2 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-slate-900">For Office Use Only</h3>
                {officeNotice && <span className="text-xs font-medium text-emerald-700">{officeNotice}</span>}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="flex items-center gap-2 text-sm font-medium text-slate-800 sm:col-span-2">
                  <input
                    type="checkbox"
                    checked={officeForm.verified}
                    onChange={(e) => setOfficeForm((prev) => ({ ...prev, verified: e.target.checked }))}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  Documents &amp; background verified
                </label>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Assigned Role</label>
                  <input
                    type="text"
                    value={officeForm.assignedRole}
                    onChange={(e) => setOfficeForm((prev) => ({ ...prev, assignedRole: e.target.value }))}
                    placeholder="e.g. Field Coordinator"
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Assigned Area</label>
                  <input
                    type="text"
                    value={officeForm.assignedArea}
                    onChange={(e) => setOfficeForm((prev) => ({ ...prev, assignedArea: e.target.value }))}
                    placeholder="e.g. Ghaziabad / Noida"
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Joining Date</label>
                  <input
                    type="date"
                    value={officeForm.joiningDate}
                    onChange={(e) => setOfficeForm((prev) => ({ ...prev, joiningDate: e.target.value }))}
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600">Office Notes</label>
                  <input
                    type="text"
                    value={officeForm.notes}
                    onChange={(e) => setOfficeForm((prev) => ({ ...prev, notes: e.target.value }))}
                    placeholder="Screening notes"
                    className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-slate-900"
                  />
                </div>
              </div>
              <div className="mt-3 flex justify-end">
                <button
                  type="button"
                  disabled={officeSaving}
                  onClick={() => void saveOfficeUse()}
                  className="rounded-md bg-[#0b2a6b] px-3.5 py-1.5 text-xs font-semibold text-white hover:brightness-110 disabled:opacity-60"
                >
                  {officeSaving ? "Saving…" : "Save Office Details"}
                </button>
              </div>
            </section>

            <section>
              <h3 className="mb-2 text-sm font-semibold text-slate-900">Documents</h3>
              <div className="flex flex-wrap gap-2">
                {(["photograph", "idProof"] as const).map((file) => (
                  <button
                    key={file}
                    type="button"
                    disabled={!selected.documents[file] || downloading === file}
                    onClick={() => void downloadFile(file)}
                    className="inline-flex items-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    {downloading === file ? "Downloading…" : file === "idProof" ? "Download ID proof" : "Download photograph"}
                  </button>
                ))}
              </div>
            </section>
          </div>
        )}
      </Modal>
    </div>
  );
}
