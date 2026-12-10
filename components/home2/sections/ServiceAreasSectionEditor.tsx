"use client";

import { Plus, Trash2 } from "lucide-react";
import { SectionHeader, ImageUploadField, IconField, SectionTitleFields, CtaButtonFields } from "../common";

export interface ServiceAreaPoint {
  icon: string;
  bold: string;
  text: string;
}

export interface ServiceAreasData {
  isActive?: boolean;
  eyebrow?: string;
  title?: string;
  titleAccent?: string;
  description?: string;
  image?: string;
  imageAlt?: string;
  ctaLabel?: string;
  ctaSubtext?: string;
  ctaHref?: string;
  points?: ServiceAreaPoint[];
}

interface ServiceAreasSectionEditorProps {
  data: ServiceAreasData;
  onChange: (data: ServiceAreasData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function ServiceAreasSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: ServiceAreasSectionEditorProps) {
  const points = Array.isArray(data.points) ? data.points : [];

  const updateField = <K extends keyof ServiceAreasData>(key: K, value: ServiceAreasData[K]) => {
    onChange({ ...data, [key]: value });
  };

  const updatePoint = (index: number, key: keyof ServiceAreaPoint, value: string) => {
    const nextPoints = [...points];
    nextPoints[index] = { ...nextPoints[index], [key]: value };
    onChange({ ...data, points: nextPoints });
  };

  const addPoint = () => {
    onChange({
      ...data,
      points: [...points, { icon: "fi-rr-clock-three", bold: "", text: "" }],
    });
  };

  const removePoint = (index: number) => {
    onChange({
      ...data,
      points: points.filter((_, i) => i !== index),
    });
  };

  return (
    <div
      className={`rounded-[6px] border transition ${
        isOpen ? "border-[#0b2a6b] bg-[#fbfbfa]" : "border-[#cbd5e1] bg-white hover:border-[#94a3b8]"
      }`}
    >
      <SectionHeader
        number={2}
        title="Service Areas"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${points.length} points`}
      />

      {isOpen && (
        <div className="flex flex-col gap-4 p-4 bg-[#fbfbfa]">
          {/* Multi-part Header: Eyebrow + Title Line 1 + Title Accent (Line 2) + Description */}
          <SectionTitleFields
            eyebrow={data.eyebrow}
            onEyebrowChange={(val) => updateField("eyebrow", val)}
            eyebrowLabel="Eyebrow Tagline"
            eyebrowPlaceholder="e.g. Our Service Areas"

            titleLine1={data.title}
            onTitleLine1Change={(val) => updateField("title", val)}
            titleLine1Label="Title Line 1"
            titleLine1Placeholder="e.g. Serving Families Across"

            titleAccent={data.titleAccent}
            onTitleAccentChange={(val) => updateField("titleAccent", val)}
            titleAccentLabel="Title Line 2 (Accent / Cities)"
            titleAccentPlaceholder="e.g. Delhi & London"

            description={data.description}
            onDescriptionChange={(val) => updateField("description", val)}
            descriptionLabel="Description Text"
            descriptionPlaceholder="Available across Delhi NCR and London for immediate assistance..."
          />

          {/* Side Graphic Image */}
          <div className="rounded border border-[#e2e8f0] bg-white p-3">
            <ImageUploadField
              label="Service Areas Showcase Image"
              value={data.image || ""}
              onChange={(url) => updateField("image", url)}
              altValue={data.imageAlt || ""}
              onAltChange={(alt) => updateField("imageAlt", alt)}
              placeholder="https://res.cloudinary.com/... or upload"
            />
          </div>

          {/* CTA Button Settings (Label, Subtext, Link separated) */}
          <CtaButtonFields
            label={data.ctaLabel || ""}
            onLabelChange={(val) => updateField("ctaLabel", val)}
            labelText="CTA Button Label"
            labelPlaceholder="e.g. Check Service Areas"

            subtext={data.ctaSubtext || ""}
            onSubtextChange={(val) => updateField("ctaSubtext", val)}
            subtextText="CTA Subtext"
            subtextPlaceholder="e.g. See Currently Available Locations"

            href={data.ctaHref || ""}
            onHrefChange={(val) => updateField("ctaHref", val)}
            hrefText="CTA Target Link (Href)"
            hrefPlaceholder="e.g. /service-areas"
          />

          {/* Highlight Points List */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Service Area Highlights</span>
                <p className="text-[10px] text-[#64748b]">Key features strip (e.g. 24x7 Assistance, At Your Home)</p>
              </div>
              <button
                type="button"
                onClick={addPoint}
                className="flex items-center gap-1 rounded bg-[#0b2a6b] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#380e1c] transition"
              >
                <Plus className="h-3 w-3" />
                <span>Add Point</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {points.map((pt, i) => (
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
                        Highlight Point #{i + 1}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePoint(i)}
                      title="Remove Point"
                      className="flex items-center gap-1 text-[11px] font-medium text-[#94a3b8] hover:text-rose-600 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Remove</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5">
                    <div className="md:col-span-4 min-w-0">
                      <IconField
                        label="Point Icon"
                        value={pt.icon}
                        onChange={(val) => updatePoint(i, "icon", val)}
                        placeholder="e.g. fi-rr-clock-three"
                      />
                    </div>

                    <div className="md:col-span-4 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Bold Header</label>
                      <input
                        type="text"
                        value={pt.bold || ""}
                        onChange={(e) => updatePoint(i, "bold", e.target.value)}
                        placeholder="e.g. 24 × 7"
                        className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-4 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Point Text</label>
                      <input
                        type="text"
                        value={pt.text || ""}
                        onChange={(e) => updatePoint(i, "text", e.target.value)}
                        placeholder="e.g. Assistance"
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
