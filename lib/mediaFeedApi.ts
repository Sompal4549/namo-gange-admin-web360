import { api } from "./api";

// Admin → Media Feed: the social posts, videos and news reports the website's "Social Media & Reels" page shows
// (backend namogange_backend: modules/mediaFeed, /admin/media-feed/admin). Only what an admin approves goes live.

export type MediaStatus = "published" | "review" | "hidden";
export type MediaKind = "social" | "news";
export type MediaFormat = "short" | "video" | "post" | "thread" | "article";
export type MediaTab = "" | "short" | "youtube" | "x" | "linkedin" | "community" | "official";

/** Where an item shows on the website's Media pages ("" = worked out by itself from the platform and outlet) */
export type MediaSection = "social" | "tv" | "digital" | "newspaper" | "business" | "radio" | "podcast";
export type MediaPlatform = "youtube" | "instagram" | "facebook" | "x" | "linkedin" | "reddit" | "podcast" | "news" | "web";

/** Likes, comments, shares / reposts and views, as the admin wrote them (a snapshot) */
export interface MediaStats {
  likes?: number;
  comments?: number;
  shares?: number;
  views?: number;
}

/** What an admin writes when adding an item by hand: each field filled in wins over what is read from the link */
/** A card filled from a link (and pasted text) by the server and AI: nothing is saved until the admin adds it */
export interface MediaDraft {
  url: string;
  kind: MediaKind;
  platform: MediaPlatform;
  format: MediaFormat;
  title: string;
  summary: string;
  sourceName: string;
  author: string;
  language: string;
  publishedAt?: string;
  image?: string;
  imageAlt: string;
  durationSec?: number;
  namesUs: boolean;
  section: MediaSection;
  official: boolean;
  madeFrom: string[];
  note: string;
}

export interface MediaManualInput {
  /** empty: something with no link (a newspaper cutting): then the uploaded picture and a title are needed */
  url: string;
  kind?: MediaKind;
  title?: string;
  summary?: string;
  sourceName?: string;
  author?: string;
  platform?: MediaPlatform;
  format?: MediaFormat;
  language?: string;
  image?: string;
  imageAlt?: string;
  publishedAt?: string;
  stats?: MediaStats;
  status?: "published" | "review";
  /** add it even though the server said it looks like an item already in the feed */
  allowDuplicate?: boolean;
  section?: MediaSection | "";
  /** an uploaded recording or video that plays on the website */
  mediaUrl?: string;
  mediaType?: MediaFileType;
  durationSec?: number;
  /** "Save copies" while adding: true = made now (even while waiting for review), false = not now; left out = once live */
  copies?: { archive?: boolean; own?: boolean };
}

/** An uploaded recording (radio, podcast) or video (a TV clip) */
export type MediaFileType = "audio" | "video";

/** A photo to use as a thumbnail (Edit → Our photos): from Admin → Gallery or our own approved items (Pexels only with a key) */
export interface PictureIdea {
  id: string;
  thumb: string;
  large: string;
  alt: string;
  credit: string;
  pageUrl: string;
  source: "ours" | "pexels";
}

export type MediaCopyPart = "reader" | "text" | "html" | "screenshot" | "pdf";

export interface MediaOwnCopy {
  savedAt: string;
  sourceUrl: string;
  title?: string;
  byline?: string;
  publishedAt?: string;
  siteName?: string;
  words: number;
  images: number;
  files: Partial<Record<MediaCopyPart, { contentType: string; bytes: number }>>;
  /** what could not be saved, in words */
  missing: string[];
}

/** What website visitors did with an item: "Read / Watch" opens, our ❤ likes, shares (WhatsApp / copy / share sheet) */
export interface MediaEngagementTotals {
  clicks: number;
  likes: number;
  shares: number;
  shareVia: Record<string, number>;
  lastDay?: string;
}

export interface MediaEngagementReport {
  days: number;
  totals: { clicks: number; likes: number; shares: number };
  allTime: { clicks: number; likes: number; shares: number };
  perDay: { day: string; clicks: number; likes: number; shares: number }[];
  items: {
    id: string;
    title: string;
    sourceName?: string;
    platform?: MediaPlatform;
    status: string;
    url?: string;
    total: MediaEngagementTotals;
    recent: { clicks: number; likes: number; shares: number };
  }[];
}

/** The item this one repeats (the same story twice): sent by the list */
export interface MediaDuplicateOf {
  ofId: string;
  ofTitle: string;
  ofStatus: MediaStatus;
  reason: "link" | "video" | "title";
}

