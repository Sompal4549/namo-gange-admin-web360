"use client";

import { useState } from "react";
import Image from "next/image";
import {
  PanelBottom,
  Sparkles,
  Phone,
  Building,
  Link2,
  FileText,
  MapPin,
  Shield,
  HelpCircle,
  Plus,
  Trash2,
  ChevronRight,
} from "lucide-react";
import { LayoutHeader } from "./LayoutHeader";
import { useLayoutCms } from "./useLayoutCms";

const FOOTER_ICONS = [
  { key: "svc-car", label: "Transportation (Ambulance/Car)" },
  { key: "svc-document", label: "Documentation & Legal" },
  { key: "svc-temple", label: "Rituals & Temple" },
  { key: "svc-box", label: "Freezer Box / Mortuary" },
  { key: "svc-pandit", label: "Pandit / Purohit" },
  { key: "svc-plane", label: "International Repatriation" },
  { key: "svc-care", label: "Elder Care / Support" },
  { key: "svc-family", label: "Family / Pre-Planning" },
  { key: "res-ritual", label: "Ritual Knowledge" },
  { key: "res-knowledge", label: "Knowledge Center" },
  { key: "res-forms", label: "Forms & Downloads" },
  { key: "res-privacy", label: "Privacy Policy" },
  { key: "res-terms", label: "Terms & Conditions" },
  { key: "res-refund", label: "Refund Policy" },
  { key: "res-disclaimer", label: "Disclaimer" },
];

