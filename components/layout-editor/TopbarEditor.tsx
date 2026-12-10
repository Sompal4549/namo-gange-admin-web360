"use client";

import { useState } from "react";
import {
  Phone,
  Mail,
  MessageCircle,
  Share2,
  Plus,
  Trash2,
  Sparkles,
  Info,
  ExternalLink,
  Globe,
  Sliders,
} from "lucide-react";
import { LayoutHeader } from "./LayoutHeader";
import { useLayoutCms } from "./useLayoutCms";

const SOCIAL_PRESETS = [
  { label: "Facebook", iconName: "facebook-f", color: "#1877f2", defaultUrl: "https://facebook.com" },
  { label: "Instagram", iconName: "fi-brands-instagram", color: "#e1306c", defaultUrl: "https://instagram.com" },
  { label: "LinkedIn", iconName: "linkedin-in", color: "#0a66c2", defaultUrl: "https://linkedin.com" },
  { label: "YouTube", iconName: "fi-brands-youtube", color: "#ff0000", defaultUrl: "https://youtube.com" },
  { label: "WhatsApp", iconName: "fi-brands-whatsapp", color: "#25d366", defaultUrl: "https://wa.me/919220147229" },
  { label: "X (Twitter)", iconName: "fi-brands-twitter", color: "#111111", defaultUrl: "https://x.com" },
];

