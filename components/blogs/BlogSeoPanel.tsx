"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, Code2, Globe2, ImageIcon, Loader2, Share2, AtSign, Upload, X } from "lucide-react";
import {
  OG_IMAGE_SIZE,
  SEO_LIMITS,
  blogUrl,
  buildDefaultBlogSchema,
  isAutoCroppedOgImage,
  schemaJsonError,
  SITE_URL,
  SITE_NAME,
} from "@/lib/blogSeo";
import { CharCount, FieldLabel, Hint, Toggle, blogInput, blogTextarea } from "./blogFormUi";

export interface BlogSeoState {
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  canonicalUrl: string;
  robotsIndex: boolean;
  robotsFollow: boolean;
  ogTitle: string;
  ogDescription: string;
  /** Custom share image; empty = the banner (or card) image is used. */
  ogImage: string;
  ogImageAlt: string;
  twitterCard: "summary_large_image" | "summary";
  twitterTitle: string;
  twitterDescription: string;
  /** Custom X image; empty = the share (OG) image is used. */
  twitterImage: string;
  twitterImageAlt: string;
  schemaMarkup: string;
}

export const EMPTY_SEO: BlogSeoState = {
  metaTitle: "",
  metaDescription: "",
  metaKeywords: "",
  canonicalUrl: "",
  robotsIndex: true,
  robotsFollow: true,
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  ogImageAlt: "",
  twitterCard: "summary_large_image",
  twitterTitle: "",
  twitterDescription: "",
  twitterImage: "",
  twitterImageAlt: "",
  schemaMarkup: "",
};

/** Natural size of an image URL (null while loading / unknown). */
export function useImageSize(url?: string | null) {
  const [size, setSize] = useState<{ url: string; width: number; height: number } | null>(null);
  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (!cancelled) setSize({ url, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.src = url;
    return () => {
      cancelled = true;
    };
  }, [url]);
  return url && size?.url === url ? { width: size.width, height: size.height } : null;
}

export interface BlogSeoContext {
  title: string;
  excerpt: string;
  slug: string;
  category: string;
  tags: string;
  coverImage: string | null;
  coverImageAlt: string;
  bannerImage: string | null;
  bannerImageAlt: string;
  publishedAt?: string;
  updatedAt?: string;
}

type Tab = "google" | "social" | "twitter" | "schema";

const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
  { key: "google", label: "Google / Search", icon: <Globe2 className="h-3.5 w-3.5" /> },
  { key: "social", label: "Facebook / WhatsApp (OG)", icon: <Share2 className="h-3.5 w-3.5" /> },
  { key: "twitter", label: "Twitter / X", icon: <AtSign className="h-3.5 w-3.5" /> },
  { key: "schema", label: "Schema (JSON-LD)", icon: <Code2 className="h-3.5 w-3.5" /> },
];

