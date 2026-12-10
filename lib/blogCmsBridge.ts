import { api } from "./api";
import { LIVE_SITE_URL } from "./cmsPages";
import type { CmsRecord } from "./cmsJson";
import type { SitePage } from "./sitePagesApi";
import type { BlogPost } from "./blogsApi";

/*
 * The website's own articles (/blog/<slug>, the ones on the Resources page) live in Pages & CMS → "Blog Detail",
 * as the list "articles". This file shows them in Blog & Insights next to the posts written there, and saves
 * their edits back to that same list, so what is edited here is what the website shows.
 *
 * An article's id in the admin is "cms:<slug>" (a post written in the admin has a database id).
 * The form edits the main body (intro + steps), images, title, category, card text and search title/description.
 * Everything else an article has (short answer, table, checklist, FAQs, services, related…) is kept exactly as it is
 * and is edited in Pages & CMS → Blog Detail.
 */

const PAGE = "blogDetail";
const SECTION = "articles";

export const CMS_ID_PREFIX = "cms:";
export const isCmsBlogId = (id?: string | null): boolean => !!id && id.startsWith(CMS_ID_PREFIX);
export const cmsBlogId = (slug: string) => `${CMS_ID_PREFIX}${slug}`;
export const cmsSlugFromId = (id: string) => id.slice(CMS_ID_PREFIX.length);

type Item = Record<string, string>;

/** Every field an article has, with the most characters the backend accepts (same as sitePages/definitions/blogDetail.ts) */
const FIELD_LIMITS = {
  slug: 100,
  category: 60,
  title: 150,
  subtitle: 300,
  author: 80,
  readTime: 40,
  image: 1000,
  imageAlt: 300,
  cardText: 200,
  cardImage: 1000,
  metaTitle: 80,
  metaDescription: 200,
  shortAnswer: 700,
  updated: 40,
  reviewedBy: 120,
  intro: 1200,
  steps: 12000,
  tableTitle: 100,
  table: 3000,
  checklistTitle: 100,
  checklist: 1200,
  note: 500,
  faqs: 6000,
  chatText: 160,
  services: 800,
  related: 600,
  status: 20,
  scheduledDate: 40,
} as const;
type Field = keyof typeof FIELD_LIMITS;
const FIELDS = Object.keys(FIELD_LIMITS) as Field[];

const FIELD_LABELS: Partial<Record<Field, string>> = {
  slug: "URL slug",
  category: "Category",
  title: "Title",
  cardText: "Excerpt",
  imageAlt: "Image alt text",
  metaTitle: "Meta title",
  metaDescription: "Meta description",
  intro: "The opening paragraph(s) of the content",
  steps: "The content (headings and text)",
};

const asStr = (v: unknown) => (typeof v === "string" ? v.trim() : "");

/** An item with exactly the fields the backend knows. Text longer than a field allows is cut (an untouched article must still save). */
function normalizeItem(raw: Record<string, unknown>): Item {
  const out = {} as Item;
  for (const field of FIELDS) out[field] = asStr(raw[field]).slice(0, FIELD_LIMITS[field]);
  return out;
}

/** Resolve relative website image paths (e.g. /images/blog/...) so they show in the admin */
export function resolveBlogImagePreview(src: string): string {
  const s = asStr(src);
  if (!s) return "";
  if (s.startsWith("/images/")) return `${LIVE_SITE_URL}${s}`;
  return s;
}

/** The website's own /images/... path back from its preview address; any other address (Cloudinary…) is kept */
function normalizeSavedImage(src: string): string {
  const s = asStr(src);
  return s.startsWith(`${LIVE_SITE_URL}/images/`) ? s.slice(LIVE_SITE_URL.length) : s;
}

// ─── Article text ⇄ the editor's HTML ────────────────────────────────────────
// An article's text fields are plain text: `intro` is one paragraph per line; `steps` are blocks separated by a blank
// line, the first line of a block is its heading and the lines after it its text, where "- " starts a bullet and
// "1. " a numbered step. The editor works in HTML, so the two are converted both ways without losing that structure.

const BULLET = /^[-•]\s+/;
const NUMBERED = /^\d+[.)]\s+/;

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** A block's lines as HTML: runs of "- " lines become a bullet list, runs of "1. " lines a numbered list, other lines paragraphs */
function linesToHtml(lines: string[]): string[] {
  const html: string[] = [];
  let i = 0;
  while (i < lines.length) {
    const kind = BULLET.test(lines[i]) ? "ul" : NUMBERED.test(lines[i]) ? "ol" : "p";
    if (kind === "p") {
      html.push(`<p>${escapeHtml(lines[i])}</p>`);
      i += 1;
      continue;
    }
    const marker = kind === "ul" ? BULLET : NUMBERED;
    // a numbered run that does not begin at 1 (a list continued under the next heading) keeps its first number
    const first = kind === "ol" ? parseInt(lines[i], 10) : 1;
    const rows: string[] = [];
    while (i < lines.length && marker.test(lines[i])) {
      rows.push(`<li>${escapeHtml(lines[i].replace(marker, ""))}</li>`);
      i += 1;
    }
    html.push(`<${kind}${first > 1 ? ` start="${first}"` : ""}>${rows.join("")}</${kind}>`);
  }
  return html;
}