export default function TopbarEditor() {
  const {
    loading,
    saving,
    contact,
    setContact,
    social,
    setSocial,
    saveMultiple,
    resetToDefaults,
  } = useLayoutCms();

  const handleSave = async () => {
    await saveMultiple(
      {
        contact: {
          isActive: true,
          siteName: contact.siteName || "Namo Gange Trust",
          tagline: contact.tagline || "",
          phone: contact.phone || "",
          email: contact.email || "",
          whatsappNumber: contact.whatsappNumber || "",
          whatsappMessage: contact.whatsappMessage || "",
        },
        social: {
          isActive: true,
          items: social.items,
        },
      },
      "Topbar Saved"
    );
  };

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

  if (loading) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent mx-auto" />
          <p className="mt-3 text-sm text-slate-500">Loading Topbar settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 pb-20">
      <LayoutHeader
        title="Topbar Management"
        description="Edit the top announcement bar: phone, email, WhatsApp, brand tagline, and social media channels."
        saving={saving}
        onSave={handleSave}
        onReset={resetToDefaults}
      />

      <div className="mx-auto max-w-6xl px-6 py-6 space-y-6">
        {/* Live Interactive Preview */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-amber-500" />
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-700">Live Topbar Preview</h2>
            </div>
            <span className="text-[11px] text-slate-400">Desktop View</span>
          </div>

          <div className="rounded-xl overflow-hidden shadow-inner">
            <div className="relative flex h-10 items-center justify-between gap-6 bg-gradient-to-r from-[#061a45] via-[#0a2a66] to-[#061a45] px-6 text-white text-[13px]">
              {/* Left Contacts */}
              <div className="flex items-center gap-5">
                <span className="flex items-center gap-2 text-white/90">
                  <Mail className="h-3.5 w-3.5 text-blue-300" />
                  {contact.email || "info@namogange.in"}
                </span>
                <span className="h-4 w-px bg-white/30" />
                <span className="flex items-center gap-2 text-white/90">
                  <Phone className="h-3.5 w-3.5 text-[#f5b31f]" />
                  {contact.phone || "+91 9220147229"}
                </span>
              </div>

              {/* Center Tagline */}
              <div className="hidden truncate text-center text-[12px] font-medium tracking-[0.08em] text-white/90 uppercase md:block">
                {contact.tagline || "HONOURING TRADITIONS. SUPPORTING FAMILIES."}
              </div>

              {/* Right Social */}
              <div className="flex items-center gap-3">
                <span className="text-white/80 text-xs">Follow Us:</span>
                <div className="flex items-center gap-1.5">
                  {social.items.map((item, idx) => (
                    <span
                      key={idx}
                      style={{ backgroundColor: item.color || "#032566" }}
                      className="flex h-5 w-5 items-center justify-center rounded-full text-[10px] text-white font-bold shadow-xs"
                      title={item.label}
                    >
                      {item.label.slice(0, 1)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Card 1: Contact Details */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-blue-50 text-[#032566]">
              <Phone className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Direct Contact & Helpline Numbers</h2>
              <p className="text-xs text-slate-500">Visible on the top bar, call buttons, and emergency contact banners.</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Official Phone / Helpline</label>
              <div className="relative mt-1.5">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={contact.phone || ""}
                  onChange={(e) => updateContactField("phone", e.target.value)}
                  placeholder="+91 9220147229"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566] focus:ring-2 focus:ring-[#032566]/10"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">Primary phone number shown to visitors for emergency calls.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Official Support Email</label>
              <div className="relative mt-1.5">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  value={contact.email || ""}
                  onChange={(e) => updateContactField("email", e.target.value)}
                  placeholder="info@namogange.in"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566] focus:ring-2 focus:ring-[#032566]/10"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">Main email displayed for enquiries and documentation support.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">WhatsApp Helpline Number</label>
              <div className="relative mt-1.5">
                <MessageCircle className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-500" />
                <input
                  type="text"
                  value={contact.whatsappNumber || ""}
                  onChange={(e) => updateContactField("whatsappNumber", e.target.value)}
                  placeholder="919220147229 (country code + number, no spaces)"
                  className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566] focus:ring-2 focus:ring-[#032566]/10"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">Used by the floating WhatsApp button and quick chat links.</p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">WhatsApp Pre-filled Greeting</label>
              <div className="relative mt-1.5">
                <input
                  type="text"
                  value={contact.whatsappMessage || ""}
                  onChange={(e) => updateContactField("whatsappMessage", e.target.value)}
                  placeholder="Hello Namo Gange Trust, I need assistance."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566] focus:ring-2 focus:ring-[#032566]/10"
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-400">The message pre-typed when a user clicks the WhatsApp button.</p>
            </div>
          </div>
        </div>

        {/* Card 2: Brand Tagline */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
            <div className="grid h-8 w-8 place-items-center rounded-xl bg-amber-50 text-amber-600">
              <Sparkles className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Website Title & Topbar Tagline</h2>
              <p className="text-xs text-slate-500">The headline text that appears in the center of the top bar.</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">Brand / Site Name</label>
              <input
                type="text"
                value={contact.siteName || ""}
                onChange={(e) => updateContactField("siteName", e.target.value)}
                placeholder="Namo Gange Trust"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566] focus:ring-2 focus:ring-[#032566]/10"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">Topbar Tagline / Announcement</label>
              <input
                type="text"
                value={contact.tagline || ""}
                onChange={(e) => updateContactField("tagline", e.target.value)}
                placeholder="Compassionate support for the final journey"
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#032566] focus:ring-2 focus:ring-[#032566]/10"
              />
            </div>
          </div>
        </div>

        {/* Card 3: Social Profiles */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="grid h-8 w-8 place-items-center rounded-xl bg-purple-50 text-purple-600">
                <Share2 className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Social Media Channels</h2>
                <p className="text-xs text-slate-500">Configure profile URLs, brand colors, and icon links.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => addSocialItem()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 hover:border-slate-400 transition"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Custom Channel
            </button>
          </div>

          {/* Quick Presets */}
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium text-slate-400">Quick add:</span>
            {SOCIAL_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => addSocialItem(preset)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 transition shadow-2xs"
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: preset.color }} />
                + {preset.label}
              </button>
            ))}
          </div>

          {/* Items List */}
          <div className="mt-5 space-y-3">
            {social.items.map((item, index) => (
              <div
                key={index}
                className="flex flex-col gap-3 rounded-xl border border-slate-200/90 bg-slate-50/50 p-4 transition md:flex-row md:items-center"
              >
                {/* Drag / Index */}
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-600 shadow-2xs">
                  {index + 1}
                </span>

                {/* Platform Label */}
                <div className="w-full md:w-44">
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Platform</label>
                  <input
                    type="text"
                    value={item.label}
                    onChange={(e) => updateSocialItem(index, "label", e.target.value)}
                    placeholder="Platform Name"
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                  />
                </div>

                {/* URL */}
                <div className="flex-1">
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Profile URL</label>
                  <input
                    type="url"
                    value={item.href}
                    onChange={(e) => updateSocialItem(index, "href", e.target.value)}
                    placeholder="https://..."
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                  />
                </div>

                {/* Icon Key */}
                <div className="w-full md:w-36">
                  <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Icon Identifier</label>
                  <input
                    type="text"
                    value={item.iconName}
                    onChange={(e) => updateSocialItem(index, "iconName", e.target.value)}
                    placeholder="fi-brands-..."
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 font-mono focus:border-[#032566] focus:ring-1 focus:ring-[#032566]"
                  />
                </div>

                {/* Color Swatch */}
                <div className="flex items-center gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-500 uppercase tracking-wider">Color</label>
                    <div className="mt-1 flex items-center gap-1.5">
                      <input
                        type="color"
                        value={item.color || "#032566"}
                        onChange={(e) => updateSocialItem(index, "color", e.target.value)}
                        className="h-7 w-8 cursor-pointer rounded border border-slate-200 bg-white p-0.5"
                      />
                      <input
                        type="text"
                        value={item.color || ""}
                        onChange={(e) => updateSocialItem(index, "color", e.target.value)}
                        placeholder="#032566"
                        className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-mono text-slate-700 focus:border-[#032566]"
                      />
                    </div>
                  </div>

                  {/* Delete Button */}
                  <div className="self-end pb-0.5">
                    <button
                      type="button"
                      onClick={() => removeSocialItem(index)}
                      className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 bg-white text-slate-400 hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 transition"
                      title="Remove Profile"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

