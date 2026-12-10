"use client";

import React, { useState, useEffect } from "react";
import { getBackendUrl } from "@/lib/api";

interface CandidateAvatarProps {
  src?: string;
  name: string;
  className?: string;
}

const BACKEND_URL = getBackendUrl();
const toFileUrl = (url?: string) =>
  !url
    ? ""
    : /^(https?:|data:|blob:)/i.test(url)
    ? url
    : `${BACKEND_URL}${url.startsWith("/") ? "" : "/"}${url}`;

export default function CandidateAvatar({ src, name, className = "w-6 h-6 text-[10px]" }: CandidateAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const finalSrc = toFileUrl(src);

  useEffect(() => {
    setImgError(false);
  }, [finalSrc]);

  const getInitials = (str: string) => {
    if (!str) return "C";
    const clean = str.trim();
    const parts = clean.split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return clean.slice(0, 2).toUpperCase();
  };

  const getColorClass = (str: string) => {
    const bgClasses = [
      "bg-teal-700 text-white",
      "bg-blue-700 text-white",
      "bg-indigo-700 text-white",
      "bg-emerald-700 text-white",
      "bg-amber-700 text-white",
      "bg-purple-700 text-white",
      "bg-[#0f766e] text-white",
    ];
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % bgClasses.length;
    return bgClasses[index];
  };

  if (finalSrc && !imgError) {
    return (
      <img
        src={finalSrc}
        alt={name}
        onError={() => setImgError(true)}
        className={`${className} rounded-full object-cover border border-slate-200 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${className} rounded-full ${getColorClass(
        name || "Candidate"
      )} flex items-center justify-center font-bold shrink-0 border border-slate-200 shadow-2xs select-none`}
    >
      {getInitials(name)}
    </div>
  );
}
