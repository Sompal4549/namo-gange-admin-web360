"use client";

import { ChevronRight } from "lucide-react";
import { Toggle } from "@/components/pages-cms/fields";

interface SectionHeaderProps {
  number: number;
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  badge?: string;
}

export function SectionHeader({
  number,
  title,
  isOpen,
  onToggle,
  enabled,
  onEnabledChange,
  badge,
}: SectionHeaderProps) {
  return (
    <div
      onClick={onToggle}
      className={`flex cursor-pointer items-center justify-between px-[14px] py-[10px] transition select-none ${
        isOpen ? "bg-[#fdf2f4] border-b border-[#f5d0d6]" : "bg-[#f8fafc] hover:bg-[#f1f5f9]"
      }`}
    >
      <div className="flex items-center gap-[8px]">
        <ChevronRight
          className={`h-4 w-4 text-[#0b2a6b] transition-transform duration-200 ${
            isOpen ? "rotate-90 text-[#3b0f1e]" : ""
          }`}
        />
        <span className="grid h-[20px] min-w-[20px] place-items-center rounded-full bg-[#ecf5eb] px-[5px] text-[10px] font-semibold text-[#2f7950]">
          {number}
        </span>
        <span className="text-[13px] font-semibold tracking-[0.01em] text-[#0b2a6b]">
          {title}
        </span>
        {badge && (
          <span className="rounded-[4px] bg-[#e0e7ff] px-[6px] py-[1px] text-[9px] font-medium text-[#3730a3]">
            {badge}
          </span>
        )}
        {!enabled && (
          <span className="rounded-[4px] bg-rose-50 border border-rose-200 px-[6px] py-[1px] text-[8px] font-bold text-rose-600">
            Disabled
          </span>
        )}
      </div>

      <div className="flex items-center gap-[10px]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-[6px]">
          <span className={`text-[11px] font-medium ${enabled ? "text-[#16a34a]" : "text-[#dc2626]"}`}>
            {enabled ? "Enabled" : "Disabled"}
          </span>
          <Toggle checked={enabled} onChange={onEnabledChange} />
        </div>
      </div>
    </div>
  );
}

