"use client";

interface CtaButtonFieldsProps {
  label: string;
  onLabelChange: (val: string) => void;
  labelText?: string;
  labelPlaceholder?: string;

  href: string;
  onHrefChange: (val: string) => void;
  hrefText?: string;
  hrefPlaceholder?: string;

  subtext?: string;
  onSubtextChange?: (val: string) => void;
  subtextText?: string;
  subtextPlaceholder?: string;
}

export function CtaButtonFields({
  label,
  onLabelChange,
  labelText = "Button / CTA Label",
  labelPlaceholder = "e.g. Check Service Areas",

  href,
  onHrefChange,
  hrefText = "Target Link (Href)",
  hrefPlaceholder = "e.g. /service-areas",

  subtext,
  onSubtextChange,
  subtextText = "Subtext / Microcopy",
  subtextPlaceholder = "e.g. See Currently Available Locations",
}: CtaButtonFieldsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 rounded border border-[#e2e8f0] bg-white p-3">
      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-semibold text-[#334155]">{labelText}</label>
        <input
          type="text"
          value={label || ""}
          onChange={(e) => onLabelChange(e.target.value)}
          placeholder={labelPlaceholder}
          className="rounded border border-[#cbd5e1] px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
        />
      </div>

      {onSubtextChange && (
        <div className="flex flex-col gap-1">
          <label className="text-[11px] font-semibold text-[#334155]">{subtextText}</label>
          <input
            type="text"
            value={subtext || ""}
            onChange={(e) => onSubtextChange(e.target.value)}
            placeholder={subtextPlaceholder}
            className="rounded border border-[#cbd5e1] px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
          />
        </div>
      )}

      <div className="flex flex-col gap-1">
        <label className="text-[11px] font-semibold text-[#334155]">{hrefText}</label>
        <input
          type="text"
          value={href || ""}
          onChange={(e) => onHrefChange(e.target.value)}
          placeholder={hrefPlaceholder}
          className="rounded border border-[#cbd5e1] px-2.5 py-1.5 text-[11px] text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
        />
      </div>
    </div>
  );
}

