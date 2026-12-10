"use client";

import { useState } from "react";
import Image from "next/image";
import { Plus, Trash2 } from "lucide-react";
import { SectionTitle } from "@/components/pages-cms/section-editor";
import { SectionHeader } from "@/components/home2/common/SectionHeader";
import type { CmsRecord } from "@/lib/cmsJson";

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

interface FooterSectionsContainerProps {
  footerEnquiry: CmsRecord;
  setFooterEnquiry: React.Dispatch<React.SetStateAction<CmsRecord>>;
  footerBrand: CmsRecord;
  setFooterBrand: React.Dispatch<React.SetStateAction<CmsRecord>>;
  footerQuickLinks: { title: string; items: Array<{ label: string; href: string }> };
  setFooterQuickLinks: React.Dispatch<React.SetStateAction<{ title: string; items: Array<{ label: string; href: string }> }>>;
  footerServices: { title: string; items: Array<{ iconName: string; label: string; href: string }> };
  setFooterServices: React.Dispatch<React.SetStateAction<{ title: string; items: Array<{ iconName: string; label: string; href: string }> }>>;
  footerResources: { title: string; items: Array<{ iconName: string; label: string; href: string }> };
  setFooterResources: React.Dispatch<React.SetStateAction<{ title: string; items: Array<{ iconName: string; label: string; href: string }> }>>;
  footerOffices: { title: string; items: Array<{ title: string; address: string }> };
  setFooterOffices: React.Dispatch<React.SetStateAction<{ title: string; items: Array<{ title: string; address: string }> }>>;
  footerBottom: CmsRecord;
  setFooterBottom: React.Dispatch<React.SetStateAction<CmsRecord>>;
}

