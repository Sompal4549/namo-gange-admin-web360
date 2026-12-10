"use client";

import { useState } from "react";
import { Phone, Mail, MessageCircle, Share2, Plus, Trash2, Sparkles } from "lucide-react";
import { SectionTitle } from "@/components/pages-cms/section-editor";
import { SectionHeader } from "@/components/home2/common/SectionHeader";
import type { CmsRecord } from "@/lib/cmsJson";

const SOCIAL_PRESETS = [
  { label: "Facebook", iconName: "facebook-f", color: "#1877f2", defaultUrl: "https://facebook.com" },
  { label: "Instagram", iconName: "fi-brands-instagram", color: "#e1306c", defaultUrl: "https://instagram.com" },
  { label: "LinkedIn", iconName: "linkedin-in", color: "#0a66c2", defaultUrl: "https://linkedin.com" },
  { label: "YouTube", iconName: "fi-brands-youtube", color: "#ff0000", defaultUrl: "https://youtube.com" },
  { label: "WhatsApp", iconName: "fi-brands-whatsapp", color: "#25d366", defaultUrl: "https://wa.me/919220147229" },
  { label: "X (Twitter)", iconName: "fi-brands-twitter", color: "#111111", defaultUrl: "https://x.com" },
];

interface TopbarSectionsContainerProps {
  contact: CmsRecord;
  setContact: React.Dispatch<React.SetStateAction<CmsRecord>>;
  social: { items: Array<{ label: string; href: string; iconName: string; color: string }> };
  setSocial: React.Dispatch<React.SetStateAction<{ items: Array<{ label: string; href: string; iconName: string; color: string }> }>>;
}

