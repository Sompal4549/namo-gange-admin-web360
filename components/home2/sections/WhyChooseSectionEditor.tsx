"use client";

import { Plus, Trash2 } from "lucide-react";
import { SectionHeader, IconField, SectionTitleFields } from "../common";

export interface WhyChooseReason {
  title: string;
  text: string;
  href: string;
  icon: string;
  iconAlt: string;
  tone: "gold" | "blue";
}

export interface WhyChooseSectionData {
  isActive?: boolean;
  whyEyebrow?: string;
  whyTitleLine1?: string;
  whyTitleLine2?: string;
  whyText?: string;
  reasons?: WhyChooseReason[];
}

interface WhyChooseSectionEditorProps {
  data: WhyChooseSectionData;
  onChange: (data: WhyChooseSectionData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function WhyChooseSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: WhyChooseSectionEditorProps) {
  const reasons = Array.isArray(data.reasons) ? data.reasons : [];

  const updateField = <K extends keyof WhyChooseSectionData>(
    key: K,
    value: WhyChooseSectionData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateReason = (index: number, key: keyof WhyChooseReason, value: unknown) => {
    const nextReasons = [...reasons];
    nextReasons[index] = { ...nextReasons[index], [key]: value };
    onChange({ ...data, reasons: nextReasons });
  };

  const addReason = () => {
    onChange({
      ...data,
      reasons: [
        ...reasons,
        {
          title: "New Reason",
          text: "",
          href: "/services",
          icon: "",
          iconAlt: "",
          tone: "gold",
        },
      ],
    });
  };

  const removeReason = (index: number) => {
    onChange({
      ...data,
      reasons: reasons.filter((_, i) => i !== index),
    });
  };

  return (
    <div
      className={`rounded-[6px] border transition ${
        isOpen ? "border-[#0b2a6b] bg-[#fbfbfa]" : "border-[#cbd5e1] bg-white hover:border-[#94a3b8]"
      }`}
    >
      <SectionHeader
        number={6}
        title="Why Choose Namo Gange Trust"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${reasons.length} reasons`}
      />

      {isOpen && (
        <div className="flex flex-col gap-4 p-4 bg-[#fbfbfa]">
          {/* Multi-part Header: Eyebrow + Title Line 1 + Title Line 2 (Accent) + Paragraph */}
          <SectionTitleFields
            eyebrow={data.whyEyebrow}
            onEyebrowChange={(val) => updateField("whyEyebrow", val)}
            eyebrowLabel="Eyebrow Tagline"
            eyebrowPlaceholder="e.g. Why Choose Namo Gange Trust"

            titleLine1={data.whyTitleLine1}
            onTitleLine1Change={(val) => updateField("whyTitleLine1", val)}
            titleLine1Label="Title Line 1"
            titleLine1Placeholder="e.g. Care, Coordination and"

            titleAccent={data.whyTitleLine2}
            onTitleAccentChange={(val) => updateField("whyTitleLine2", val)}
            titleAccentLabel="Title Line 2 (Accent / Highlight)"
            titleAccentPlaceholder="e.g. Transparency"

            description={data.whyText}
            onDescriptionChange={(val) => updateField("whyText", val)}
            descriptionLabel="Introduction Paragraph"
            descriptionPlaceholder="Clear information, thoughtful coordination and respectful support..."
          />

          {/* Reasons Repeatable List */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Reasons Cards</span>
                <p className="text-[10px] text-[#64748b]">Dark glass cards with gold/blue rim accents</p>
              </div>
              <button
                type="button"
                onClick={addReason}
                className="flex items-center gap-1 rounded bg-[#0b2a6b] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#380e1c] transition"
              >
                <Plus className="h-3 w-3" />
                <span>Add Reason</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {reasons.map((reason, i) => (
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
                        Reason #{i + 1}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeReason(i)}
                      title="Remove Reason"
                      className="flex items-center gap-1 text-[11px] font-medium text-[#94a3b8] hover:text-rose-600 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                    <div className="md:col-span-5 min-w-0">
                      <IconField
                        label="Icon"
                        value={reason.icon}
                        onChange={(val) => updateReason(i, "icon", val)}
                        altValue={reason.iconAlt}
                        onAltChange={(alt) => updateReason(i, "iconAlt", alt)}
                        placeholder="https://res.cloudinary.com/... or upload"
                      />
                    </div>

                    <div className="md:col-span-7 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Reason Title</label>
                      <input
                        type="text"
                        value={reason.title || ""}
                        onChange={(e) => updateReason(i, "title", e.target.value)}
                        placeholder="e.g. 24×7 Compassionate Support"
                        className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-6 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Reason Description</label>
                      <input
                        type="text"
                        value={reason.text || ""}
                        onChange={(e) => updateReason(i, "text", e.target.value)}
                        placeholder="e.g. Our caring team is available day and night..."
                        className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-4 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Link (Href)</label>
                      <input
                        type="text"
                        value={reason.href || ""}
                        onChange={(e) => updateReason(i, "href", e.target.value)}
                        placeholder="e.g. /contact-us"
                        className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-2 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Tone</label>
                      <select
                        value={reason.tone || "gold"}
                        onChange={(e) => updateReason(i, "tone", e.target.value)}
                        className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      >
                        <option value="gold">Gold</option>
                        <option value="blue">Blue</option>
                      </select>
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
