"use client";

import { Plus, Trash2, Phone, Calendar } from "lucide-react";
import { SectionHeader, IconField, SectionTitleFields, ImageUploadField } from "../common";
import { HeroBannerScheduler, HERO_BANNER_SIZE, type HeroBanner } from "./HeroBannerScheduler";

export interface HeroStat {
  icon: string;
  title: string;
  text: string;
}

export interface HeroSectionData {
  isActive?: boolean;
  eyebrow?: string;
  title?: string;
  titleAccent?: string;
  description?: string;
  backgroundImage?: string;
  backgroundImageAlt?: string;
  callLabel?: string;
  callPhone?: string;
  callSubtext?: string;
  requestLabel?: string;
  requestSubtext?: string;
  requestHref?: string;
  stats?: HeroStat[];
  /** Extra (optionally scheduled) banners; backgroundImage is the default banner */
  banners?: HeroBanner[];
}

interface HeroSectionEditorProps {
  data: HeroSectionData;
  onChange: (data: HeroSectionData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function HeroSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: HeroSectionEditorProps) {
  const stats = Array.isArray(data.stats) ? data.stats : [];
  const banners = Array.isArray(data.banners) ? data.banners : [];

  const updateField = <K extends keyof HeroSectionData>(key: K, value: HeroSectionData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const updateStat = (index: number, key: keyof HeroStat, value: string) => {
    const nextStats = [...stats];
    nextStats[index] = { ...nextStats[index], [key]: value };
    onChange({ ...data, stats: nextStats });
  };

  const addStat = () => {
    onChange({
      ...data,
      stats: [...stats, { icon: "", title: "", text: "" }],
    });
  };

  const removeStat = (index: number) => {
    onChange({
      ...data,
      stats: stats.filter((_, i) => i !== index),
    });
  };

  return (
    <div
      className={`rounded-[6px] border transition ${
        isOpen ? "border-[#0b2a6b] bg-[#fbfbfa]" : "border-[#cbd5e1] bg-white hover:border-[#94a3b8]"
      }`}
    >
      <SectionHeader
        number={1}
        title="Hero"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${banners.length} banners · ${stats.length} stats`}
      />

      {isOpen && (
        <div className="flex flex-col gap-4 p-4 bg-[#fbfbfa]">
          {/* Multi-part Header: Eyebrow + Title Line 1 + Title Accent (Line 2) + Description */}
          <SectionTitleFields
            eyebrow={data.eyebrow}
            onEyebrowChange={(val) => updateField("eyebrow", val)}
            eyebrowLabel="Hero Eyebrow Tagline"
            eyebrowPlaceholder="e.g. Compassionate Support"

            titleLine1={data.title}
            onTitleLine1Change={(val) => updateField("title", val)}
            titleLine1Label="Main Title (one line per row)"
            titleLine1Placeholder={"e.g. Honouring Life,\nSupporting Every Step\nof the"}
            titleLine1Rows={3}

            titleAccent={data.titleAccent}
            onTitleAccentChange={(val) => updateField("titleAccent", val)}
            titleAccentLabel="Title Accent (Line 2 / Gold Text)"
            titleAccentPlaceholder="e.g. Funeral Services"

            description={data.description}
            onDescriptionChange={(val) => updateField("description", val)}
            descriptionLabel="Hero Description Paragraph"
            descriptionPlaceholder="Hero paragraph describing Namo Gange Trust's compassionate services..."
            descriptionRows={3}
          />

          {/* Hero Banner Background Image */}
          <div className="rounded border border-[#e2e8f0] bg-white p-3 flex flex-col gap-1.5">
            <span className="text-[11px] font-bold text-[#1e293b]">Default Banner</span>
            <span className="text-[10px] text-[#64748b]">
              Your main banner — it always stays saved here. The website shows it whenever no banner below is live, and it comes
              back by itself when a scheduled banner ends. Size: {HERO_BANNER_SIZE.width} × {HERO_BANNER_SIZE.height} px.
            </span>
            <ImageUploadField
              label="Default Banner Image (Hero Background)"
              value={data.backgroundImage || ""}
              onChange={(url) => updateField("backgroundImage", url)}
              altValue={data.backgroundImageAlt || ""}
              onAltChange={(alt) => updateField("backgroundImageAlt", alt)}
              placeholder="https://res.cloudinary.com/... or upload"
            />
          </div>

          {/* Extra banners with start / end scheduling (IST) */}
          <HeroBannerScheduler
            banners={banners}
            onChange={(next) => updateField("banners", next)}
            defaultImage={data.backgroundImage}
          />

          {/* Quick Action Buttons (Immediate Assistance Phone & Request Service CTA) */}
          <div className="rounded border border-[#e2e8f0] bg-white p-3 flex flex-col gap-3">
            <span className="text-[11px] font-bold text-[#1e293b]">Hero Action Buttons & Helpline</span>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {/* Call CTA */}
              <div className="flex flex-col gap-2 rounded border border-[#e2e8f0] bg-[#f8fafc] p-2.5">
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-[#0b2a6b]">
                  <Phone className="h-3.5 w-3.5" />
                  <span>Call CTA Button</span>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[9.5px] font-semibold text-[#475569]">Button Title</label>
                  <input
                    type="text"
                    value={data.callLabel || ""}
                    onChange={(e) => updateField("callLabel", e.target.value)}
                    placeholder="e.g. Call for Immediate Assistance"
                    className="rounded border border-[#cbd5e1] bg-white px-2 py-1 text-[10.5px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[9.5px] font-semibold text-[#475569]">Helpline Number</label>
                  <input
                    type="text"
                    value={data.callPhone || ""}
                    onChange={(e) => updateField("callPhone", e.target.value)}
                    placeholder="e.g. +91 9220147229"
                    className="rounded border border-[#cbd5e1] bg-white px-2 py-1 text-[10.5px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[9.5px] font-semibold text-[#475569]">Support Subtext</label>
                  <input
                    type="text"
                    value={data.callSubtext || ""}
                    onChange={(e) => updateField("callSubtext", e.target.value)}
                    placeholder="e.g. 24×7 Support"
                    className="rounded border border-[#cbd5e1] bg-white px-2 py-1 text-[10.5px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                  />
                </div>
              </div>

              {/* Request Service CTA */}
              <div className="flex flex-col gap-2 rounded border border-[#e2e8f0] bg-[#f8fafc] p-2.5">
                <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-[#0b2a6b]">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Request Service CTA Button</span>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[9.5px] font-semibold text-[#475569]">Button Title</label>
                  <input
                    type="text"
                    value={data.requestLabel || ""}
                    onChange={(e) => updateField("requestLabel", e.target.value)}
                    placeholder="e.g. Request a Service"
                    className="rounded border border-[#cbd5e1] bg-white px-2 py-1 text-[10.5px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[9.5px] font-semibold text-[#475569]">Guidance Subtext</label>
                  <input
                    type="text"
                    value={data.requestSubtext || ""}
                    onChange={(e) => updateField("requestSubtext", e.target.value)}
                    placeholder="e.g. Get expert guidance"
                    className="rounded border border-[#cbd5e1] bg-white px-2 py-1 text-[10.5px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[9.5px] font-semibold text-[#475569]">Target Link (Href)</label>
                  <input
                    type="text"
                    value={data.requestHref || ""}
                    onChange={(e) => updateField("requestHref", e.target.value)}
                    placeholder="e.g. /contact-us"
                    className="rounded border border-[#cbd5e1] bg-white px-2 py-1 text-[10.5px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Repeatable Hero Stats Strip */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Hero Stats & Trust Badges</span>
                <p className="text-[10px] text-[#64748b]">Strip displayed at the bottom of the hero banner</p>
              </div>
              <button
                type="button"
                onClick={addStat}
                className="flex items-center gap-1 rounded bg-[#0b2a6b] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#380e1c] transition"
              >
                <Plus className="h-3 w-3" />
                <span>Add Stat</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {stats.map((stat, i) => (
                <div
                  key={i}
                  className="rounded-lg border border-[#e2e8f0] bg-white p-3.5 shadow-xs transition hover:border-[#cbd5e1]"
                >
                  <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#f1f5f9]">
                    <div className="flex items-center gap-2">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0b2a6b] text-[10px] font-bold text-white">
                        {i + 1}
                      </span>
                      <span className="text-[12px] font-semibold text-[#1e293b]">
                        Hero Stat #{i + 1}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeStat(i)}
                      title="Remove Stat"
                      className="flex items-center gap-1 text-[11px] font-medium text-[#94a3b8] hover:text-rose-600 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                    <div className="md:col-span-4 min-w-0">
                      <IconField
                        label="Stat Icon"
                        value={stat.icon}
                        onChange={(val) => updateStat(i, "icon", val)}
                        placeholder="https://res.cloudinary.com/... or upload"
                      />
                    </div>

                    <div className="md:col-span-4 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Stat Title</label>
                      <input
                        type="text"
                        value={stat.title || ""}
                        onChange={(e) => updateStat(i, "title", e.target.value)}
                        placeholder="e.g. 24×7 Assistance"
                        className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-4 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Stat Text / Subtitle</label>
                      <input
                        type="text"
                        value={stat.text || ""}
                        onChange={(e) => updateStat(i, "text", e.target.value)}
                        placeholder="e.g. Always here for your family"
                        className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
