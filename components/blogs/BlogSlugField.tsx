"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Check, Copy, ExternalLink, Link2, Loader2, RefreshCw, XCircle } from "lucide-react";
import { blogsApi } from "@/lib/blogsApi";
import { BLOG_BASE_URL, blogUrl, slugify, slugifyWhileTyping } from "@/lib/blogSeo";
import { FieldLabel, Hint } from "./blogFormUi";

export type SlugStatus = "idle" | "checking" | "available" | "taken" | "empty" | "error";

/**
 * The post's public URL: https://namogange.in/blog/<slug>. Editable, follows the title until
 * the admin types their own, and checks that no other post already uses it.
 */
export default function BlogSlugField({
  slug,
  onSlugChange,
  title,
  editId,
  originalSlug,
  isPublished,
  onStatusChange,
}: {
  slug: string;
  onSlugChange: (slug: string, manual: boolean) => void;
  title: string;
  editId: string | null;
  /** Slug saved in the database (edit mode) — changing it changes the live URL. */
  originalSlug: string;
  isPublished: boolean;
  /** Called when a server check finishes, with the slug it checked. */
  onStatusChange: (slug: string, status: SlugStatus, message?: string) => void;
}) {
  // Result of the last server check, tagged with the slug it was for.
  const [result, setResult] = useState<{ slug: string; status: SlugStatus; usedBy: string | null } | null>(null);
  const [copied, setCopied] = useState(false);
  // True while a Hindi keyboard (IME / transliteration) is still building a word: the text is kept exactly as typed
  // until the word is done, otherwise cleaning it on every key breaks the word and only English letters stay.
  const composing = useRef(false);
  const finalSlug = slugify(slug);
  const url = blogUrl(finalSlug);
  const unchanged = Boolean(editId && finalSlug === originalSlug);

  const status: SlugStatus = !finalSlug
    ? "empty"
    : unchanged
      ? "available"
      : result?.slug === finalSlug
        ? result.status
        : "checking";
  const usedBy = result?.slug === finalSlug ? result.usedBy : null;

  // Debounced check against the backend; the result (and the slug it belongs to) goes to the parent too.
  useEffect(() => {
    if (!finalSlug || unchanged) return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      let next: { slug: string; status: SlugStatus; usedBy: string | null };
      try {
        const res = await blogsApi.checkSlug(finalSlug, editId);
        next = { slug: finalSlug, status: res.available ? "available" : "taken", usedBy: res.available ? null : res.usedBy?.title ?? "another post" };
      } catch {
        // Backend not updated yet / offline: don't block saving, the server still rejects duplicates.
        next = { slug: finalSlug, status: "error", usedBy: null };
      }
      if (cancelled) return;
      setResult(next);
      onStatusChange(
        finalSlug,
        next.status,
        next.status === "taken" ? `The URL /blog/${finalSlug} is already used by "${next.usedBy}". Please choose a different URL slug.` : undefined
      );
    }, 450);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
    // onStatusChange is a setter from the parent; re-running on its identity is not wanted
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finalSlug, editId, unchanged]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const changingLiveUrl = Boolean(editId && isPublished && originalSlug && finalSlug && finalSlug !== originalSlug);

  return (
    <div>
      <FieldLabel required hint={<span className="text-[8.5px] font-semibold text-[#6d7890]">Post URL after publishing</span>}>
        URL Slug
      </FieldLabel>

      <div
        className={`flex h-[38px] w-full items-stretch overflow-hidden rounded-[6px] border bg-white transition focus-within:border-emerald-600 ${
          status === "taken" || status === "empty" ? "border-rose-400" : "border-[#dfe4e8]"
        }`}
      >
        <span className="flex shrink-0 items-center gap-1 border-r border-[#e7eaee] bg-[#f6f8fa] px-[10px] text-[10px] font-semibold text-[#5f6c82]">
          <Link2 className="h-[12px] w-[12px]" />
          {BLOG_BASE_URL.replace(/^https:\/\//, "")}
        </span>
        <input
          value={slug}
          onChange={(e) => onSlugChange(composing.current ? e.target.value : slugifyWhileTyping(e.target.value), true)}
          onCompositionStart={() => {
            composing.current = true;
          }}
          onCompositionEnd={(e) => {
            composing.current = false;
            onSlugChange(slugifyWhileTyping(e.currentTarget.value), true);
          }}
          onBlur={() => onSlugChange(finalSlug, true)}
          autoCapitalize="off"
          autoCorrect="off"
          placeholder="your-post-url"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent px-[10px] font-mono text-[10.5px] font-semibold text-[#1d2b58] outline-none placeholder:text-[#9aa4b3]"
        />
        <button
          type="button"
          onClick={() => onSlugChange(slugify(title), false)}
          disabled={!title.trim()}
          title="Make the URL from the post title"
          className="flex shrink-0 items-center gap-1 border-l border-[#e7eaee] bg-white px-[10px] text-[9.5px] font-semibold text-[#075b33] transition hover:bg-emerald-50 disabled:opacity-40"
        >
          <RefreshCw className="h-[11px] w-[11px]" />
          Auto
        </button>
      </div>

      <div className="mt-[6px] flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-[9.5px] font-semibold">
          {status === "checking" && (
            <span className="flex items-center gap-1 text-[#6d7890]">
              <Loader2 className="h-3 w-3 animate-spin" /> Checking…
            </span>
          )}
          {status === "available" && (
            <span className="flex items-center gap-1 text-emerald-700">
              <Check className="h-3 w-3" /> URL is available
            </span>
          )}
          {status === "taken" && (
            <span className="flex items-center gap-1 text-rose-600">
              <XCircle className="h-3 w-3" /> Already used by &ldquo;{usedBy}&rdquo; — choose another
            </span>
          )}
          {status === "empty" && (
            <span className="flex items-center gap-1 text-rose-600">
              <XCircle className="h-3 w-3" /> URL slug is required
            </span>
          )}
          {status === "error" && <span className="text-amber-600">Could not check right now — the server checks again on save.</span>}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="max-w-[340px] truncate font-mono text-[9.5px] font-semibold text-[#1d4ed8]" title={url}>
            {url}
          </span>
          <button
            type="button"
            onClick={copy}
            title="Copy URL"
            className="grid h-[22px] w-[22px] place-items-center rounded border border-[#dfe4e8] bg-white text-[#35445f] hover:bg-slate-50"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-600" /> : <Copy className="h-3 w-3" />}
          </button>
          {editId && isPublished && originalSlug && (
            <a
              href={blogUrl(originalSlug)}
              target="_blank"
              rel="noreferrer"
              title="Open the live post"
              className="grid h-[22px] w-[22px] place-items-center rounded border border-[#dfe4e8] bg-white text-[#35445f] hover:bg-slate-50"
            >
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>
      </div>

      {changingLiveUrl && (
        <p className="mt-[6px] flex items-start gap-1.5 rounded-[5px] border border-amber-200 bg-amber-50 px-2 py-1.5 text-[9.5px] font-semibold text-amber-800">
          <AlertTriangle className="mt-[1px] h-3 w-3 shrink-0" />
          This post is live. After saving, the old link /blog/{originalSlug} stops working and the post moves to /blog/{finalSlug}.
        </p>
      )}
      <Hint>Lowercase English or Hindi letters, numbers and hyphens. Leave it to follow the title, or type your own.</Hint>
    </div>
  );
}
