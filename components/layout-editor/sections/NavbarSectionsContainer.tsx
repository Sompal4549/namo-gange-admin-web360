"use client";

import { useState } from "react";
import Image from "next/image";
import {
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  CheckCircle2,
  Download,
  Upload,
  FileText,
  ExternalLink,
} from "lucide-react";
import { uploadApi } from "@/lib/uploadApi";
import { showUploadError } from "@/lib/uploadLimit";
import { SectionTitle } from "@/components/pages-cms/section-editor";
import { SectionHeader } from "@/components/home2/common/SectionHeader";

function getFileName(url: string): string {
  if (!url) return "";
  try {
    const cleanUrl = url.split("?")[0];
    const parts = cleanUrl.split("/");
    const raw = parts[parts.length - 1];
    return decodeURIComponent(raw) || url;
  } catch {
    return url;
  }
}

const ROUTE_PRESETS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about-us" },
  { label: "Our Services", href: "/services" },
  { label: "International", href: "/international" },
  { label: "Pre-Booking", href: "/pre-booking" },
  { label: "Process", href: "/how-it-works" },
  { label: "Service Areas", href: "/service-areas" },
  { label: "Blog", href: "/resources" },
  { label: "Contact Us", href: "/contact-us" },
  { label: "Career", href: "/careers" },
];

interface NavbarSectionsContainerProps {
  navigation: { items: Array<{ label: string; href: string }> };
  setNavigation: React.Dispatch<React.SetStateAction<{ items: Array<{ label: string; href: string }> }>>;
  ctaLabel: string;
  setCtaLabel: (label: string) => void;
  ctaHref: string;
  setCtaHref: (href: string) => void;
  downloads: { title: string; items: Array<{ name: string; file: string }> };
  setDownloads: React.Dispatch<React.SetStateAction<{ title: string; items: Array<{ name: string; file: string }> }>>;
}

