"use client";

import { Plus, Trash2 } from "lucide-react";
import { SectionHeader, IconField, SectionTitleFields } from "../common";

export interface HowItWorksStep {
  title: string;
  text: string;
  icon: string;
  iconAlt: string;
}

export interface HowItWorksSectionData {
  isActive?: boolean;
  howEyebrow?: string;
  howTitle?: string;
  howTitleAccent?: string;
  howText?: string;
  steps?: HowItWorksStep[];
}

interface HowItWorksSectionEditorProps {
  data: HowItWorksSectionData;
  onChange: (data: HowItWorksSectionData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function HowItWorksSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: HowItWorksSectionEditorProps) {
  const steps = Array.isArray(data.steps) ? data.steps : [];

  const updateField = <K extends keyof HowItWorksSectionData>(
    key: K,
    value: HowItWorksSectionData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateStep = (index: number, key: keyof HowItWorksStep, value: string) => {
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
          title: `Step ${steps.length + 1}`,
          text: "",
          icon: "",
          iconAlt: "",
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
        number={7}
        title="How It Works"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${steps.length} steps`}
      />

      {isOpen && (
        <div className="flex flex-col gap-4 p-4 bg-[#fbfbfa]">
          {/* Multi-part Header: Eyebrow + Title Line 1 + Title Accent (Line 2) + Paragraph */}
          <SectionTitleFields
            eyebrow={data.howEyebrow}
            onEyebrowChange={(val) => updateField("howEyebrow", val)}
            eyebrowLabel="Eyebrow Tagline"
            eyebrowPlaceholder="e.g. How It Works"

            titleLine1={data.howTitle}
            onTitleLine1Change={(val) => updateField("howTitle", val)}
            titleLine1Label="Title Line 1"
            titleLine1Placeholder="e.g. A Clear, Simple"

            titleAccent={data.howTitleAccent}
            onTitleAccentChange={(val) => updateField("howTitleAccent", val)}
            titleAccentLabel="Title Line 2 (Accent / Highlight)"
            titleAccentPlaceholder="e.g. Process"

            description={data.howText}
            onDescriptionChange={(val) => updateField("howText", val)}
            descriptionLabel="Process Guidance Paragraph"
            descriptionPlaceholder="From your first enquiry to the completion of arrangements, we guide you at every step..."
          />

          {/* Steps Repeatable List */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Process Steps</span>
                <p className="text-[10px] text-[#64748b]">Step-by-step guidance cards for families</p>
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
                        Process Step #{i + 1}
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
                    <div className="md:col-span-4 min-w-0">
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
                      <label className="text-[11px] font-semibold text-[#334155]">Step Title</label>
                      <input
                        type="text"
                        value={step.title || ""}
                        onChange={(e) => updateStep(i, "title", e.target.value)}
                        placeholder="e.g. 1. Immediate Contact"
                        className="w-full rounded border border-[#cbd5e1] bg-white px-2.5 h-[38px] text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="md:col-span-4 min-w-0 flex flex-col gap-1.5">
                      <label className="text-[11px] font-semibold text-[#334155]">Step Description</label>
                      <input
                        type="text"
                        value={step.text || ""}
                        onChange={(e) => updateStep(i, "text", e.target.value)}
                        placeholder="e.g. Call our round-the-clock helpline..."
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