export function TopbarSectionsContainer({
  contact,
  setContact,
  social,
  setSocial,
}: TopbarSectionsContainerProps) {
  const [openIndices, setOpenIndices] = useState<Set<number>>(new Set([0, 1, 2]));

  const toggleAccordion = (index: number) => {
    setOpenIndices((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  };

  const expandAll = () => setOpenIndices(new Set([0, 1, 2]));
  const collapseAll = () => setOpenIndices(new Set());

  const updateContactField = (key: string, value: string) => {
    setContact((prev) => ({ ...prev, [key]: value }));
  };

  const updateSocialItem = (index: number, key: string, value: string) => {
    setSocial((prev) => {
      const next = [...prev.items];
      next[index] = { ...next[index], [key]: value };
      return { items: next };
    });
  };

  const addSocialItem = (preset?: (typeof SOCIAL_PRESETS)[0]) => {
    const item = preset
      ? { label: preset.label, href: preset.defaultUrl, iconName: preset.iconName, color: preset.color }
      : { label: "New Profile", href: "https://", iconName: "globe", color: "#032566" };
    setSocial((prev) => ({ items: [...prev.items, item] }));
  };

  const removeSocialItem = (index: number) => {
    setSocial((prev) => ({ items: prev.items.filter((_, i) => i !== index) }));
  };

  return (
    <section className="flex shrink-0 flex-col shadow-[0_1px_3px_0_rgba(0,0,0,0.02),0_0_0_1px_rgba(27,31,35,0.15)] bg-white px-[16px] py-[9px]">
      <div className="flex shrink-0 items-start justify-between">
        <SectionTitle number={2} title="Page Sections" />
        <span className="text-[9.5px] font-semibold text-[#0b2a6b]">3 sections</span>
      </div>

      {/* Expand / Collapse Header */}
      <div className="mt-[10px] flex items-center justify-between border-b border-[#f1f5f9] pb-[8px] mb-[12px]">
        <span className="text-[10.5px] font-bold text-[#1e293b]">Topbar Sections (3)</span>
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
        {/* 1. Contact & Helpline */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={1}
            title="Direct Contact & Helpline Numbers"
            isOpen={openIndices.has(0)}
            onToggle={() => toggleAccordion(0)}
            enabled={contact.isActive !== false}
            onEnabledChange={(enabled) => setContact((prev) => ({ ...prev, isActive: enabled }))}
            badge="Direct Contact"
          />

          {openIndices.has(0) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Official Phone / Helpline</label>
                  <div className="relative mt-1">
                    <Phone className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={contact.phone || ""}
                      onChange={(e) => updateContactField("phone", e.target.value)}
                      placeholder="+91 9220147229"
                      className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Official Support Email</label>
                  <div className="relative mt-1">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={contact.email || ""}
                      onChange={(e) => updateContactField("email", e.target.value)}
                      placeholder="info@namogange.in"
                      className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">WhatsApp Helpline Number</label>
                  <div className="relative mt-1">
                    <MessageCircle className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />
                    <input
                      type="text"
                      value={contact.whatsappNumber || ""}
                      onChange={(e) => updateContactField("whatsappNumber", e.target.value)}
                      placeholder="919220147229 (digits only with country code)"
                      className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-xs text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">WhatsApp Default Greeting</label>
                  <input
                    type="text"
                    value={contact.whatsappMessage || ""}
                    onChange={(e) => updateContactField("whatsappMessage", e.target.value)}
                    placeholder="Hello Namo Gange Trust, I need assistance."
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. Topbar Tagline & Site Name */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={2}
            title="Topbar Tagline & Site Title"
            isOpen={openIndices.has(1)}
            onToggle={() => toggleAccordion(1)}
            enabled={true}
            onEnabledChange={() => {}}
            badge="Header Branding"
          />

          {openIndices.has(1) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-4">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">Site / Brand Name</label>
                  <input
                    type="text"
                    value={contact.siteName || ""}
                    onChange={(e) => updateContactField("siteName", e.target.value)}
                    placeholder="Namo Gange Trust"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700">Topbar Headline Tagline</label>
                  <input
                    type="text"
                    value={contact.tagline || ""}
                    onChange={(e) => updateContactField("tagline", e.target.value)}
                    placeholder="Compassionate support for the final journey"
                    className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 3. Social Media Channels */}
        <div className="overflow-hidden rounded-[8px] border border-[#e2e8f0] bg-white">
          <SectionHeader
            number={3}
            title="Social Media Channels"
            isOpen={openIndices.has(2)}
            onToggle={() => toggleAccordion(2)}
            enabled={true}
            onEnabledChange={() => {}}
            badge={`${social.items.length} Profiles`}
          />

          {openIndices.has(2) && (
            <div className="p-4 bg-white border-t border-slate-100 space-y-4">
              {/* Presets */}
              <div className="flex flex-wrap items-center gap-1.5 pb-2 border-b border-slate-100">
                <span className="text-[11px] font-medium text-slate-400">Quick add:</span>
                {SOCIAL_PRESETS.map((p) => (
                  <button
                    key={p.label}
                    type="button"
                    onClick={() => addSocialItem(p)}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[10.5px] font-medium text-slate-700 hover:bg-slate-50 shadow-2xs"
                  >
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color }} />
                    + {p.label}
                  </button>
                ))}
              </div>

              {/* Items */}
              <div className="space-y-2.5">
                {social.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50/50 p-2.5"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white border border-slate-200 text-xs font-bold text-slate-600">
                      {idx + 1}
                    </span>
                    <input
                      type="text"
                      value={item.label}
                      onChange={(e) => updateSocialItem(idx, "label", e.target.value)}
                      placeholder="Platform"
                      className="w-28 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-semibold text-slate-900 focus:border-[#032566]"
                    />
                    <input
                      type="url"
                      value={item.href}
                      onChange={(e) => updateSocialItem(idx, "href", e.target.value)}
                      placeholder="https://..."
                      className="flex-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs text-slate-900 focus:border-[#032566]"
                    />
                    <input
                      type="text"
                      value={item.iconName}
                      onChange={(e) => updateSocialItem(idx, "iconName", e.target.value)}
                      placeholder="Icon"
                      className="w-28 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-mono text-slate-700 focus:border-[#032566]"
                    />
                    <input
                      type="color"
                      value={item.color || "#032566"}
                      onChange={(e) => updateSocialItem(idx, "color", e.target.value)}
                      className="h-6 w-7 cursor-pointer rounded border border-slate-200 p-0.5"
                    />
                    <button
                      type="button"
                      onClick={() => removeSocialItem(idx)}
                      className="grid h-6 w-6 shrink-0 place-items-center text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