const textLines = (value: string) => value.split("\n").map((l) => l.trim()).filter(Boolean);

/** An article's intro + steps as the editor's HTML */
export function articleToEditorHtml(item: Record<string, unknown>): string {
  const parts: string[] = [...linesToHtml(textLines(asStr(item.intro)))];
  for (const block of asStr(item.steps).split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean)) {
    const [heading, ...body] = textLines(block);
    if (!heading) continue;
    parts.push(`<h2>${escapeHtml(heading)}</h2>`, ...linesToHtml(body));
  }
  if (parts.length === 0) {
    const sub = asStr(item.subtitle) || asStr(item.cardText);
    if (sub) parts.push(`<p>${escapeHtml(sub)}</p>`);
  }
  return parts.join("\n");
}

/** The editor's HTML as an article's `intro` (what comes before the first heading) and `steps` (heading + text blocks) */
export function editorHtmlToIntroSteps(html: string): { intro: string; steps: string } {
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  const clean = (value: string | null) => (value ?? "").replace(/ /g, " ").replace(/\s+/g, " ").trim();

  const intro: string[] = [];
  const blocks: { heading: string; lines: string[] }[] = [];
  const push = (line: string) => {
    if (!line) return;
    (blocks.length ? blocks[blocks.length - 1].lines : intro).push(line);
  };

  const walk = (node: Element) => {
    for (const child of Array.from(node.children)) {
      const tag = child.tagName.toLowerCase();
      if (/^h[1-6]$/.test(tag)) {
        const heading = clean(child.textContent);
        if (heading) blocks.push({ heading, lines: [] });
      } else if (tag === "ul" || tag === "ol") {
        const start = parseInt(child.getAttribute("start") ?? "1", 10) || 1;
        Array.from(child.children).forEach((li, index) => {
          const line = clean(li.textContent);
          if (line) push(tag === "ul" ? `- ${line}` : `${start + index}. ${line}`);
        });
      } else if (tag === "p" || tag === "li" || tag === "pre") {
        // a <br> inside a paragraph is a new line of text
        const clone = child.cloneNode(true) as Element;
        clone.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
        for (const line of (clone.textContent ?? "").split("\n")) push(clean(line));
      } else if (child.children.length > 0) {
        walk(child);
      } else {
        push(clean(child.textContent));
      }
    }
  };
  walk(doc.body);

  return {
    intro: intro.join("\n"),
    steps: blocks.map((b) => [b.heading, ...b.lines].join("\n")).join("\n\n"),
  };
}

/** "6 min read", at about 200 words a minute */
function readTimeOf(text: string): string {
  const words = text.split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}

// ─── Reading ─────────────────────────────────────────────────────────────────

async function readArticles(): Promise<{ section: CmsRecord; items: Item[] }> {
  // fresh: the list is rewritten as a whole on every save, so it must never be a cached copy
  const page = await api.get<SitePage>(`/cms/pages/${PAGE}`, { forceFresh: true });
  const section = (page?.sections?.[SECTION] ?? {}) as CmsRecord;
  const items = Array.isArray(section.items) ? (section.items as Record<string, unknown>[]).map(normalizeItem) : [];
  return { section, items };
}

export async function listCmsBlogArticles(): Promise<Item[]> {
  return (await readArticles()).items;
}

export async function getCmsBlogArticle(slug: string): Promise<Item | null> {
  const key = slug.trim().toLowerCase();
  return (await listCmsBlogArticles()).find((it) => it.slug.toLowerCase() === key) ?? null;
}

/** "Nov 2026" (the article's "Last updated") as a date, for the list's order */
function updatedAsDate(updated: string): string {
  const date = new Date(`1 ${updated}`);
  return Number.isNaN(date.getTime()) ? "2026-01-01T00:00:00.000Z" : date.toISOString();
}

const isLive = (item: Item) => !item.status || item.status.toLowerCase() === "published";

/** A website article in the shape the Blog & Insights list and form use for posts */
export function cmsArticleToPost(item: Item): BlogPost {
  const date = updatedAsDate(item.updated);
  return {
    _id: cmsBlogId(item.slug),
    title: item.title,
    slug: item.slug,
    excerpt: item.cardText || item.subtitle,
    content: articleToEditorHtml(item),
    coverImage: resolveBlogImagePreview(item.cardImage || item.image),
    coverImageAlt: item.imageAlt,
    bannerImage: resolveBlogImagePreview(item.image || item.cardImage),
    bannerImageAlt: item.imageAlt,
    author: item.author,
    tags: [],
    category: item.category,
    views: 0,
    featured: false,
    isAwareness: false,
    isPublished: isLive(item),
    publishedAt: date,
    seo: { metaTitle: item.metaTitle, metaDescription: item.metaDescription },
    createdAt: date,
    updatedAt: date,
  };
}