export function NavbarSectionsContainer({
  navigation,
  setNavigation,
  ctaLabel,
  setCtaLabel,
  ctaHref,
  setCtaHref,
  downloads,
  setDownloads,
}: NavbarSectionsContainerProps) {
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set([0, 1, 2, 3]));
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const expandAll = () => setOpenIndices(new Set([0, 1, 2, 3]));
  const collapseAll = () => setOpenIndices(new Set());

  const updateItem = (index: number, key: string, value: string) => {
    setNavigation((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { items: next };
    });
  };

  const addItem = (preset?: { label: string; href: string }) => {
    const newItem = preset || { label: "New Page", href: "/" };
    setNavigation((prev) => ({ items: [...prev.items, newItem] }));
  };

  const removeItem = (index: number) => {
    setNavigation((prev) => ({ items: prev.items.filter((_, i) => i !== index) }));
  };

  const moveItem = (index: number, direction: "up" | "down") => {
    setNavigation((prev) => {
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.items.length) return prev;
      const next = [...prev.items];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return { items: next };
    });
  };

  const addDownloadItem = () => {
    if (downloads.items.length >= 20) return;
    setDownloads((prev) => ({
      ...prev,
      items: [...prev.items, { name: "", file: "" }],
    }));
  };

  const removeDownloadItem = (index: number) => {
    setDownloads((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateDownloadItem = (index: number, key: "name" | "file", value: string) => {
    setDownloads((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, items: next };
    });
  };

  const moveDownloadItem = (index: number, direction: "up" | "down") => {
    setDownloads((prev) => {
      const targetIndex = direction === "up" ? index - 1 : index + 1;
      if (targetIndex < 0 || targetIndex >= prev.items.length) return prev;
      const next = [...prev.items];
      const temp = next[index];
      next[index] = next[targetIndex];
      next[targetIndex] = temp;
      return { ...prev, items: next };
    });
  };

  const handleFileUpload = async (index: number, file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      showUploadError("File size exceeds 5 MB. Please select a file smaller than 5 MB.");
      return;
    }

    try {
      setUploadingIdx(index);
      const result = await uploadApi.file(file, "namo-gange/downloads");
      if (!result?.url) throw new Error("Upload did not return a valid file URL.");
      updateDownloadItem(index, "file", result.url);
    } catch (err) {
      showUploadError(err, "Failed to upload file.");
    } finally {
      setUploadingIdx(null);
    }
  };

  return (
    <section className="flex shrink-0 flex-col shadow-[0_1px_3px_0_rgba(0,0,0,0.02),0_0_0_1px_rgba(27,31,35,0.15)] bg-white px-[16px] py-[9px]">
      <div className="flex shrink-0 items-start justify-between">
        <SectionTitle number={2} title="Page Sections" />
        <span className="text-[9.5px] font-semibold text-[#0b2a6b]">4 sections</span>
      </div>

      {/* Expand / Collapse Header */}
      <div className="mt-[10px] flex items-center justify-between border-b border-[#f1f5f9] pb-[8px] mb-[12px]">
        <span className="text-[10.5px] font-bold text-[#1e293b]">Navbar Sections (4)</span>
        <div className="flex items-center gap-[6px]">
          <button
            type="button"
            onClick={expandAll}
            className="text-[9.5px] font-semibold text-[#0b2a6b] hover:underline"
          >
            Expand All
          </button>
          <span className="text-[#cbd5e1]">|</span>
          <button
            type="button"
            onClick={collapseAll}
            className="text-[9.5px] font-semibold text-[#64748b] hover:underline"
          >
            Collapse All
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-[10px]">
        {/* 1. Brand & Logo */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={1}
            title="Header Brand & Logo Settings"
            isOpen={openIndices.has(0)}
            onToggle={() => toggleAccordion(0)}
            enabled={true}
            onEnabledChange={() => {}}
            badge="Brand Logo"
          />

          {openIndices.has(0) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative h-12 w-44 shrink-0 rounded-lg border border-slate-200 bg-white p-1 grid place-items-center">
                  <Image
                    src="https://res.cloudinary.com/dsqgioprw/image/upload/v1794222057/namo-gange/branding/namo-gange-logo.png"
                    alt="Logo"
                    fill
                    unoptimized
                    className="object-contain"
                    sizes="176px"
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-xs font-semibold text-slate-700">Logo File Source (Cloudinary CDN)</label>
                  <input
                    type="text"
                    disabled
                    value="https://res.cloudinary.com/dsqgioprw/image/upload/v1794222057/namo-gange/branding/namo-gange-logo.png"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono text-slate-700"
                  />
                  <p className="mt-1 text-[11px] text-slate-400">Header logo with navy typography on white sticky background (Cloudinary CDN).</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. Menu Navigation Links */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={2}
            title="Header Menu Navigation Links"
            isOpen={openIndices.has(1)}
            onToggle={() => toggleAccordion(1)}
            enabled={true}
            onEnabledChange={() => {}}
            badge={`${navigation.items.length} Links`}
          />

          {openIndices.has(1) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-4">
              {/* Top toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-medium text-slate-400">Add Preset:</span>
                  {ROUTE_PRESETS.map((p) => {
                    const exists = navigation.items.some((i) => i.href === p.href);
                    return (
                      <button
                        key={p.href}
                        type="button"
                        disabled={exists}
                        onClick={() => addItem(p)}
                        className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10.5px] font-medium transition ${
                          exists
                            ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
                            : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                        }`}
                      >
                        {exists ? <CheckCircle2 className="h-2.5 w-2.5 text-emerald-500" /> : "+"}
                        {p.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => addItem()}
                  className="inline-flex items-center gap-1 rounded-md bg-[#032566] px-2.5 py-1 text-xs font-semibold text-white shadow-2xs hover:bg-[#021a4d]"
                >
                  <Plus className="h-3 w-3" />
                  Add Custom Link
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                {navigation.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/50 p-2 hover:border-slate-300"
                  >
                    {/* Up/Down buttons */}
                    <div className="flex flex-col items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, "up")}
                        className="grid h-4 w-4 place-items-center text-slate-400 hover:text-slate-800 disabled:opacity-20"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === navigation.items.length - 1}
                        onClick={() => moveItem(idx, "down")}
                        className="grid h-4 w-4 place-items-center text-slate-400 hover:text-slate-800 disabled:opacity-20"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>

                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-white border border-slate-200 text-[10.5px] font-bold text-slate-600">
                      {idx + 1}
                    </span>

                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateItem(idx, "label", e.target.value)}
                      placeholder="Label"
                      className="w-1/3 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                    />

                    <input
                      type="text"
                      value={item.href}
                      onChange={(e) => updateItem(idx, "href", e.target.value)}
                      placeholder="/route"
                      className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono text-slate-800 focus:border-[#032566]"
                    />

                    <button
                      type="button"
                      onClick={() => removeItem(idx)}
                      className="grid h-6 w-6 shrink-0 place-items-center text-slate-400 hover:text-rose-600"
                      title="Remove"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 3. Header Action CTA */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={3}
            title="Header Action Button (CTA)"
            isOpen={openIndices.has(2)}
            onToggle={() => toggleAccordion(2)}
            enabled={true}
            onEnabledChange={() => {}}
            badge="CTA Button"
          />

          {openIndices.has(2) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Primary Button Label</label>
                  <input
                    type="text"
                    value={ctaLabel}
                    onChange={(e) => setCtaLabel(e.target.value)}
                    placeholder="Request a Service"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Primary Button Link</label>
                  <input
                    type="text"
                    value={ctaHref}
                    onChange={(e) => setCtaHref(e.target.value)}
                    placeholder="/contact-us"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 4. Header Downloads */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={4}
            title="Header Downloads"
            isOpen={openIndices.has(3)}
            onToggle={() => toggleAccordion(3)}
            enabled={true}
            onEnabledChange={() => {}}
            badge={`${downloads.items.length} Files`}
          />

          {openIndices.has(3) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-4">
              {/* Menu Heading input & hint */}
              <div>
                <label className="block text-xs font-semibold text-slate-700">Menu Heading</label>
                <input
                  type="text"
                  maxLength={60}
                  value={downloads.title}
                  onChange={(e) => setDownloads((prev) => ({ ...prev, title: e.target.value }))}
                  placeholder="Downloads"
                  className="mt-1 w-full max-w-sm rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Files shown in the download menu next to the header button. Leave empty to hide the download icon.
                </p>
              </div>

              {/* Top toolbar */}
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <span className="text-[11px] font-medium text-slate-500">
                  Download Items ({downloads.items.length}/20)
                </span>
                {downloads.items.length < 20 && (
                  <button
                    type="button"
                    onClick={addDownloadItem}
                    className="inline-flex items-center gap-1 rounded-md bg-[#032566] px-2.5 py-1 text-xs font-semibold text-white shadow-2xs hover:bg-[#021a4d]"
                  >
                    <Plus className="h-3 w-3" />
                    Add Download Item
                  </button>
                )}
              </div>

              {/* Items List */}
              {downloads.items.length === 0 ? (
                <div className="rounded-lg border border-dashed border-slate-200 py-6 text-center">
                  <Download className="mx-auto h-6 w-6 text-slate-300" />
                  <p className="mt-1.5 text-xs text-slate-500">No download items added yet.</p>
                  <button
                    type="button"
                    onClick={addDownloadItem}
                    className="mt-2.5 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs"
                  >
                    <Plus className="h-3 w-3" />
                    Add Download Item
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  {downloads.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/50 p-2 hover:border-slate-300"
                    >
                      {/* Up/Down buttons */}
                      <div className="flex flex-col items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveDownloadItem(idx, "up")}
                          className="grid h-4 w-4 place-items-center text-slate-400 hover:text-slate-800 disabled:opacity-20"
                          title="Move Up"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === downloads.items.length - 1}
                          onClick={() => moveDownloadItem(idx, "down")}
                          className="grid h-4 w-4 place-items-center text-slate-400 hover:text-slate-800 disabled:opacity-20"
                          title="Move Down"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Index badge */}
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-white border border-slate-200 text-[10.5px] font-bold text-slate-600">
                        {idx + 1}
                      </span>

                      {/* Name input */}
                      <input
                        type="text"
                        maxLength={80}
                        value={item.name}
                        onChange={(e) => updateDownloadItem(idx, "name", e.target.value)}
                        placeholder="e.g. Brochure"
                        className="w-1/3 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                      />

                      {/* File area */}
                      <div className="flex-1 min-w-0">
                        {uploadingIdx === idx ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-medium text-blue-700">
                            <span className="h-3 w-3 animate-spin rounded-full border-2 border-blue-600 border-t-transparent" />
                            Uploading…
                          </span>
                        ) : item.file ? (
                          <div className="flex items-center gap-2 min-w-0">
                            <a
                              href={item.file}
                              target="_blank"
                              rel="noopener noreferrer"
                              title={item.file}
                              className="inline-flex items-center gap-1 truncate rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-mono text-blue-600 hover:text-blue-800 hover:border-blue-300"
                            >
                              <FileText className="h-3 w-3 shrink-0 text-slate-400" />
                              <span className="truncate max-w-[150px] sm:max-w-[200px]">{getFileName(item.file)}</span>
                              <ExternalLink className="h-2.5 w-2.5 shrink-0 opacity-70" />
                            </a>
                            <label className="cursor-pointer shrink-0 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 shadow-2xs">
                              Replace
                              <input
                                type="file"
                                className="hidden"
                                accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.csv"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) void handleFileUpload(idx, file);
                                  e.target.value = "";
                                }}
                              />
                            </label>
                          </div>
                        ) : (
                          <label className="cursor-pointer inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 bg-white px-2 py-1 text-[11px] font-medium text-slate-600 hover:border-[#032566] hover:text-[#032566]">
                            <Upload className="h-3 w-3" />
                            Upload File
                            <input
                              type="file"
                              className="hidden"
                              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.csv"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) void handleFileUpload(idx, file);
                                e.target.value = "";
                              }}
                            />
                          </label>
                        )}
                      </div>

                      {/* Remove button */}
                      <button
                        type="button"
                        onClick={() => removeDownloadItem(idx)}
                        className="grid h-6 w-6 shrink-0 place-items-center text-slate-400 hover:text-rose-600"
                        title="Remove"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

