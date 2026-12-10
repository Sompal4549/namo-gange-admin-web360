"use client";

import { useRef, useState, useEffect } from "react";
import { Upload, X, Loader2, Sparkles, Image as ImageIcon } from "lucide-react";
import { uploadApi } from "@/lib/uploadApi";

interface IconFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  altValue?: string;
  onAltChange?: (alt: string) => void;
  placeholder?: string;
  folder?: string;
}

export function IconField({
  label,
  value,
  onChange,
  altValue,
  onAltChange,
  placeholder = "Icon class (e.g. fi-rr-clock) or image URL...",
  folder = "namogange/icons",
}: IconFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset error state when value changes
  useEffect(() => {
    setLoadError(false);
  }, [value]);

  const isImagePath =
    value?.startsWith("/") ||
    value?.startsWith("http://") ||
    value?.startsWith("https://") ||
    value?.startsWith("data:");

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadApi.file(file, folder);
      onChange(res.url);
    } catch {
      // silently handle or ignore
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-1.5 w-full min-w-0">
      <label className="text-[11px] font-semibold text-[#334155]">{label}</label>

      <div className="flex items-start gap-2.5 w-full min-w-0">
        {/* Preview box */}
        <div className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded border border-[#cbd5e1] bg-[#f8fafc] text-[#0b2a6b] overflow-hidden p-0.5">
          {value ? (
            isImagePath ? (
              loadError ? (
                <ImageIcon className="h-4 w-4 text-[#cbd5e1]" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={value}
                  src={value}
                  alt={altValue || "icon"}
                  className="max-h-7 max-w-7 object-contain"
                  onError={() => setLoadError(true)}
                />
              )
            ) : (
              <i className={`${value} text-lg leading-none`} />
            )
          ) : (
            <Sparkles className="h-4 w-4 text-[#94a3b8]" />
          )}
        </div>

        {/* Input & Action Buttons */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0 w-full">
            <input
              type="text"
              value={value || ""}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="flex-1 min-w-0 h-[38px] rounded border border-[#cbd5e1] bg-white px-2.5 text-[11px] text-[#1e293b] placeholder-[#94a3b8] focus:border-[#0b2a6b] focus:outline-none transition"
            />

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUpload}
            />

            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              title="Upload icon image / SVG"
              className="flex h-[38px] items-center gap-1.5 rounded border border-[#cbd5e1] bg-[#f8fafc] px-2.5 text-[11px] font-medium text-[#0b2a6b] hover:bg-white hover:border-[#0b2a6b] disabled:opacity-50 shrink-0 transition"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Upload</span>
                </>
              )}
            </button>

            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                title="Clear icon"
                className="flex h-[38px] w-[34px] items-center justify-center rounded border border-[#e2e8f0] bg-white text-[#64748b] hover:text-rose-600 hover:border-rose-300 shrink-0 transition"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {onAltChange !== undefined && (
            <input
              type="text"
              value={altValue || ""}
              onChange={(e) => onAltChange(e.target.value)}
              placeholder="Icon Alt text (for screen readers & SEO)..."
              className="h-[30px] rounded border border-[#e2e8f0] bg-white px-2.5 text-[10px] text-[#475569] placeholder-[#94a3b8] focus:border-[#0b2a6b] focus:outline-none"
            />
          )}
        </div>
      </div>
    </div>
  );
}
