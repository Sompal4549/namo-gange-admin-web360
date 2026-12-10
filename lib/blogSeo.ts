/**
 * Blog SEO helpers for the admin blog form. URLs and the default schema mirror what the
 * Namo Gange Trust website builds for an admin post in namogange_frontend/app/blog/[slug]/page.tsx.
 */
import { LIVE_SITE_URL } from "./cmsPages";

export const SITE_URL = LIVE_SITE_URL;
export const SITE_NAME = "Namo Gange Trust";
export const BLOG_BASE_URL = `${SITE_URL}/blog/`;

/** Recommended social share image size (Facebook, WhatsApp, LinkedIn, X large card). */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 };

/** Soft limits shown as counters (Google truncates around these lengths). */
export const SEO_LIMITS = { metaTitle: 60, metaDescription: 160, ogTitle: 95, ogDescription: 200, twitterTitle: 70, twitterDescription: 200 };

/** Final form of a slug: lowercase English/Hindi letters, digits and single hyphens. Same rule as the backend. */
export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\u0900-\u0963\u0966-\u097f]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Slug while typing: same as slugify, but a hyphen at the end is allowed so the next word can follow. */
export function slugifyWhileTyping(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u0963\u0966-\u097f]+/g, "-")
    .replace(/^-+/g, "");
}

export function blogUrl(slug: string): string {
  return `${BLOG_BASE_URL}${slugify(slug) || "your-post-url"}`;
}

/** Cloudinary images are cropped to 1200×630 by the website for social sharing. */
export function isAutoCroppedOgImage(url?: string | null): boolean {
  return Boolean(url && url.includes("res.cloudinary.com") && url.includes("/image/upload/"));
}

export interface BlogSchemaInput {
  title: string;
  slug: string;
  canonicalUrl?: string;
  description: string;
  image?: string;
  keywords?: string;
  category?: string;
  author?: string;
  publishedAt?: string;
  updatedAt?: string;
}

/** The BlogPosting JSON-LD the website generates when no custom schema is saved. */
export function buildDefaultBlogSchema(input: BlogSchemaInput): Record<string, unknown> {
  const url = input.canonicalUrl?.trim() || blogUrl(input.slug);
  const now = new Date().toISOString();
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    inLanguage: "en-IN",
    headline: input.title,
    description: input.description,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    image: input.image ? [input.image] : undefined,
    datePublished: input.publishedAt || now,
    dateModified: input.updatedAt || now,
    author: [{ "@type": "Person", name: input.author || SITE_NAME, url: `${SITE_URL}/about-us` }],
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/icon.png`,
      },
    },
    articleSection: input.category || SITE_NAME,
    keywords: input.keywords || undefined,
  };
}

/** null = valid (or empty) JSON, otherwise the parse error to show. */
export function schemaJsonError(value: string): string | null {
  if (!value.trim()) return null;
  try {
    const parsed = JSON.parse(value);
    if (!parsed || typeof parsed !== "object") return "Schema must be a JSON object, e.g. { \"@context\": ... }";
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : "Invalid JSON";
  }
}
