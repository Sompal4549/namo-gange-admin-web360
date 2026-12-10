"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Menu,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  Sparkles,
  ExternalLink,
  Layers,
  ArrowRight,
  Sliders,
  CheckCircle2,
} from "lucide-react";
import { LayoutHeader } from "./LayoutHeader";
import { useLayoutCms } from "./useLayoutCms";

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

export default function NavbarEditor() {
  const {
    loading,
    saving,
    navigation,
    setNavigation,
    ctaLabel,
    setCtaLabel,
    ctaHref,
    setCtaHref,
    contact,
    saveSection,
    resetToDefaults,
  } = useLayoutCms();

  const handleSave = async () => {
    await saveSection("navigation", {
      isActive: true,
      ctaLabel,
      ctaHref,
      items: navigation.items,
    });
  };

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

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
          <p className="mt-3 text-sm text-slate-500">Loading Navbar settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <LayoutHeader
        title="Navbar & Header Navigation"
        description="Configure main website navigation links, menu hierarchy, logo branding, and header CTA buttons."
        saving={saving}
        onSave={handleSave}
        onReset={resetToDefaults}
      />

      <div className="mx-auto max-w-6xl px-6 py-6 space-y-6">
        {/* Live Interactive Navbar Preview */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">Live Header Preview</h2>
            </div>
            <span className="text-[11px] text-slate-400">Desktop Sticky View</span>
          </div>

          <div className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between gap-4">
              {/* Logo Preview */}
              <div className="flex items-center gap-2">
                <div className="relative h-9 w-36">
                  <Image
                    src="https://res.cloudinary.com/dsqgioprw/image/upload/v1794222057/namo-gange/branding/namo-gange-logo.png"
                    alt="Namo Gange Trust"
                    fill
                    unoptimized
                    className="object-contain"
                    sizes="144px"
                    priority
                  />
                </div>
              </div>

              {/* Navigation Links Preview */}
              <div className="hidden lg:flex items-center gap-1 xl:gap-2">
                {navigation.items.slice(0, 7).map((item, idx) => (
                  <span
                    key={idx}
                    className={`px-2.5 py-1 text-xs font-semibold rounded-md transition ${idx === 0 ? "text-[#032566] bg-blue-50/60" : "text-slate-600 hover:text-slate-900"
                      }`}
                  >
                    {item.label}
                  </span>
                ))}
                {navigation.items.length > 7 && (
                  <span className="text-xs text-slate-400 font-medium">+{navigation.items.length - 7} more</span>
                )}
              </div>

              {/* Action Button Preview */}
              <div className="flex items-center gap-3">
                <span className="flex items-center gap-1.5 rounded-lg bg-[#032566] px-4 py-2 text-xs font-semibold text-white shadow-xs">
                  {ctaLabel}
                  <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Card 1: Navigation Menu Items */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-[#032566]">
                <Menu className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Header Menu Links</h2>
                <p className="text-xs text-slate-500">
                  Arrange and edit the navigation links displayed in the desktop header and mobile drawer ({navigation.items.length} links).
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => addItem()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#032566] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#021a4d] transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Menu Link
            </button>
          </div>

          {/* Quick Presets */}
          <div className="mt-4 flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400">Quick add default:</span>
            {ROUTE_PRESETS.map((preset) => {
              const alreadyExists = navigation.items.some((item) => item.href === preset.href);
              return (
                <button
                  key={preset.href}
                  type="button"
                  disabled={alreadyExists}
                  onClick={() => addItem(preset)}
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${alreadyExists
                    ? "border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-2xs"
                    }`}
                >
                  {alreadyExists ? <CheckCircle2 className="h-3 w-3 text-emerald-500" /> : "+"}
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Links List */}
          <div className="mt-5 space-y-2.5">
            {navigation.items.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-3 rounded-xl border border-slate-200/90 bg-slate-50/50 p-3.5 hover:border-slate-300 transition"
              >
                {/* Reorder Buttons */}
                <div className="flex flex-col items-center gap-0.5">
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => moveItem(index, "up")}
                    className="grid h-5 w-5 place-items-center rounded text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-30 disabled:pointer-events-none"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={index === navigation.items.length - 1}
                    onClick={() => moveItem(index, "down")}
                    className="grid h-5 w-5 place-items-center rounded text-slate-400 hover:bg-white hover:text-slate-700 disabled:opacity-30 disabled:pointer-events-none"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Index Badge */}
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-2xs">
                  {index + 1}
                </span>

                {/* Label Input */}
                <div className="w-1/3">
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Link Label</label>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => updateItem(index, "label", e.target.value)}
                    placeholder="e.g. Services"
                    className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                  />
                </div>

                {/* URL / Path Input */}
                <div className="flex-1">
                  <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Target URL / Path</label>
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) => updateItem(index, "href", e.target.value)}
                    placeholder="/services"
                    className="mt-0.5 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-mono text-slate-800 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                  />
                </div>

                {/* Remove Button */}
                <div className="self-end pb-0.5">
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition"
                    title="Remove Link"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Card 2: CTA Action Button Settings */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <Sliders className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Header Call-to-Action (CTA) Button</h2>
              <p className="text-xs text-slate-500">Configure the highlighted action button in the top right corner of the header.</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Button Label</label>
              <input
                type="text"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                placeholder="Request a Service"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566] focus:ring-2 focus:ring-[#032566]/10"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Button Link</label>
              <input
                type="text"
                value={ctaHref}
                onChange={(e) => setCtaHref(e.target.value)}
                placeholder="/contact-us"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-[#032566] focus:ring-2 focus:ring-[#032566]/10"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