// ─── Writing ─────────────────────────────────────────────────────────────────

async function writeArticles(items: Item[]): Promise<void> {
  await api.put<CmsRecord>(`/cms/pages/${PAGE}/sections/${SECTION}`, { items });
}

const sameSlug = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Refuses a value the backend would refuse, naming the field (the editor saw it, so it is not cut silently) */
function assertFits(field: Field, value: string) {
  if (value.length > FIELD_LIMITS[field]) {
    throw new Error(`${FIELD_LABELS[field] ?? field} is too long (${value.length} characters, at most ${FIELD_LIMITS[field]} allowed).`);
  }
}

/** The slugs an article lists under "Continue Reading", with one slug replaced / removed */
function reslugRelated(related: string, from: string, to: string | null): string {
  return related
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .flatMap((l) => (sameSlug(l, from) ? (to ? [to] : []) : [l]))
    .join("\n");
}

export async function saveCmsBlogArticle(editSlug: string, input: Partial<BlogPost>): Promise<BlogPost> {
  const { items } = await readArticles();
  const index = items.findIndex((it) => sameSlug(it.slug, editSlug));
  if (index < 0) throw new Error("This article is no longer on the website. Refresh the list.");
  const existing = items[index];
  const next: Item = { ...existing };

  const slug = asStr(input.slug) || existing.slug;
  if (items.some((it, i) => i !== index && sameSlug(it.slug, slug))) {
    throw new Error(`The URL /blog/${slug} is already used by another article. Please choose a different URL slug.`);
  }
  next.slug = slug;
  if (asStr(input.title)) next.title = asStr(input.title);
  if (asStr(input.category)) next.category = asStr(input.category);
  // the website's card text; the article's own subtitle is edited in Pages & CMS → Blog Detail
  if (asStr(input.excerpt)) next.cardText = asStr(input.excerpt);

  // an emptied image keeps the current one: the article's layout always needs its picture
  const card = normalizeSavedImage(input.coverImage ?? "");
  const hero = normalizeSavedImage(input.bannerImage ?? "");
  if (card) next.cardImage = card;
  if (hero) next.image = hero;
  if (asStr(input.bannerImageAlt) || asStr(input.coverImageAlt)) next.imageAlt = asStr(input.bannerImageAlt) || asStr(input.coverImageAlt);

  if (input.seo) {
    next.metaTitle = asStr(input.seo.metaTitle);
    next.metaDescription = asStr(input.seo.metaDescription);
  }

  // The body is only rewritten when it was edited: the editor's HTML is compared with what the saved text gives
  if (typeof input.content === "string" && input.content.trim()) {
    const before = editorHtmlToIntroSteps(articleToEditorHtml(existing));
    const after = editorHtmlToIntroSteps(input.content);
    // numbering alone is ignored: an editor that renumbers a continued list must not rewrite an article nobody edited
    const shape = (t: string) => t.replace(/^\d+\. /gm, "# ");
    if (shape(after.intro) !== shape(before.intro) || shape(after.steps) !== shape(before.steps)) {
      next.intro = after.intro;
      next.steps = after.steps;
      next.readTime = readTimeOf(`${after.intro}\n${after.steps}`);
    }
  }

  // Published / Draft; a scheduled article stays scheduled unless it is published now
  if (typeof input.isPublished === "boolean") {
    next.status = input.isPublished ? "published" : existing.status.toLowerCase() === "scheduled" ? "scheduled" : "draft";
  }

  if (!next.title) throw new Error("Title is required.");
  if (!next.slug) throw new Error("URL slug is required.");
  for (const field of FIELDS) {
    if (next[field] !== existing[field]) assertFits(field, next[field]);
  }
  if (FIELDS.some((field) => next[field] !== existing[field])) {
    next.updated = new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" });
  }

  const renamed = !sameSlug(existing.slug, next.slug);
  const nextItems = items.map((it, i) =>
    i === index ? next : renamed ? { ...it, related: reslugRelated(it.related, existing.slug, next.slug) } : it
  );
  await writeArticles(nextItems);
  return cmsArticleToPost(next);
}

/** Published / Draft from the list's toggle */
export async function setCmsBlogPublished(slug: string, published: boolean): Promise<void> {
  const { items } = await readArticles();
  const index = items.findIndex((it) => sameSlug(it.slug, slug));
  if (index < 0) throw new Error("This article is no longer on the website. Refresh the list.");
  const status = published ? "published" : items[index].status.toLowerCase() === "scheduled" ? "scheduled" : "draft";
  await writeArticles(items.map((it, i) => (i === index ? { ...it, status } : it)));
}

export async function deleteCmsBlogArticle(slug: string): Promise<void> {
  const { items } = await readArticles();
  if (!items.some((it) => sameSlug(it.slug, slug))) throw new Error("This article is no longer on the website. Refresh the list.");
  // no other article keeps a "Continue Reading" link to the deleted one
  await writeArticles(
    items.filter((it) => !sameSlug(it.slug, slug)).map((it) => ({ ...it, related: reslugRelated(it.related, slug, null) }))
  );
}
