"use client";

import { Plus, Trash2 } from "lucide-react";
import { SectionHeader, ImageUploadField, SectionTitleFields, CtaButtonFields } from "../common";

export interface BlogItem {
  tag: string;
  tone: "peach" | "blue";
  title: string;
  text: string;
  href: string;
  photo: string;
  alt: string;
}

export interface BlogSectionData {
  isActive?: boolean;
  eyebrow?: string;
  title?: string;
  accent?: string;
  text?: string;
  buttonLabel?: string;
  buttonHref?: string;
  items?: BlogItem[];
}

interface BlogSectionEditorProps {
  data: BlogSectionData;
  onChange: (data: BlogSectionData) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export function BlogSectionEditor({
  data,
  onChange,
  isOpen,
  onToggle,
}: BlogSectionEditorProps) {
  const items = Array.isArray(data.items) ? data.items : [];

  const updateField = <K extends keyof BlogSectionData>(
    key: K,
    value: BlogSectionData[K]
  ) => {
    onChange({ ...data, [key]: value });
  };

  const updateItem = (index: number, key: keyof BlogItem, value: unknown) => {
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
          tag: "Guide",
          tone: "peach",
          title: "New Blog Article",
          text: "",
          href: "/resources",
          photo: "",
          alt: "",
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
        number={10}
        title="Blog"
        isOpen={isOpen}
        onToggle={onToggle}
        enabled={data.isActive !== false}
        onEnabledChange={(enabled) => updateField("isActive", enabled)}
        badge={`${items.length} articles`}
      />

      {isOpen && (
        <div className="flex flex-col gap-4 p-4 bg-[#fbfbfa]">
          {/* Multi-part Header: Eyebrow + Title Line 1 + Title Accent (Line 2) + Paragraph */}
          <SectionTitleFields
            eyebrow={data.eyebrow}
            onEyebrowChange={(val) => updateField("eyebrow", val)}
            eyebrowLabel="Eyebrow Tagline"
            eyebrowPlaceholder="e.g. Resources & Guidance"

            titleLine1={data.title}
            onTitleLine1Change={(val) => updateField("title", val)}
            titleLine1Label="Title Line 1"
            titleLine1Placeholder="e.g. Helpful Articles"

            titleAccent={data.accent}
            onTitleAccentChange={(val) => updateField("accent", val)}
            titleAccentLabel="Title Line 2 (Accent / Subtitle)"
            titleAccentPlaceholder="e.g. & Guides"

            description={data.text}
            onDescriptionChange={(val) => updateField("text", val)}
            descriptionLabel="Introduction Paragraph"
            descriptionPlaceholder="Practical guides, ritual insights, and emotional support articles for families..."
          />

          {/* Action button settings */}
          <CtaButtonFields
            label={data.buttonLabel || ""}
            onLabelChange={(val) => updateField("buttonLabel", val)}
            labelText="All Resources Button Label"
            labelPlaceholder="e.g. View All Resources"

            href={data.buttonHref || ""}
            onHrefChange={(val) => updateField("buttonHref", val)}
            hrefText="Button Target Link (Href)"
            hrefPlaceholder="e.g. /resources"
          />

          {/* Blog Cards List */}
          <div className="flex flex-col gap-2.5 pt-2 border-t border-[#e2e8f0]">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[12px] font-bold text-[#1e293b]">Featured Blog Articles</span>
                <p className="text-[10px] text-[#64748b]">Articles shown on the homepage</p>
              </div>
              <button
                type="button"
                onClick={addItem}
                className="flex items-center gap-1 rounded bg-[#0b2a6b] px-2.5 py-1 text-[10.5px] font-semibold text-white hover:bg-[#380e1c] transition"
              >
                <Plus className="h-3 w-3" />
                <span>Add Article</span>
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
                      label="Article Cover Photo"
                      value={item.photo}
                      onChange={(url) => updateItem(i, "photo", url)}
                      altValue={item.alt}
                      onAltChange={(alt) => updateItem(i, "alt", alt)}
                      placeholder="https://res.cloudinary.com/... or upload"
                    />
                  </div>

                  <div className="flex-1 flex flex-col gap-2 w-full">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                      <div className="flex flex-col gap-0.5">
                        <label className="text-[10px] font-semibold text-[#475569]">Category / Tag</label>
                        <input
                          type="text"
                          value={item.tag || ""}
                          onChange={(e) => updateItem(i, "tag", e.target.value)}
                          placeholder="e.g. Guide, Rituals"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <label className="text-[10px] font-semibold text-[#475569]">Card Tone</label>
                        <select
                          value={item.tone || "peach"}
                          onChange={(e) => updateItem(i, "tone", e.target.value)}
                          className="rounded border border-[#cbd5e1] bg-white px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        >
                          <option value="peach">Peach (Warm)</option>
                          <option value="blue">Blue (Cool)</option>
                        </select>
                      </div>

                      <div className="flex flex-col gap-0.5">
                        <label className="text-[10px] font-semibold text-[#475569]">Article Link (Href)</label>
                        <input
                          type="text"
                          value={item.href || ""}
                          onChange={(e) => updateItem(i, "href", e.target.value)}
                          placeholder="e.g. /resources/hindu-rituals"
                          className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <label className="text-[10px] font-semibold text-[#475569]">Article Title</label>
                      <input
                        type="text"
                        value={item.title || ""}
                        onChange={(e) => updateItem(i, "title", e.target.value)}
                        placeholder="e.g. Understanding Hindu Antim Sanskar: Rituals & Significance"
                        className="rounded border border-[#cbd5e1] px-2 py-1 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <label className="text-[10px] font-semibold text-[#475569]">Short Excerpt</label>
                      <textarea
                        rows={2}
                        value={item.text || ""}
                        onChange={(e) => updateItem(i, "text", e.target.value)}
                        placeholder="Brief summary shown on the card..."
                        className="rounded border border-[#cbd5e1] p-2 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeItem(i)}
                    title="Remove Article"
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
