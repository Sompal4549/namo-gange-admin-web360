"use client";

import { Plus, Trash2 } from "lucide-react";
import { SectionHeader, ImageUploadField, SectionTitleFields } from "../common";

export interface TestimonialItem {
  name: string;
  city: string;
  photo: string;
  text: string;
}

export interface TestimonialsSectionData {
  isActive?: boolean;
  eyebrow?: string;
  title?: string;
  titleAccent?: string;
  text?: string;
  items?: TestimonialItem[];
}

interface TestimonialsSectionEditorProps {
  data: TestimonialsSectionData;
  onChange: (data: TestimonialsSectionData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function TestimonialsSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: TestimonialsSectionEditorProps) {
  const items = Array.isArray(data.items) ? data.items : [];

  const updateField = <K extends keyof TestimonialsSectionData>(
    key: K,
    value: TestimonialsSectionData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateItem = (index: number, key: keyof TestimonialItem, value: string) => {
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
          name: "Client Name",
          city: "New Delhi",
          photo: "",
          text: "",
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
        number={9}
        title="Testimonials"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${items.length} reviews`}
      />

      {isOpen && (
        <div className="flex flex-col gap-4 p-4 bg-[#fbfbfa]">
          {/* Multi-part Header: Eyebrow + Title Line 1 + Title Accent (Line 2) + Paragraph */}
          <SectionTitleFields
            eyebrow={data.eyebrow}
            onEyebrowChange={(val) => updateField("eyebrow", val)}
            eyebrowLabel="Eyebrow Tagline"
            eyebrowPlaceholder="e.g. Testimonials"

            titleLine1={data.title}
            onTitleLine1Change={(val) => updateField("title", val)}
            titleLine1Label="Title Line 1"
            titleLine1Placeholder="e.g. Words of Trust"

            titleAccent={data.titleAccent}
            onTitleAccentChange={(val) => updateField("titleAccent", val)}
            titleAccentLabel="Title Line 2 (Accent / Subtitle)"
            titleAccentPlaceholder="e.g. and Peace"

            description={data.text}
            onDescriptionChange={(val) => updateField("text", val)}
            descriptionLabel="Introduction Paragraph"
            descriptionPlaceholder="Hear from families who found comfort and reliable support in their moments of need..."
          />

          {/* Testimonials List */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Family Testimonials</span>
                <p className="text-[10px] text-[#64748b]">Reviews and real quotes from supported families</p>
              </div>
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-1 rounded bg-[#0b2a6b] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#380e1c] transition"
              >
                <Plus className="h-3 w-3" />
                <span>Add Testimonial</span>
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {items.map((item, i) => (
                <div
                  key={i}
                  className="flex flex-col md:flex-row items-start gap-3 rounded border border-[#e2e8f0] bg-white p-3 shadow-xs"
                >
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#f1f5f9] text-[10px] font-bold text-[#64748b] mt-1">
                    {i + 1}
                  </span>

                  <div className="w-full md:w-[220px] shrink-0">
                    <ImageUploadField
                      label="Client Avatar Photo"
                      value={item.photo}
                      onChange={(url) => updateItem(i, "photo", url)}
                      placeholder="https://res.cloudinary.com/... or upload"
                    />
                  </div>

                  <div className="flex-1 flex flex-col gap-2 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      <div className="flex flex-col gap-0.5">
                        <label className="text-[10px] font-semibold text-[#475569]">Name</label>
                        <input
                          type="text"
                          value={item.name || ""}
                          onChange={(e) => updateItem(i, "name", e.target.value)}
                          placeholder="e.g. Rajesh Sharma"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <label className="text-[10px] font-semibold text-[#475569]">Location / City</label>
                        <input
                          type="text"
                          value={item.city || ""}
                          onChange={(e) => updateItem(i, "city", e.target.value)}
                          placeholder="e.g. New Delhi"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <label className="text-[10px] font-semibold text-[#475569]">Testimonial Quote</label>
                      <textarea
                        rows={2}
                        value={item.text || ""}
                        onChange={(e) => updateItem(i, "text", e.target.value)}
                        placeholder="Namo Gange Trust took care of every single arrangement with immense patience..."
                        className="rounded border border-[#cbd5e1] p-2 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    title="Remove Testimonial"
                    className="self-end md:self-center p-1.5 text-[#94a3b8] hover:text-rose-600 transition"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