export interface MediaPost {
  /** set when this item looks like a second copy of another item (same link, video or title) */
  duplicateOf?: MediaDuplicateOf;
  /** website visitors' opens, likes and shares (the list sends it) */
  engagement?: MediaEngagementTotals;
  _id: string;
  kind: MediaKind;
  platform: MediaPlatform;
  format: MediaFormat;
  key: string;
  url: string;
  videoId?: string;
  title: string;
  rawTitle?: string;
  summary?: string;
  sourceName?: string;
  sourceUrl?: string;
  subtitle?: string;
  author?: string;
  stats?: MediaStats;
  language?: string;
  durationSec?: number;
  mediaUrl?: string;
  mediaType?: MediaFileType;
  image?: string;
  imageAlt?: string;
  publishedAt: string;
  official: boolean;
  tab?: MediaTab;
  tabs: string[];
  /** the admin's choice ("" = worked out by itself) */
  section?: MediaSection | "";
  /** what it would be worked out as, and the section it shows in now */
  autoSection: MediaSection;
  shownIn: MediaSection;
  /** shown in /media's Featured Coverage */
  featured?: boolean;
  status: MediaStatus;
  reason?: string;
  origin: "auto" | "manual";
  foundBy?: string;
  brandMatches: string[];
  aiVerdict?: { relevant: boolean; tone: "positive" | "neutral" | "negative"; note?: string; at: string };
  pinned: boolean;
  /** position in its website section (1 = first) */
  rank?: number;
  /** its place in /media → Featured Coverage (1 = the big card) */
  featuredRank?: number;
  archiveUrl?: string;
  archivedAt?: string;
  archiveError?: string;
  linkStatus?: "ok" | "gone" | "unknown";
  linkCheckedAt?: string;
  linkGoneAt?: string;
  linkKept?: boolean;
  /** OUR copy of the page (besides the archive's), seen in the admin only */
  ownCopy?: MediaOwnCopy;
  /** earlier copies, newest first (the last 5) */
  previousCopies?: MediaOwnCopy[];
  copyTriedAt?: string;
  copyError?: string;
  edited: string[];
  decidedBy?: string;
  decidedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MediaCounts {
  published: number;
  review: number;
  hidden: number;
  social: number;
  news: number;
  total: number;
  /** "section:tv" …, "origin:manual" / "origin:auto": within the status tab on screen; inView: all of them */
  [section: `section:${string}`]: number;
  [origin: `origin:${string}`]: number;
  inView: number;
  /** items that look like a second copy of another (hidden ones not counted) */
  duplicates?: number;
  /** items (not hidden) with no picture of their own */
  noPicture?: number;
}

export interface MediaList {
  items: MediaPost[];
  total: number;
  page: number;
  limit: number;
  counts: MediaCounts;
}

export interface MediaChannel {
  name: string;
  channelId: string;
  official: boolean;
  onlyBrandMentions: boolean;
  enabled: boolean;
}

export interface MediaSourceRun {
  key: string;
  ok: boolean;
  found: number;
  added: number;
  error?: string;
  skipped?: string;
}

export interface MediaSyncRun {
  startedAt: string;
  finishedAt?: string;
  trigger: "schedule" | "admin" | "startup";
  ok: boolean;
  added: number;
  updated: number;
  published: number;
  review: number;
  sources: MediaSourceRun[];
  links?: { checked: number; gone: number; movedToReview: number; archived: number; copied?: number };
  error?: string;
}

export type MediaSources = {
  youtubeChannels: boolean;
  youtubeSearch: boolean;
  googleNews: boolean;
  bingNews: boolean;
  instagram: boolean;
  facebook: boolean;
  reddit: boolean;
  podcasts?: boolean;
  rss?: boolean;
};

export interface MediaSettings {
  enabled: boolean;
  intervalHours: number;
  brandTerms: string[];
  /** the sister brand's names: an item naming only them is skipped, one naming both of us is a collab */
  otherBrandTerms?: string[];
  searchQueries: string[];
  blockedTerms: string[];
  blockedSources: string[];
  youtubeChannels: MediaChannel[];
  sources: MediaSources;
  instagramUserId?: string;
  facebookPageId?: string;
  /** RSS / Atom links (Google Alerts, a paper's section, a podcast's feed) */
  rssFeeds?: string[];
  /** outlet names that put items in TV & Video, Business Media and Newspapers */
  tvOutlets?: string[];
  businessOutlets?: string[];
  newspaperOutlets?: string[];
  autoPublishOfficial: boolean;
  autoPublishMentions: boolean;
  maxAgeDays: number;
  ai: {
    enabled: boolean;
    instructions: string;
    version: number;
    history: { instructions: string; version: number; savedAt: string; savedBy?: string }[];
    lessons: { title: string; sourceName?: string; decision: "show" | "hide"; at: string }[];
  };
  lastRun?: MediaSyncRun;
  runs: MediaSyncRun[];
  running: boolean;
  updatedBy?: string;
  updatedAt?: string;
  defaults: { aiInstructions: string; tvOutlets: string[]; businessOutlets: string[]; newspaperOutlets: string[] };
  keys: { youtubeApi: boolean; meta: boolean; reddit: boolean; openai: boolean; pexels?: boolean };
}

/** Settings › Check connections: what the server's keys open (never the keys) */
export interface MediaConnections {
  meta: { ok: boolean; page?: { id: string; name: string }; instagram?: { id: string; username?: string }; message: string };
  reddit: { ok: boolean; message: string };
}

export type MediaPostUpdate = Partial<Pick<MediaPost, "url" | "status" | "pinned" | "rank" | "featured" | "section" | "kind" | "format" | "tab" | "title" | "summary" | "sourceName" | "subtitle" | "language" | "image" | "imageAlt" | "publishedAt" | "platform" | "author" | "stats" | "mediaUrl" | "mediaType" | "durationSec">>;

const qs = (params: Record<string, string | number | undefined>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") s.set(k, String(v));
  return s.toString();
};

export const mediaFeedApi = {
  list: (params: { status?: MediaStatus | ""; kind?: MediaKind | ""; section?: MediaSection | ""; origin?: "" | "manual" | "auto"; search?: string; duplicates?: boolean; noPicture?: boolean; page?: number; limit?: number }) =>
    api.get<MediaList>(`/admin/media-feed/admin/posts?${qs({ ...params, duplicates: params.duplicates ? "1" : undefined, noPicture: params.noPicture ? "1" : undefined })}`, { forceFresh: true }),
  /** "Fix missing pictures": a few items per call; call again while `more` */
  fixPictures: (skip: string[] = []) =>
    api.post<{ total: number; broken: number; fixed: number; noSource: { id: string; title: string }[]; more: boolean }>("/admin/media-feed/admin/fix-pictures", { skip }, { timeoutMs: 120_000 }),
  /** "Not a duplicate": the two items are different stories (never shown as duplicates again) */
  notDuplicate: (id: string, of: string) => api.post<{ id: string; otherId: string }>(`/admin/media-feed/admin/posts/${id}/not-duplicate`, { of }),
  add: (url: string, kind?: MediaKind, allowDuplicate?: boolean) =>
    api.post<MediaPost>("/admin/media-feed/admin/posts", { url, ...(kind ? { kind } : {}), ...(allowDuplicate ? { allowDuplicate } : {}) }, { timeoutMs: 60_000 }),
  draft: (url: string, text?: string) => api.post<MediaDraft>("/admin/media-feed/admin/draft", { url, text: text || undefined }, { timeoutMs: 90_000 }),
  addManual: (input: MediaManualInput) => api.post<MediaPost>("/admin/media-feed/admin/posts", input, { timeoutMs: 60_000 }),
  /** the item's copy on the Internet Archive (can take up to 2 minutes) */
  archive: (id: string) => api.post<MediaPost>(`/admin/media-feed/admin/posts/${id}/archive`, {}, { timeoutMs: 150_000 }),
  /** OUR copy of the page: text, pictures, the page, a screenshot and a PDF (a browser opens it: up to 3 minutes) */
  copy: (id: string) => api.post<MediaPost>(`/admin/media-feed/admin/posts/${id}/copy`, {}, { timeoutMs: 200_000 }),
  /** a 30-minute link to one file of our copy (which: 0 = the current copy, 1… = earlier ones) */
  copyLink: (id: string, part: MediaCopyPart, which = 0) =>
    api.get<{ url: string }>(`/admin/media-feed/admin/posts/${id}/copy/${part}/link?which=${which}`),
  /** is the original page still there? */
  checkLink: (id: string) =>
    api.post<{ state: "ok" | "gone" | "unknown"; gone: boolean; movedToReview: boolean; post?: MediaPost }>(`/admin/media-feed/admin/posts/${id}/check-link`, {}, { timeoutMs: 60_000 }),
  /** a section's live items in the order the website shows them (position 1, 2, 3…) */
  order: (section: MediaSection | "featured", ids: string[]) => api.put<{ section: MediaSection | "featured"; positioned: number; changed: number }>("/admin/media-feed/admin/order", { section, ids }),
  update: (id: string, body: MediaPostUpdate) => api.patch<MediaPost>(`/admin/media-feed/admin/posts/${id}`, body, { timeoutMs: 30_000 }),
  remove: (id: string) => api.delete<{ deleted: boolean; hidden?: boolean }>(`/admin/media-feed/admin/posts/${id}`),
  settings: () => api.get<MediaSettings>("/admin/media-feed/admin/settings", { forceFresh: true }),
  saveSettings: (body: Partial<Omit<MediaSettings, "ai">> & { ai?: { enabled?: boolean; instructions?: string } }) =>
    api.put<MediaSettings>("/admin/media-feed/admin/settings", body),
  clearLessons: () => api.delete<MediaSettings>("/admin/media-feed/admin/settings/lessons"),
  sync: () => api.post<{ started: boolean; running: boolean }>("/admin/media-feed/admin/sync"),
  pictureIdeas: (q: string, page = 1) =>
    api.get<{ photos: PictureIdea[]; more: boolean; pexels: boolean; message?: string }>(`/admin/media-feed/admin/pexels?${qs({ q, page })}`, { forceFresh: true, timeoutMs: 30_000 }),
  connections: () => api.get<MediaConnections>("/admin/media-feed/admin/connections", { forceFresh: true, timeoutMs: 45_000 }),
  engagement: (days = 30) => api.get<MediaEngagementReport>(`/admin/media-feed/admin/engagement?${qs({ days })}`, { forceFresh: true }),
};
