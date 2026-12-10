"use client";

import { useRef, useState, useEffect } from "react";
import { Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import { uploadApi } from "@/lib/uploadApi";

interface ImageUploadFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  altValue?: string;
  onAltChange?: (alt: string) => void;
  placeholder?: string;
  folder?: string;
}

export function ImageUploadField({
  label,
  value,
  onChange,
  altValue,
  onAltChange,
  placeholder = "https://res.cloudinary.com/... or upload...",
  folder = "namo-gange/content",
}: ImageUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [error, setError] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset load error when value changes
  useEffect(() => {
    setLoadError(false);
  }, [value]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const res = await uploadApi.file(file, folder);
      onChange(res.url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col gap-1.5 w-full min-w-0">
      <label className="text-[11px] font-semibold text-[#334155]">{label}</label>

      <div className="flex items-start gap-3 w-full min-w-0">
        {/* Thumbnail Preview */}
        <div className="relative flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded border border-[#cbd5e1] bg-[#f8fafc] overflow-hidden">
          {value && !loadError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={value}
              src={value}
              alt={altValue || label}
              className="h-full w-full object-cover"
              onError={() => setLoadError(true)}
            />
          ) : (
            <ImageIcon className="h-6 w-6 text-[#94a3b8]" />
          )}
          {value && (
            <button
              type="button"
              onClick={() => onChange("")}
              title="Remove image"
              className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-white hover:bg-rose-700 shadow"
            >
              <X className="h-3 w-3" />
            </button>
          )}
        </div>

        {/* URL Input & Upload Action */}
        <div className="flex-1 min-w-0 flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0 w-full">
            <input
              type="text"
              value={value || ""}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              className="flex-1 min-w-0 h-[38px] rounded border border-[#cbd5e1] bg-white px-2.5 text-[11px] text-[#1e293b] placeholder-[#94a3b8] focus:border-[#0b2a6b] focus:outline-none"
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
              className="flex h-[38px] items-center gap-1 rounded border border-[#cbd5e1] bg-[#f8fafc] px-2.5 text-[11px] font-medium text-[#0b2a6b] hover:bg-white hover:border-[#0b2a6b] disabled:opacity-50 shrink-0 transition"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span className="hidden sm:inline">Uploading...</span>
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Upload</span>
                </>
              )}
            </button>
          </div>

          {/* Optional Alt text input */}
          {onAltChange !== undefined && (
            <input
              type="text"
              value={altValue || ""}
              onChange={(e) => onAltChange(e.target.value)}
              placeholder="Image Alt text (SEO accessibility)..."
              className="h-[30px] rounded border border-[#e2e8f0] bg-white px-2.5 text-[10.5px] text-[#475569] placeholder-[#94a3b8] focus:border-[#0b2a6b] focus:outline-none"
            />
          )}

          {error && <span className="text-[10px] text-rose-600">{error}</span>}
        </div>
      </div>
    </div>
  );
}