function SeoImagePicker({
  label,
  value,
  fallback,
  fallbackLabel,
  onChange,
  onUpload,
}: {
  label: string;
  value: string;
  fallback: string | null;
  fallbackLabel: string;
  onChange: (url: string) => void;
  onUpload: (file: File) => Promise<string | null>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const effective = value || fallback || "";
  const size = useImageSize(effective);
  const cropped = isAutoCroppedOgImage(effective);
  const tooSmall = size && (size.width < OG_IMAGE_SIZE.width || size.height < OG_IMAGE_SIZE.height);

  const pick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await onUpload(file);
      if (url) onChange(url);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="rounded-[7px] border border-[#e2e8f0] bg-[#f8fafc] p-2.5">
      <FieldLabel
        hint={
          <span className="rounded border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[8px] font-semibold text-emerald-700">
            Recommended {OG_IMAGE_SIZE.width}×{OG_IMAGE_SIZE.height} (1.91:1)
          </span>
        }
      >
        {label}
      </FieldLabel>
      <input type="file" ref={fileRef} accept="image/*" className="hidden" onChange={pick} />
      <div className="flex gap-2.5">
        <div className="relative h-[84px] w-[160px] shrink-0 overflow-hidden rounded-[5px] border border-[#d6dde2] bg-white">
          {effective ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={effective} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-[#9aa4b3]">
              <ImageIcon className="h-6 w-6" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="text-[9px] font-semibold text-[#49566e]">
            {value ? "Custom image" : fallback ? `Using ${fallbackLabel}` : "No image yet — upload one or add a banner / card image"}
          </p>
          {size && (
            <p className="text-[9px] font-semibold text-[#49566e]">
              Uploaded size: <span className="text-[#1d2b58]">{size.width}×{size.height}px</span>
              {cropped && (
                <>
                  {" "}
                  → shared as <span className="text-emerald-700">{OG_IMAGE_SIZE.width}×{OG_IMAGE_SIZE.height}px</span> (auto-cropped)
                </>
              )}
            </p>
          )}
          {tooSmall && (
            <p className="flex items-center gap-1 text-[9px] font-semibold text-amber-700">
              <AlertTriangle className="h-3 w-3" /> Smaller than {OG_IMAGE_SIZE.width}×{OG_IMAGE_SIZE.height} — may look blurry when shared.
            </p>
          )}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="inline-flex h-[26px] items-center gap-1 rounded-[5px] border border-[#cfe0d4] bg-white px-2 text-[9px] font-semibold text-[#14683d] hover:bg-emerald-50 disabled:opacity-60"
            >
              {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : <Upload className="h-3 w-3" />}
              {value ? "Change" : "Upload custom"}
            </button>
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex h-[26px] items-center gap-1 rounded-[5px] border border-rose-200 bg-rose-50 px-2 text-[9px] font-semibold text-rose-600 hover:bg-rose-100"
              >
                <X className="h-3 w-3" /> Use {fallbackLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Every SEO setting of a blog post on one panel: search (meta + canonical + robots),
 * Open Graph, Twitter / X and JSON-LD schema, each with a live preview.
 */
export default function BlogSeoPanel({
  seo,
  onChange,
  context,
  onUploadImage,
}: {
  seo: BlogSeoState;
  onChange: (patch: Partial<BlogSeoState>) => void;
  context: BlogSeoContext;
  onUploadImage: (file: File) => Promise<string | null>;
}) {
  const [tab, setTab] = useState<Tab>("google");

  // What the website will actually use when a field is left empty.
  const title = context.title.trim();
  const metaTitle = seo.metaTitle.trim() || title;
  const metaDescription = seo.metaDescription.trim() || context.excerpt.trim();
  const canonical = seo.canonicalUrl.trim() || blogUrl(context.slug);
  const ogTitle = seo.ogTitle.trim() || metaTitle;
  const ogDescription = seo.ogDescription.trim() || metaDescription;
  const ogImage = seo.ogImage || context.bannerImage || context.coverImage || "";
  const ogImageAlt = seo.ogImageAlt.trim() || context.bannerImageAlt.trim() || context.coverImageAlt.trim() || title;
  const twitterTitle = seo.twitterTitle.trim() || ogTitle;
  const twitterDescription = seo.twitterDescription.trim() || ogDescription;
  const twitterImage = seo.twitterImage || ogImage;
  const keywords = seo.metaKeywords.trim() || context.tags.trim();

  const defaultSchema = useMemo(
    () =>
      JSON.stringify(
        buildDefaultBlogSchema({
          title: title || "Post title",
          slug: context.slug,
          canonicalUrl: seo.canonicalUrl,
          description: metaDescription,
          image: ogImage || undefined,
          keywords,
          category: context.category,
          publishedAt: context.publishedAt,
          updatedAt: context.updatedAt,
        }),
        null,
        2
      ),
    [title, context.slug, seo.canonicalUrl, metaDescription, ogImage, keywords, context.category, context.publishedAt, context.updatedAt]
  );
  const schemaError = schemaJsonError(seo.schemaMarkup);
  // "Customize schema" opens an EMPTY box for the admin's own JSON-LD (nothing is pre-filled). While it stays empty
  // the website keeps using the auto schema; a post saved with its own schema opens in this mode.
  const [customizingSchema, setCustomizingSchema] = useState(false);
  const customSchemaMode = customizingSchema || Boolean(seo.schemaMarkup.trim());

  const checks = [
    { ok: Boolean(metaTitle) && metaTitle.length <= SEO_LIMITS.metaTitle, text: `Meta title up to ${SEO_LIMITS.metaTitle} characters` },
    { ok: metaDescription.length >= 70 && metaDescription.length <= SEO_LIMITS.metaDescription, text: `Meta description 70–${SEO_LIMITS.metaDescription} characters` },
    { ok: Boolean(keywords), text: "Keywords added" },
    { ok: Boolean(ogImage), text: "Share image set" },
    { ok: Boolean(ogImageAlt), text: "Share image alt text" },
    { ok: !schemaError, text: "Schema is valid" },
  ];
  const score = checks.filter((c) => c.ok).length;

  const domain = SITE_URL.replace(/^https:\/\//, "");

  return (
    <section className="rounded-[9px] border border-[#e7e9ec] bg-white shadow-[0_1px_3px_rgba(15,23,42,0.025)]">
      <div className="flex flex-wrap items-start justify-between gap-2 px-[16px] pt-[14px]">
        <div>
          <h2 className="text-[14px] font-semibold text-[#17234a]">SEO Settings (all in one place)</h2>
          <p className="mt-[3px] text-[9.5px] font-semibold text-[#6d7890]">
            Empty fields use the post title, excerpt and images automatically — fill only what you want to change.
          </p>
        </div>
        <span
          className={`rounded-full border px-2 py-0.5 text-[9px] font-bold ${
            score === checks.length ? "border-emerald-300 bg-emerald-50 text-emerald-700" : "border-amber-300 bg-amber-50 text-amber-700"
          }`}
        >
          SEO checks {score}/{checks.length}
        </span>
      </div>

      <div className="mx-[16px] mt-[8px] grid grid-cols-2 gap-x-3 gap-y-0.5 rounded-[6px] border border-[#eef1f4] bg-[#fbfcfd] px-2.5 py-1.5">
        {checks.map((c) => (
          <span key={c.text} className={`flex items-center gap-1 text-[8.8px] font-semibold ${c.ok ? "text-emerald-700" : "text-[#8a94a6]"}`}>
            {c.ok ? <CheckCircle2 className="h-3 w-3" /> : <span className="inline-block h-3 w-3 rounded-full border border-[#c5cdd8]" />}
            {c.text}
          </span>
        ))}
      </div>

      <div className="mt-[10px] flex gap-0.5 overflow-x-auto border-b border-[#e7eaee] px-[12px]">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`-mb-px flex h-[32px] shrink-0 items-center gap-1.5 border-b-2 px-2.5 text-[9.5px] font-semibold transition ${
              tab === t.key ? "border-[#075b33] text-[#075b33]" : "border-transparent text-[#6d7890] hover:text-[#24345e]"
            }`}
          >
            {t.icon}
            {t.label}
            {t.key === "schema" && schemaError && <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />}
          </button>
        ))}
      </div>

      <div className="space-y-[12px] px-[16px] py-[14px]">
        {tab === "google" && (
          <>
            <div className="rounded-[7px] border border-[#e4e8eb] bg-white px-[14px] py-[10px]">
              <p className="text-[8.5px] font-bold uppercase tracking-wider text-[#8a94a6]">Google preview</p>
              <p className="mt-1 truncate text-[9px] font-semibold text-[#35445f]">
                {domain} › blog › {context.slug || "your-post-url"}
              </p>
              <p className="mt-[2px] truncate text-[14px] font-semibold text-[#1a0dab]">{metaTitle ? `${metaTitle} | ${SITE_NAME}` : `Your post title | ${SITE_NAME}`}</p>
              <p className="mt-[3px] line-clamp-2 text-[9.5px] font-medium leading-[1.45] text-[#4d5156]">
                {metaDescription || "Add a meta description (or an excerpt) — this text shows under the title in Google."}
              </p>
            </div>

            <div>
              <FieldLabel hint={<CharCount value={seo.metaTitle} max={SEO_LIMITS.metaTitle} />}>Meta Title (title tag)</FieldLabel>
              <input
                value={seo.metaTitle}
                onChange={(e) => onChange({ metaTitle: e.target.value.slice(0, 200) })}
                placeholder={title || "Defaults to the post title"}
                className={blogInput}
              />
              <Hint>Shown as &ldquo;{metaTitle || "Title"} | {SITE_NAME}&rdquo;. Empty = post title.</Hint>
            </div>

            <div>
              <FieldLabel hint={<CharCount value={seo.metaDescription} max={SEO_LIMITS.metaDescription} />}>Meta Description</FieldLabel>
              <textarea
                value={seo.metaDescription}
                onChange={(e) => onChange({ metaDescription: e.target.value.replace(/[ \t]{2,}/g, " ").slice(0, 500) })}
                placeholder={context.excerpt ? context.excerpt.slice(0, 160) : "1–2 sentences that make people click"}
                rows={3}
                className={blogTextarea}
              />
              <Hint>Empty = the excerpt.</Hint>
            </div>

            <div>
              <FieldLabel>Focus Keywords (meta keywords)</FieldLabel>
              <input
                value={seo.metaKeywords}
                onChange={(e) => onChange({ metaKeywords: e.target.value })}
                placeholder={context.tags || "antim sanskar, cremation help, last rites delhi"}
                className={blogInput}
              />
              {keywords && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {keywords
                    .split(",")
                    .map((k) => k.trim())
                    .filter(Boolean)
                    .map((k) => (
                      <span key={k} className="rounded-full border border-[#dfe4e8] bg-[#f6f8fa] px-2 py-0.5 text-[8.5px] font-semibold text-[#35445f]">
                        {k}
                      </span>
                    ))}
                </div>
              )}
              <Hint>Separate with commas. Empty = the post tags.</Hint>
            </div>

            <div>
              <FieldLabel>Canonical URL</FieldLabel>
              <input value={seo.canonicalUrl} onChange={(e) => onChange({ canonicalUrl: e.target.value.trim() })} placeholder={blogUrl(context.slug)} className={blogInput} />
              <Hint>
                The main address of this post for Google. Empty = <span className="font-mono">{canonical}</span>. Change it only if the same article lives at another URL.
              </Hint>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="flex items-center justify-between gap-2 rounded-[6px] border border-[#e7eaee] px-2.5 py-2">
                <div>
                  <p className="text-[10px] font-semibold text-[#24345e]">Show in Google (index)</p>
                  <p className="text-[8.5px] font-semibold text-[#6d7890]">{seo.robotsIndex ? "index" : "noindex — hidden from search"}</p>
                </div>
                <Toggle checked={seo.robotsIndex} onChange={() => onChange({ robotsIndex: !seo.robotsIndex })} />
              </div>
              <div className="flex items-center justify-between gap-2 rounded-[6px] border border-[#e7eaee] px-2.5 py-2">
                <div>
                  <p className="text-[10px] font-semibold text-[#24345e]">Follow links</p>
                  <p className="text-[8.5px] font-semibold text-[#6d7890]">{seo.robotsFollow ? "follow" : "nofollow"}</p>
                </div>
                <Toggle checked={seo.robotsFollow} onChange={() => onChange({ robotsFollow: !seo.robotsFollow })} />
              </div>
            </div>
          </>
        )}

        {tab === "social" && (
          <>
            <div className="overflow-hidden rounded-[7px] border border-[#dadde1] bg-[#f2f3f5]">
              <p className="bg-white px-[12px] py-[5px] text-[8.5px] font-bold uppercase tracking-wider text-[#8a94a6]">Facebook / WhatsApp / LinkedIn preview</p>
              <div className="aspect-[1.91/1] w-full bg-[#e4e6eb]">
                {ogImage ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ogImage} alt="" className="h-full w-full object-cover" />
                ) : (
                  <div className="grid h-full place-items-center text-[9px] font-semibold text-[#8a94a6]">No share image</div>
                )}
              </div>
              <div className="px-[12px] py-[8px]">
                <p className="text-[8.5px] font-semibold uppercase text-[#606770]">{domain}</p>
                <p className="mt-0.5 line-clamp-2 text-[12px] font-bold leading-snug text-[#1d2129]">{ogTitle || "Post title"}</p>
                <p className="mt-0.5 line-clamp-1 text-[9.5px] font-medium text-[#606770]">{ogDescription || "Description"}</p>
              </div>
            </div>

            <SeoImagePicker
              label="og:image (Share Image)"
              value={seo.ogImage}
              fallback={context.bannerImage || context.coverImage}
              fallbackLabel={context.bannerImage ? "banner image" : "card image"}
              onChange={(url) => onChange({ ogImage: url })}
              onUpload={onUploadImage}
            />

            <div>
              <FieldLabel>og:image:alt (Share Image Alt Text)</FieldLabel>
              <input value={seo.ogImageAlt} onChange={(e) => onChange({ ogImageAlt: e.target.value.slice(0, 200) })} placeholder={ogImageAlt || "Describe the image"} className={blogInput} />
            </div>

            <div>
              <FieldLabel hint={<CharCount value={seo.ogTitle} max={SEO_LIMITS.ogTitle} />}>og:title</FieldLabel>
              <input value={seo.ogTitle} onChange={(e) => onChange({ ogTitle: e.target.value.slice(0, 200) })} placeholder={metaTitle || "Defaults to the meta title"} className={blogInput} />
            </div>

            <div>
              <FieldLabel hint={<CharCount value={seo.ogDescription} max={SEO_LIMITS.ogDescription} />}>og:description</FieldLabel>
              <textarea
                value={seo.ogDescription}
                onChange={(e) => onChange({ ogDescription: e.target.value.replace(/[ \t]{2,}/g, " ").slice(0, 500) })}
                placeholder={metaDescription || "Defaults to the meta description"}
                rows={2}
                className={blogTextarea}
              />
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-[6px] border border-[#eef1f4] bg-[#fbfcfd] px-2.5 py-2 text-[8.8px] font-semibold text-[#49566e]">
              <span>og:type: <b className="text-[#1d2b58]">article</b></span>
              <span>og:locale: <b className="text-[#1d2b58]">en_IN</b></span>
              <span className="truncate" title={canonical}>og:url: <b className="text-[#1d2b58]">canonical URL</b></span>
            </div>
          </>
        )}

        {tab === "twitter" && (
          <>
            <div className="overflow-hidden rounded-[12px] border border-[#cfd9de] bg-white">
              <p className="px-[12px] py-[5px] text-[8.5px] font-bold uppercase tracking-wider text-[#8a94a6]">Twitter / X preview</p>
              {seo.twitterCard === "summary_large_image" ? (
                <>
                  <div className="aspect-[2/1] w-full bg-[#e4e6eb]">
                    {twitterImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={twitterImage} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="px-[12px] py-[8px]">
                    <p className="text-[8.5px] font-semibold text-[#536471]">{domain}</p>
                    <p className="line-clamp-1 text-[11.5px] font-semibold text-[#0f1419]">{twitterTitle || "Post title"}</p>
                    <p className="line-clamp-1 text-[9.5px] text-[#536471]">{twitterDescription}</p>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2.5 px-[12px] pb-[10px]">
                  <div className="h-[64px] w-[64px] shrink-0 overflow-hidden rounded-[8px] bg-[#e4e6eb]">
                    {twitterImage && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={twitterImage} alt="" className="h-full w-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-[8.5px] font-semibold text-[#536471]">{domain}</p>
                    <p className="line-clamp-1 text-[11.5px] font-semibold text-[#0f1419]">{twitterTitle || "Post title"}</p>
                    <p className="line-clamp-2 text-[9.5px] text-[#536471]">{twitterDescription}</p>
                  </div>
                </div>
              )}
            </div>

            <div>
              <FieldLabel>twitter:card</FieldLabel>
              <select
                value={seo.twitterCard}
                onChange={(e) => onChange({ twitterCard: e.target.value as BlogSeoState["twitterCard"] })}
                className={blogInput}
              >
                <option value="summary_large_image">Large image (summary_large_image) — recommended</option>
                <option value="summary">Small square image (summary)</option>
              </select>
            </div>

            <div>
              <FieldLabel hint={<CharCount value={seo.twitterTitle} max={SEO_LIMITS.twitterTitle} />}>twitter:title</FieldLabel>
              <input value={seo.twitterTitle} onChange={(e) => onChange({ twitterTitle: e.target.value.slice(0, 200) })} placeholder={ogTitle || "Defaults to og:title"} className={blogInput} />
            </div>

            <div>
              <FieldLabel hint={<CharCount value={seo.twitterDescription} max={SEO_LIMITS.twitterDescription} />}>twitter:description</FieldLabel>
              <textarea
                value={seo.twitterDescription}
                onChange={(e) => onChange({ twitterDescription: e.target.value.replace(/[ \t]{2,}/g, " ").slice(0, 500) })}
                placeholder={ogDescription || "Defaults to og:description"}
                rows={2}
                className={blogTextarea}
              />
            </div>

            <SeoImagePicker
              label="twitter:image"
              value={seo.twitterImage}
              fallback={ogImage || null}
              fallbackLabel="share (OG) image"
              onChange={(url) => onChange({ twitterImage: url })}
              onUpload={onUploadImage}
            />

            <div>
              <FieldLabel>twitter:image:alt</FieldLabel>
              <input
                value={seo.twitterImageAlt}
                onChange={(e) => onChange({ twitterImageAlt: e.target.value.slice(0, 200) })}
                placeholder={ogImageAlt || "Defaults to the share image alt"}
                className={blogInput}
              />
            </div>
          </>
        )}

        {tab === "schema" && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-[#e2e8f0] bg-[#f8fafc] px-2.5 py-2">
              <p className="text-[9.5px] font-semibold text-[#49566e]">
                {seo.schemaMarkup.trim()
                  ? "Custom schema is used on the website."
                  : customSchemaMode
                    ? "Paste your own JSON-LD below. While the box is empty, the auto schema is used."
                    : "Auto BlogPosting schema is used (built from the fields above)."}
              </p>
              <div className="flex gap-1.5">
                {!customSchemaMode ? (
                  <button
                    type="button"
                    onClick={() => setCustomizingSchema(true)}
                    className="inline-flex h-[26px] items-center rounded-[5px] border border-[#cfe0d4] bg-white px-2 text-[9px] font-semibold text-[#14683d] hover:bg-emerald-50"
                  >
                    Customize schema
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setCustomizingSchema(false);
                      onChange({ schemaMarkup: "" });
                    }}
                    className="inline-flex h-[26px] items-center rounded-[5px] border border-rose-200 bg-rose-50 px-2 text-[9px] font-semibold text-rose-600 hover:bg-rose-100"
                  >
                    Use auto schema
                  </button>
                )}
              </div>
            </div>

            {customSchemaMode ? (
              <div>
                <FieldLabel>Custom Schema Markup (JSON-LD)</FieldLabel>
                <textarea
                  value={seo.schemaMarkup}
                  onChange={(e) => onChange({ schemaMarkup: e.target.value })}
                  rows={14}
                  spellCheck={false}
                  autoFocus
                  placeholder={'{\n  "@context": "https://schema.org",\n  "@type": "BlogPosting",\n  ...\n}'}
                  className={`${blogTextarea} font-mono text-[9.5px] ${schemaError ? "border-rose-400" : ""}`}
                />
                {!seo.schemaMarkup.trim() ? (
                  <p className="mt-1 text-[9px] font-semibold text-[#6d7890]">Empty — the auto schema is used until you paste your own.</p>
                ) : schemaError ? (
                  <p className="mt-1 text-[9px] font-semibold text-rose-600">Invalid JSON: {schemaError} — fix it before saving.</p>
                ) : (
                  <p className="mt-1 text-[9px] font-semibold text-emerald-700">Valid JSON.</p>
                )}
              </div>
            ) : (
              <pre className="max-h-[300px] overflow-auto rounded-[6px] border border-[#e7eaee] bg-[#0f172a] p-2.5 font-mono text-[9px] leading-[1.5] text-[#e2e8f0]">
                {defaultSchema}
              </pre>
            )}
          </>
        )}
      </div>
    </section>
  );
}