export default function FooterEditor() {
  const {
    loading,
    saving,
    footerEnquiry,
    setFooterEnquiry,
    footerBrand,
    setFooterBrand,
    footerQuickLinks,
    setFooterQuickLinks,
    footerServices,
    setFooterServices,
    footerResources,
    setFooterResources,
    footerOffices,
    setFooterOffices,
    footerBottom,
    setFooterBottom,
    saveMultiple,
    resetToDefaults,
  } = useLayoutCms();

  const handleSave = async () => {
    await saveMultiple(
      {
        footerEnquiry: { isActive: true, ...footerEnquiry },
        footerBrand: { isActive: true, ...footerBrand },
        footerQuickLinks: { isActive: true, ...footerQuickLinks },
        footerServices: { isActive: true, ...footerServices },
        footerResources: { isActive: true, ...footerResources },
        footerOffices: { isActive: true, ...footerOffices },
        footerBottom: { isActive: true, ...footerBottom },
      },
      "Footer Saved"
    );
  };

  const updateEnquiry = (key: string, value: string) => {
    setFooterEnquiry((prev) => ({ ...prev, [key]: value }));
  };

  const updateBrand = (key: string, value: string) => {
    setFooterBrand((prev) => ({ ...prev, [key]: value }));
  };

  const updateBottom = (key: string, value: string) => {
    setFooterBottom((prev) => ({ ...prev, [key]: value }));
  };

  // Quick Links
  const updateQuickLink = (index: number, key: "label" | "href", value: string) => {
    setFooterQuickLinks((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, items: next };
    });
  };

  // The footer has 6 slots for Resources (the design): remove a link here to bring the next one up into the footer
  const removeResourceLink = (index: number) => {
    setFooterResources((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const addQuickLink = () => {
    setFooterQuickLinks((prev) => ({
      ...prev,
      items: [...prev.items, { label: "New Link", href: "/" }],
    }));
  };

  const removeQuickLink = (index: number) => {
    setFooterQuickLinks((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  // Services
  const updateServiceLink = (index: number, key: "label" | "href" | "iconName", value: string) => {
    setFooterServices((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, items: next };
    });
  };

  // Resources
  const updateResourceLink = (index: number, key: "label" | "href" | "iconName", value: string) => {
    setFooterResources((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, items: next };
    });
  };

  // Offices
  const updateOffice = (index: number, key: "title" | "address", value: string) => {
    setFooterOffices((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, items: next };
    });
  };

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
          <p className="mt-3 text-sm text-slate-500">Loading Footer settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <LayoutHeader
        title="Footer & Company Details"
        description="Edit the complete website footer: Enquiry CTA band, brand information, Quick Links, Services, Resources, Offices, and Copyright."
        saving={saving}
        onSave={handleSave}
        onReset={resetToDefaults}
      />

      <div className="mx-auto max-w-6xl px-6 py-6 space-y-6">
        {/* Live Preview Summary */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">Footer Structure Overview</h2>
            </div>
            <span className="text-[11px] text-slate-400">7 Connected Sections</span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
              <span className="text-[10px] font-bold uppercase text-slate-400">Band 1</span>
              <p className="text-xs font-bold text-slate-800 mt-1">Enquiry CTA Banner</p>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">{footerEnquiry.title} {footerEnquiry.titleAccent}</p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
              <span className="text-[10px] font-bold uppercase text-slate-400">Column 1</span>
              <p className="text-xs font-bold text-slate-800 mt-1">Brand & Mission</p>
              <p className="text-[11px] text-slate-500 truncate mt-0.5">{footerBrand.companyName}</p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
              <span className="text-[10px] font-bold uppercase text-slate-400">Columns 2 & 3</span>
              <p className="text-xs font-bold text-slate-800 mt-1">Services & Resources</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{footerServices.items.length} Services · {footerResources.items.length} Resources</p>
            </div>
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3">
              <span className="text-[10px] font-bold uppercase text-slate-400">Column 4 & Bottom</span>
              <p className="text-xs font-bold text-slate-800 mt-1">Offices & Copyright</p>
              <p className="text-[11px] text-slate-500 mt-0.5">{footerOffices.items.length} Worldwide Locations</p>
            </div>
          </div>
        </div>

        {/* Section 1: Enquiry Band */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Phone className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">1. Top Enquiry CTA Band</h2>
              <p className="text-xs text-slate-500">The gold-bordered consultation banner directly above the footer links.</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Banner Heading</label>
              <input
                type="text"
                value={footerEnquiry.title || ""}
                onChange={(e) => updateEnquiry("title", e.target.value)}
                placeholder="Need Assistance or Have a"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Heading Accent (Highlighted Gold)</label>
              <input
                type="text"
                value={footerEnquiry.titleAccent || ""}
                onChange={(e) => updateEnquiry("titleAccent", e.target.value)}
                placeholder="Service Enquiry?"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-amber-600 font-semibold focus:border-[#032566]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Consultation Button Text</label>
              <input
                type="text"
                value={footerEnquiry.bookLabel || ""}
                onChange={(e) => updateEnquiry("bookLabel", e.target.value)}
                placeholder="Book a Consultation"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Consultation Button Link</label>
              <input
                type="text"
                value={footerEnquiry.bookHref || ""}
                onChange={(e) => updateEnquiry("bookHref", e.target.value)}
                placeholder="/contact-us"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-[#032566]"
              />
            </div>
          </div>
        </div>

        {/* Section 2: Brand & About Column */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-[#032566]">
              <Building className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">2. Brand & Mission Column</h2>
              <p className="text-xs text-slate-500">Leftmost footer column with logo, tagline, company name, and intro paragraph.</p>
            </div>
          </div>

          <div className="mt-5 space-y-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center p-3.5 rounded-xl border border-slate-200 bg-slate-50/50">
              <div className="relative h-12 w-44 shrink-0 rounded-lg border border-slate-700 bg-[#021333] p-1 grid place-items-center">
                <Image
                  src="https://res.cloudinary.com/dsqgioprw/image/upload/v1794222051/namo-gange/footer/logo-white.png"
                  alt="Footer Logo"
                  fill
                  unoptimized
                  className="object-contain"
                  sizes="176px"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-semibold text-slate-700">Footer Logo Source (Cloudinary CDN)</label>
                <input
                  type="text"
                  disabled
                  value="https://res.cloudinary.com/dsqgioprw/image/upload/v1794222051/namo-gange/footer/logo-white.png"
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-mono text-slate-700"
                />
                <p className="mt-1 text-[11px] text-slate-400">White contrast logo for dark footer background (Cloudinary CDN).</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Brand Tagline</label>
              <input
                type="text"
                value={footerBrand.tagline || ""}
                onChange={(e) => updateBrand("tagline", e.target.value)}
                placeholder="Honouring Traditions. Supporting Families."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Parent Brand Prefix</label>
              <input
                type="text"
                value={footerBrand.brandOfLabel || ""}
                onChange={(e) => updateBrand("brandOfLabel", e.target.value)}
                placeholder="A Brand of"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">Registered Company Name</label>
              <input
                type="text"
                value={footerBrand.companyName || ""}
                onChange={(e) => updateBrand("companyName", e.target.value)}
                placeholder="Namo Gange Wellness Pvt. Ltd."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#032566]"
              />
            </div>
            <div className="md:col-span-3">
              <label className="block text-xs font-semibold text-slate-700">Company Description</label>
              <textarea
                rows={3}
                value={footerBrand.description || ""}
                onChange={(e) => updateBrand("description", e.target.value)}
                placeholder="Namo Gange Trust provides compassionate and professional assistance..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566]"
              />
            </div>
          </div>
        </div>
      </div>

        {/* Section 3: Quick Links */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-slate-100 text-slate-700">
                <Link2 className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">3. Quick Links ({footerQuickLinks.items.length})</h2>
                <p className="text-xs text-slate-500">Navigation links displayed with gold chevrons in the footer.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={addQuickLink}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-2xs"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Link
            </button>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
            {footerQuickLinks.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/50 p-2.5"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white border border-slate-200 text-[11px] font-bold text-slate-600">
                  {idx + 1}
                </span>
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => updateQuickLink(idx, "label", e.target.value)}
                  placeholder="Link Label"
                  className="w-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                />
                <input
                  type="text"
                  value={item.href}
                  onChange={(e) => updateQuickLink(idx, "href", e.target.value)}
                  placeholder="/page"
                  className="w-1/2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono text-slate-800 focus:border-[#032566]"
                />
                <button
                  type="button"
                  onClick={() => removeQuickLink(idx)}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Our Services Links */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">4. Our Services Column ({footerServices.items.length})</h2>
              <p className="text-xs text-slate-500">Service links paired with the official gold-accented icon badges.</p>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            {footerServices.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-2.5"
              >
                {/* Icon Badge Preview */}
                <div className="relative h-8 w-9 shrink-0 overflow-hidden rounded bg-slate-800 p-0.5 grid place-items-center shadow-xs">
                  <Image
                    src={`/images/footer/icons/${item.iconName || "svc-car"}.png`}
                    alt=""
                    width={32}
                    height={28}
                    className="object-contain"
                  />
                </div>

                {/* Icon Selector */}
                <select
                  value={item.iconName}
                  onChange={(e) => updateServiceLink(idx, "iconName", e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 font-mono focus:border-[#032566]"
                >
                  {FOOTER_ICONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label} ({opt.key})
                    </option>
                  ))}
                </select>

                {/* Label */}
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => updateServiceLink(idx, "label", e.target.value)}
                  placeholder="Service Name"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                />

                {/* Href */}
                <input
                  type="text"
                  value={item.href}
                  onChange={(e) => updateServiceLink(idx, "href", e.target.value)}
                  placeholder="/services#..."
                  className="w-48 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-mono text-slate-800 focus:border-[#032566]"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Section 5: Resources Links */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-purple-50 text-purple-600">
              <FileText className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">5. Resources Column ({footerResources.items.length})</h2>
              <p className="text-xs text-slate-500">Legal, policy, and knowledge center links with badge icons. The website footer shows the first 6.</p>
            </div>
          </div>

          <div className="mt-5 space-y-2.5">
            {footerResources.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-50/50 p-2.5"
              >
                {/* Icon Preview */}
                <div className="relative h-8 w-9 shrink-0 overflow-hidden rounded bg-slate-800 p-0.5 grid place-items-center shadow-xs">
                  <Image
                    src={`/images/footer/icons/${item.iconName || "res-ritual"}.png`}
                    alt=""
                    width={32}
                    height={28}
                    className="object-contain"
                  />
                </div>

                {/* Icon Selector */}
                <select
                  value={item.iconName}
                  onChange={(e) => updateResourceLink(idx, "iconName", e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 font-mono focus:border-[#032566]"
                >
                  {FOOTER_ICONS.map((opt) => (
                    <option key={opt.key} value={opt.key}>
                      {opt.label} ({opt.key})
                    </option>
                  ))}
                </select>

                {/* Label */}
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => updateResourceLink(idx, "label", e.target.value)}
                  placeholder="Resource Label"
                  className="flex-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                />

                {/* Href */}
                <input
                  type="text"
                  value={item.href}
                  onChange={(e) => updateResourceLink(idx, "href", e.target.value)}
                  placeholder="/privacy-policy"
                  className="w-48 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-mono text-slate-800 focus:border-[#032566]"
                />

                <button
                  type="button"
                  onClick={() => removeResourceLink(idx)}
                  aria-label={`Remove ${item.label || "link"}`}
                  className="grid h-7 w-7 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 transition"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Section 6: Our Offices */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-[#032566]">
              <MapPin className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">6. Worldwide Offices ({footerOffices.items.length})</h2>
              <p className="text-xs text-slate-500">Official registered head, regional, and global office addresses.</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {footerOffices.items.map((office, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 space-y-3"
              >
                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Location #{idx + 1} Title
                  </label>
                  <input
                    type="text"
                    value={office.title}
                    onChange={(e) => updateOffice(idx, "title", e.target.value)}
                    placeholder="Head Office – Delhi-NCR"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    Address (Multi-line)
                  </label>
                  <textarea
                    rows={4}
                    value={office.address}
                    onChange={(e) => updateOffice(idx, "address", e.target.value)}
                    placeholder="Plot No. 12/29, Site II Industrial Area..."
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-800 focus:border-[#032566]"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 7: Bottom Bar & Legal */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-slate-100 text-slate-700">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">7. Bottom Bar & Copyright Line</h2>
              <p className="text-xs text-slate-500">Footer baseline copyright and ownership text.</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Brand Ownership Notice</label>
              <input
                type="text"
                value={footerBottom.brandLine || ""}
                onChange={(e) => updateBottom("brandLine", e.target.value)}
                placeholder="A Brand of Namo Gange Wellness Pvt. Ltd."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Copyright / Rights Text</label>
              <input
                type="text"
                value={footerBottom.rightsText || ""}
                onChange={(e) => updateBottom("rightsText", e.target.value)}
                placeholder="All Rights Reserved."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566]"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

