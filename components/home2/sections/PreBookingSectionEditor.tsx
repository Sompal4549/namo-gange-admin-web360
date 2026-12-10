"use client";

import { Plus, Trash2 } from "lucide-react";
import { SectionHeader, IconField, SectionTitleFields, CtaButtonFields } from "../common";

export interface PreBookingStep {
  slug: string;
  title: string;
  text: string;
  icon: string;
  iconAlt: string;
  blue: boolean;
}

export interface PreBookingSectionData {
  isActive?: boolean;
  eyebrow?: string;
  titleLine1?: string;
  titleLine2?: string;
  subheading?: string;
  description?: string;
  ctaLabel?: string;
  ctaHref?: string;
  steps?: PreBookingStep[];
}

interface PreBookingSectionEditorProps {
  data: PreBookingSectionData;
  onChange: (data: PreBookingSectionData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function PreBookingSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: PreBookingSectionEditorProps) {
  const steps = Array.isArray(data.steps) ? data.steps : [];

  const updateField = <K extends keyof PreBookingSectionData>(
    key: K,
    value: PreBookingSectionData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateStep = (index: number, key: keyof PreBookingStep, value: unknown) => {
    const nextSteps = [...steps];
    nextSteps[index] = { ...nextSteps[index], [key]: value };
    onChange({ ...data, steps: nextSteps });
  };

  const addStep = () => {
    onChange({
      ...data,
      steps: [
        ...steps,
        {
          slug: `step-${steps.length + 1}`,
          title: "New Step",
          text: "",
          icon: "",
          iconAlt: "",
          blue: false,
        },
      ],
    });
  };

  const removeStep = (index: number) => {
    onChange({
      ...data,
      steps: steps.filter((_, i) => i !== index),
    });
  };

  return (
    <div
      className={`rounded-[6px] border transition ${
        isOpen ? "border-[#0b2a6b] bg-[#fbfbfa]" : "border-[#cbd5e1] bg-white hover:border-[#94a3b8]"
      }`}
    >
      <SectionHeader
        number={5}
        title="Pre-Booking"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${steps.length} steps`}
      />

      {isOpen && (
        <div className="flex flex-col gap-4 p-4 bg-[#fbfbfa]">
          {/* Multi-part Header: Eyebrow + Title Line 1 + Title Line 2 (Accent) + Subheading + Description */}
          <SectionTitleFields
            eyebrow={data.eyebrow}
            onEyebrowChange={(val) => updateField("eyebrow", val)}
            eyebrowLabel="Eyebrow Tagline"
            eyebrowPlaceholder="e.g. Pre-Planning"

            titleLine1={data.titleLine1}
            onTitleLine1Change={(val) => updateField("titleLine1", val)}
            titleLine1Label="Title Line 1"
            titleLine1Placeholder="e.g. Plan Ahead with"

            titleAccent={data.titleLine2}
            onTitleAccentChange={(val) => updateField("titleLine2", val)}
            titleAccentLabel="Title Line 2 (Accent / Highlight)"
            titleAccentPlaceholder="e.g. Pre-Booking"

            subheading={data.subheading}
            onSubheadingChange={(val) => updateField("subheading", val)}
            subheadingLabel="Subheading"
            subheadingPlaceholder="e.g. Peace of mind for your family, secured in advance."

            description={data.description}
            onDescriptionChange={(val) => updateField("description", val)}
            descriptionLabel="Detailed Guidance Paragraph"
            descriptionPlaceholder="Ensure your wishes are documented and your loved ones are spared stressful decisions..."
          />

          {/* CTA Button Settings */}
          <CtaButtonFields
            label={data.ctaLabel || ""}
            onLabelChange={(val) => updateField("ctaLabel", val)}
            labelText="CTA Button Label"
            labelPlaceholder="e.g. Request Pre-Booking Consultation"

            href={data.ctaHref || ""}
            onHrefChange={(val) => updateField("ctaHref", val)}
            hrefText="CTA Target Link (Href)"
            hrefPlaceholder="e.g. /pre-booking"
          />

          {/* Steps Repeatable List */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Pre-Booking Steps</span>
                <p className="text-[10px] text-[#64748b]">Step cards displayed in the pre-booking strip</p>
              </div>
              <button
                type="button"
                onClick={addStep}
                className="flex items-center gap-1 rounded bg-[#0b2a6b] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#380e1c] transition"
              >
                <Plus className="h-3 w-3" />
                <span>Add Step</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {steps.map((step, i) => (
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
                        Pre-Booking Step #{i + 1}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeStep(i)}
                      title="Remove Step"
                      className="flex items-center gap-1 text-[11px] font-medium text-[#94a3b8] hover:text-rose-600 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                    <div className="md:col-span-5 min-w-0">
                      <IconField
                        label="Step Icon"
                        value={step.icon}
                        onChange={(val) => updateStep(i, "icon", val)}
                        altValue={step.iconAlt}
                        onAltChange={(alt) => updateStep(i, "iconAlt", alt)}
                        placeholder="https://res.cloudinary.com/... or upload"
                      />
                    </div>

                    <div className="md:col-span-4 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Slug (Identifier)</label>
                      <input
                        type="text"
                        value={step.slug || ""}
                        onChange={(e) => updateStep(i, "slug", e.target.value)}
                        placeholder="e.g. select-service"
                        className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-3 min-w-0 flex items-center gap-2 pt-6">
                      <input
                        type="checkbox"
                        id={`blue-${i}`}
                        checked={Boolean(step.blue)}
                        onChange={(e) => updateStep(i, "blue", e.target.checked)}
                        className="h-4 w-4 rounded border-[#cbd5e1] text-[#0b2a6b] focus:ring-0"
                      />
                      <label htmlFor={`blue-${i}`} className="text-[11px] font-medium text-[#334155] cursor-pointer">
                        Blue Accent Styling
                      </label>
                    </div>

                    <div className="md:col-span-4 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Step Title</label>
                      <input
                        type="text"
                        value={step.title || ""}
                        onChange={(e) => updateStep(i, "title", e.target.value)}
                        placeholder="e.g. Select Your Service"
                        className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-8 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Step Description</label>
                      <input
                        type="text"
                        value={step.text || ""}
                        onChange={(e) => updateStep(i, "text", e.target.value)}
                        placeholder="e.g. Choose funeral, ritual and repatriation options."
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