export function FooterSectionsContainer({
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
}: FooterSectionsContainerProps) {
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set([0, 1, 2, 3, 4, 5, 6]));

  const toggleAccordion = (index: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const expandAll = () => setOpenIndices(new Set([0, 1, 2, 3, 4, 5, 6]));
  const collapseAll = () => setOpenIndices(new Set());

  const updateEnquiry = (key: string, value: string) => {
    setFooterEnquiry((prev) => ({ ...prev, [key]: value }));
  };

  const updateBrand = (key: string, value: string) => {
    setFooterBrand((prev) => ({ ...prev, [key]: value }));
  };

  const updateBottom = (key: string, value: string) => {
    setFooterBottom((prev) => ({ ...prev, [key]: value }));
  };

  const updateQuickLink = (index: number, key: "label" | "href", value: string) => {
    setFooterQuickLinks((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, items: next };
    });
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

  const updateServiceLink = (index: number, key: "label" | "href" | "iconName", value: string) => {
    setFooterServices((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, items: next };
    });
  };

  const updateResourceLink = (index: number, key: "label" | "href" | "iconName", value: string) => {
    setFooterResources((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, items: next };
    });
  };

  const updateOffice = (index: number, key: "title" | "address", value: string) => {
    setFooterOffices((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { ...prev, items: next };
    });
  };

  return (
    <section className="flex shrink-0 flex-col shadow-[0_1px_3px_0_rgba(0,0,0,0.02),0_0_0_1px_rgba(27,31,35,0.15)] bg-white px-[16px] py-[9px]">
      <div className="flex shrink-0 items-start justify-between">
        <SectionTitle number={2} title="Page Sections" />
        <span className="text-[9.5px] font-semibold text-[#0b2a6b]">7 sections</span>
      </div>

      {/* Expand / Collapse Header */}
      <div className="mt-[10px] flex items-center justify-between border-b border-[#f1f5f9] pb-[8px] mb-[12px]">
        <span className="text-[10.5px] font-bold text-[#1e293b]">Footer Sections (7)</span>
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
        {/* 1. Top Enquiry CTA Band */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={1}
            title="Top Enquiry CTA Band"
            isOpen={openIndices.has(0)}
            onToggle={() => toggleAccordion(0)}
            enabled={footerEnquiry.isActive !== false}
            onEnabledChange={(enabled) => setFooterEnquiry((prev) => ({ ...prev, isActive: enabled }))}
            badge="Enquiry Banner"
          />

          {openIndices.has(0) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Banner Heading</label>
                  <input
                    type="text"
                    value={footerEnquiry.title || ""}
                    onChange={(e) => updateEnquiry("title", e.target.value)}
                    placeholder="Need Assistance or Have a"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Heading Accent (Gold Text)</label>
                  <input
                    type="text"
                    value={footerEnquiry.titleAccent || ""}
                    onChange={(e) => updateEnquiry("titleAccent", e.target.value)}
                    placeholder="Service Enquiry?"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-amber-600 focus:border-[#032566]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Consultation Button Label</label>
                  <input
                    type="text"
                    value={footerEnquiry.bookLabel || ""}
                    onChange={(e) => updateEnquiry("bookLabel", e.target.value)}
                    placeholder="Book a Consultation"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Consultation Button Link</label>
                  <input
                    type="text"
                    value={footerEnquiry.bookHref || ""}
                    onChange={(e) => updateEnquiry("bookHref", e.target.value)}
                    placeholder="/contact-us"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-mono text-slate-900 focus:border-[#032566]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. Brand & Mission Column */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={2}
            title="Brand & Company Mission Column"
            isOpen={openIndices.has(1)}
            onToggle={() => toggleAccordion(1)}
            enabled={footerBrand.isActive !== false}
            onEnabledChange={(enabled) => setFooterBrand((prev) => ({ ...prev, isActive: enabled }))}
            badge="Company Info"
          />

          {openIndices.has(1) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center p-3 rounded-lg border border-slate-200 bg-slate-50/50">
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

              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Tagline</label>
                  <input
                    type="text"
                    value={footerBrand.tagline || ""}
                    onChange={(e) => updateBrand("tagline", e.target.value)}
                    placeholder="Honouring Traditions. Supporting Families."
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Parent Brand Prefix</label>
                  <input
                    type="text"
                    value={footerBrand.brandOfLabel || ""}
                    onChange={(e) => updateBrand("brandOfLabel", e.target.value)}
                    placeholder="A Brand of"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Company Name</label>
                  <input
                    type="text"
                    value={footerBrand.companyName || ""}
                    onChange={(e) => updateBrand("companyName", e.target.value)}
                    placeholder="Namo Gange Wellness Pvt. Ltd."
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                  />
                </div>
                <div className="md:col-span-3">
                  <label className="block text-xs font-semibold text-slate-700">Company Description</label>
                  <textarea
                    rows={3}
                    value={footerBrand.description || ""}
                    onChange={(e) => updateBrand("description", e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Quick Links */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={3}
            title="Footer Quick Links"
            isOpen={openIndices.has(2)}
            onToggle={() => toggleAccordion(2)}
            enabled={true}
            onEnabledChange={() => {}}
            badge={`${footerQuickLinks.items.length} Links`}
          />

          {openIndices.has(2) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-3">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={addQuickLink}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-2xs"
                >
                  <Plus className="h-3 w-3" /> Add Link
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
                {footerQuickLinks.items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/50 p-2">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded bg-white border text-[10.5px] font-bold text-slate-600">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateQuickLink(idx, "label", e.target.value)}
                      placeholder="Label"
                      className="w-1/2 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                    />
                    <input
                      type="text"
                      value={item.href}
                      onChange={(e) => updateQuickLink(idx, "href", e.target.value)}
                      placeholder="/link"
                      className="w-1/2 rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-mono text-slate-800 focus:border-[#032566]"
                    />
                    <button
                      type="button"
                      onClick={() => removeQuickLink(idx)}
                      className="grid h-6 w-6 shrink-0 place-items-center text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* 4. Our Services Column */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={4}
            title="Our Services Links"
            isOpen={openIndices.has(3)}
            onToggle={() => toggleAccordion(3)}
            enabled={true}
            onEnabledChange={() => {}}
            badge={`${footerServices.items.length} Services`}
          />

          {openIndices.has(3) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-2">
              {footerServices.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/50 p-2">
                  <div className="relative h-7 w-8 shrink-0 overflow-hidden rounded bg-slate-800 p-0.5 grid place-items-center">
                    <Image
                      src={`/images/footer/icons/${item.iconName || "svc-car"}.png`}
                      alt=""
                      width={28}
                      height={24}
                      className="object-contain"
                    />
                  </div>
                  <select
                    value={item.iconName}
                    onChange={(e) => updateServiceLink(idx, "iconName", e.target.value)}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 font-mono focus:border-[#032566]"
                  >
                    {FOOTER_ICONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => updateServiceLink(idx, "label", e.target.value)}
                    placeholder="Service Name"
                    className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                  />
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) => updateServiceLink(idx, "href", e.target.value)}
                    placeholder="/services#..."
                    className="w-40 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono text-slate-800 focus:border-[#032566]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 5. Resources Column */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={5}
            title="Resources & Policy Links"
            isOpen={openIndices.has(4)}
            onToggle={() => toggleAccordion(4)}
            enabled={true}
            onEnabledChange={() => {}}
            badge={`${footerResources.items.length} Resources`}
          />

          {openIndices.has(4) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-2">
              {footerResources.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/50 p-2">
                  <div className="relative h-7 w-8 shrink-0 overflow-hidden rounded bg-slate-800 p-0.5 grid place-items-center">
                    <Image
                      src={`/images/footer/icons/${item.iconName || "res-ritual"}.png`}
                      alt=""
                      width={28}
                      height={24}
                      className="object-contain"
                    />
                  </div>
                  <select
                    value={item.iconName}
                    onChange={(e) => updateResourceLink(idx, "iconName", e.target.value)}
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700 font-mono focus:border-[#032566]"
                  >
                    {FOOTER_ICONS.map((opt) => (
                      <option key={opt.key} value={opt.key}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => updateResourceLink(idx, "label", e.target.value)}
                    placeholder="Resource Name"
                    className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                  />
                  <input
                    type="text"
                    value={item.href}
                    onChange={(e) => updateResourceLink(idx, "href", e.target.value)}
                    placeholder="/terms"
                    className="w-40 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono text-slate-800 focus:border-[#032566]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 6. Worldwide Offices */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={6}
            title="Worldwide Registered Offices"
            isOpen={openIndices.has(5)}
            onToggle={() => toggleAccordion(5)}
            enabled={true}
            onEnabledChange={() => {}}
            badge={`${footerOffices.items.length} Offices`}
          />

          {openIndices.has(5) && (
            <div className="p-4 bg-white border-t border-slate-100 grid grid-cols-1 gap-3 md:grid-cols-3">
              {footerOffices.items.map((office, idx) => (
                <div key={idx} className="rounded-lg border border-slate-200 bg-slate-50/50 p-3 space-y-2">
                  <label className="block text-[10.5px] font-bold uppercase tracking-wider text-slate-500">
                    Location #{idx + 1}
                  </label>
                  <input
                    type="text"
                    value={office.title}
                    onChange={(e) => updateOffice(idx, "title", e.target.value)}
                    placeholder="Office Title"
                    className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                  />
                  <textarea
                    rows={4}
                    value={office.address}
                    onChange={(e) => updateOffice(idx, "address", e.target.value)}
                    placeholder="Address"
                    className="w-full rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-800 focus:border-[#032566]"
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 7. Bottom Bar & Legal */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={7}
            title="Bottom Bar & Legal Notice"
            isOpen={openIndices.has(6)}
            onToggle={() => toggleAccordion(6)}
            enabled={true}
            onEnabledChange={() => {}}
            badge="Copyright"
          />

          {openIndices.has(6) && (
            <div className="p-4 bg-white border-t border-slate-100 grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700">Brand Ownership Line</label>
                <input
                  type="text"
                  value={footerBottom.brandLine || ""}
                  onChange={(e) => updateBottom("brandLine", e.target.value)}
                  placeholder="A Brand of Namo Gange Wellness Pvt. Ltd."
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">Copyright Text</label>
                <input
                  type="text"
                  value={footerBottom.rightsText || ""}
                  onChange={(e) => updateBottom("rightsText", e.target.value)}
                  placeholder="All Rights Reserved."
                  className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566]"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

