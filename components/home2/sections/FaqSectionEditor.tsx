"use client";

import { Plus, Trash2 } from "lucide-react";
import { SectionHeader, SectionTitleFields } from "../common";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqSectionData {
  isActive?: boolean;
  eyebrow?: string;
  heading?: string;
  headingAccent?: string;
  description?: string;
  items?: FaqItem[];
}

interface FaqSectionEditorProps {
  data: FaqSectionData;
  onChange: (data: FaqSectionData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function FaqSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: FaqSectionEditorProps) {
  const items = Array.isArray(data.items) ? data.items : [];

  const updateField = <K extends keyof FaqSectionData>(
    key: K,
    value: FaqSectionData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateItem = (index: number, key: keyof FaqItem, value: string) => {
    const nextItems = [...items];
    nextItems[index] = { ...nextItems[index], [key]: value };
    onChange({ ...data, items: nextItems });
  };

  const addItem = () => {
    onChange({
      ...data,
      items: [
        ...items,
        {
          question: "New FAQ Question?",
          answer: "",
        },
      ],
    });
  };

  const removeItem = (index: number) => {
    onChange({
      ...data,
      items: items.filter((_, i) => i !== index),
    });
  };

  return (
    <div
      className={`rounded-[6px] border transition ${
        isOpen ? "border-[#0b2a6b] bg-[#fbfbfa]" : "border-[#cbd5e1] bg-white hover:border-[#94a3b8]"
      }`}
    >
      <SectionHeader
        number={11}
        title="FAQs"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${items.length} questions`}
      />

      {isOpen && (
        <div className="flex flex-col gap-4 p-4 bg-[#fbfbfa]">
          {/* Multi-part Header: Eyebrow + Heading (Line 1) + Heading Accent (Line 2) + Paragraph */}
          <SectionTitleFields
            eyebrow={data.eyebrow}
            onEyebrowChange={(val) => updateField("eyebrow", val)}
            eyebrowLabel="Eyebrow Tagline"
            eyebrowPlaceholder="e.g. FAQs"

            titleLine1={data.heading}
            onTitleLine1Change={(val) => updateField("heading", val)}
            titleLine1Label="Heading Line 1"
            titleLine1Placeholder="e.g. Frequently Asked"

            titleAccent={data.headingAccent}
            onTitleAccentChange={(val) => updateField("headingAccent", val)}
            titleAccentLabel="Heading Line 2 (Accent / Highlight)"
            titleAccentPlaceholder="e.g. Questions"

            description={data.description}
            onDescriptionChange={(val) => updateField("description", val)}
            descriptionLabel="Description Text"
            descriptionPlaceholder="Find quick answers to common questions regarding funeral arrangements..."
          />

          {/* Q&A Items List */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Questions & Answers</span>
                <p className="text-[10px] text-[#64748b]">Expandable Q&A accordion list</p>
              </div>
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-1 rounded bg-[#0b2a6b] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#380e1c] transition"
              >
                <Plus className="h-3 w-3" />
                <span>Add Question</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {items.map((item, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-2 rounded border border-[#e2e8f0] bg-white p-3 shadow-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#0b2a6b]">
                      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#f1f5f9] text-[10px] text-[#64748b]">
                        {i + 1}
                      </span>
                      Question #{i + 1}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeItem(i)}
                      title="Remove Question"
                      className="p-1 text-[#94a3b8] hover:text-rose-600 transition"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-[#475569]">Question</label>
                    <input
                      type="text"
                      value={item.question || ""}
                      onChange={(e) => updateItem(i, "question", e.target.value)}
                      placeholder="e.g. What should our family do immediately upon a loved one's passing?"
                      className="rounded border border-[#cbd5e1] px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-semibold text-[#475569]">Answer</label>
                    <textarea
                      rows={3}
                      value={item.answer || ""}
                      onChange={(e) => updateItem(i, "answer", e.target.value)}
                      placeholder="e.g. Call our 24x7 helpline immediately..."
                      className="rounded border border-[#cbd5e1] p-2.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                    />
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
