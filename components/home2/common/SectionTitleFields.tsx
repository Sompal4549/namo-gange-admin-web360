"use client";

interface SectionTitleFieldsProps {
  eyebrow?: string;
  onEyebrowChange?: (val: string) => void;
  eyebrowLabel?: string;
  eyebrowPlaceholder?: string;

  titleLine1?: string;
  onTitleLine1Change?: (val: string) => void;
  titleLine1Label?: string;
  titleLine1Placeholder?: string;
  /** More than 1: the title is a multi-line box that keeps its line breaks (Enter = new line on the website).
   * A single-line <input> silently drops line breaks, so a title saved with breaks loses them on the next save. */
  titleLine1Rows?: number;

  titleAccent?: string;
  onTitleAccentChange?: (val: string) => void;
  titleAccentLabel?: string;
  titleAccentPlaceholder?: string;

  subheading?: string;
  onSubheadingChange?: (val: string) => void;
  subheadingLabel?: string;
  subheadingPlaceholder?: string;

  description?: string;
  onDescriptionChange?: (val: string) => void;
  descriptionLabel?: string;
  descriptionPlaceholder?: string;
  descriptionRows?: number;
}

/**
 * Reusable modular component for multi-part headings and paragraphs.
 * Separates Title Line 1, Title Line 2 (Accent / Highlight), Eyebrow, and Description
 * so they are never forced into a single monolithic field.
 */
export function SectionTitleFields({
  eyebrow,
  onEyebrowChange,
  eyebrowLabel = "Eyebrow Tagline",
  eyebrowPlaceholder = "e.g. Compassionate Support",

  titleLine1,
  onTitleLine1Change,
  titleLine1Label = "Main Title (Line 1)",
  titleLine1Placeholder = "e.g. Respectful & Dignified",
  titleLine1Rows = 1,

  titleAccent,
  onTitleAccentChange,
  titleAccentLabel = "Title Accent (Line 2 / Highlight)",
  titleAccentPlaceholder = "e.g. Funeral Services",

  subheading,
  onSubheadingChange,
  subheadingLabel = "Subheading / Lead",
  subheadingPlaceholder = "Short secondary subtitle...",

  description,
  onDescriptionChange,
  descriptionLabel = "Description Text",
  descriptionPlaceholder = "Detailed paragraph explaining this section...",
  descriptionRows = 2,
}: SectionTitleFieldsProps) {
  return (
    <div className="flex flex-col gap-3">
      {/* 3-column grid for Eyebrow + Title Line 1 + Title Accent */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {onEyebrowChange && (
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-[#334155]">{eyebrowLabel}</label>
            <input
              type="text"
              value={eyebrow || ""}
              onChange={(e) => onEyebrowChange(e.target.value)}
              placeholder={eyebrowPlaceholder}
              className="rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
            />
          </div>
        )}

        {onTitleLine1Change && (
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-[#334155]">{titleLine1Label}</label>
            {titleLine1Rows > 1 ? (
              <textarea
                rows={titleLine1Rows}
                value={titleLine1 || ""}
                onChange={(e) => onTitleLine1Change(e.target.value)}
                placeholder={titleLine1Placeholder}
                className="resize-y rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-[11px] leading-snug text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
              />
            ) : (
              <input
                type="text"
                value={titleLine1 || ""}
                onChange={(e) => onTitleLine1Change(e.target.value)}
                placeholder={titleLine1Placeholder}
                className="rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
              />
            )}
          </div>
        )}

        {onTitleAccentChange && (
          <div className="flex flex-col gap-1">
            <label className="text-[11px] font-semibold text-[#334155]">{titleAccentLabel}</label>
            <input
              type="text"
              value={titleAccent || ""}
              onChange={(e) => onTitleAccentChange(e.target.value)}
              placeholder={titleAccentPlaceholder}
              className="rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
            />
          </div>
        )}
      </div>

      {/* Optional Subheading */}
      {onSubheadingChange && (
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-[#334155]">{subheadingLabel}</label>
          <input
            type="text"
            value={subheading || ""}
            onChange={(e) => onSubheadingChange(e.target.value)}
            placeholder={subheadingPlaceholder}
            className="rounded border border-[#cbd5e1] bg-white px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
          />
        </div>
      )}

      {/* Description Paragraph */}
      {onDescriptionChange && (
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-[#334155]">{descriptionLabel}</label>
          <textarea
            rows={descriptionRows}
            value={description || ""}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder={descriptionPlaceholder}
            className="rounded border border-[#cbd5e1] bg-white p-2.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
          />
        </div>
      )}
    </div>
  );
}

