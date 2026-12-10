"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Archive,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronsUp,
  Copy,
  Bot,
  CheckCircle2,
  EyeOff,
  ExternalLink,
  History,
  Info,
  ImagePlus,
  Image as ImageIcon,
  Heart,
  MessageCircle,
  Repeat2,
  Eye,
  Play,
  Link2,
  Loader2,
  Newspaper,
  Pencil,
  FileText,
  FileDown,
  Camera,
  HardDrive,
  Pin,
  PinOff,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Settings,
  Trash2,
  Sparkles,
  Star,
  X,
  Video,
} from "lucide-react";
import { ApiRequestError } from "@/lib/api";
import { uploadApi } from "@/lib/uploadApi";
import { PUBLIC_SITE_URL } from "@/lib/cmsPages";
import {
  mediaFeedApi,
  type MediaChannel,
  type MediaConnections,
  type MediaCounts,
  type MediaDraft,
  type MediaFileType,
  type MediaKind,
  type MediaManualInput,
  type MediaPlatform,
  type MediaPost,
  type MediaEngagementReport,
  type MediaCopyPart,
  type MediaOwnCopy,
  type MediaPostUpdate,
  type MediaSection,
  type MediaSettings,
  type MediaSources,
  type MediaStatus,
  type PictureIdea,
  type MediaSyncRun,
} from "@/lib/mediaFeedApi";
import { shrinkImage } from "@/lib/imageShrink";
import { getMaxImageUploadKB } from "@/lib/uploadLimit";

/*
 * Admin › Media Feed: the coverage the website's Media pages show: /media's sections (Featured, TV & Video, Digital
 * News, Newspapers, Business Media, Radio, Podcasts, Social Media & Reels) and their View All pages. Each item's
 * section is worked out from its platform and outlet (Settings › Where items show) unless an admin picks one.
 * The server finds them by itself every few hours (our YouTube channels, YouTube search, Google News, Bing News, and
 * Instagram / Facebook / Reddit when their keys are set; podcasts; RSS feeds such as Google Alerts). X posts and anything
 * else are added by link, with AI filling the card if wanted ("Add with full details"). Nothing goes live on its own: each new item waits in
 * "Waiting for review" until an admin approves it. Show / hide decisions teach the AI check (Settings › AI check).
 * The page's words (headings, buttons, tabs): Pages & CMS › Social Media & Reels.
 */

const FONT = { fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif' };
const PAGE_URL = `${PUBLIC_SITE_URL}/media/social-media-reels`;
const PAGE_SIZE = 30;

/**
 * Instagram / Facebook / YouTube "Embed" code pasted in a link box: just the post's own link from it, without the
 * tracking part (?utm_source…). Anything else is left as typed.
 */
function linkFromPaste(raw: string): string {
  if (!/<(blockquote|iframe)\b/i.test(raw)) return raw;
  const unescape = (v: string) => v.replace(/&amp;/g, "&");
  try {
    const ig = raw.match(/data-instgrm-permalink="([^"]+)"/i)?.[1] ?? raw.match(/href="(https:\/\/www\.instagram\.com\/[^"]+)"/i)?.[1];
    if (ig) {
      const u = new URL(unescape(ig));
      return u.origin + u.pathname;
    }
    const src = raw.match(/<iframe[^>]*\ssrc="([^"]+)"/i)?.[1];
    if (src) {
      const u = new URL(unescape(src), "https://www.facebook.com");
      return u.searchParams.get("href") || u.origin + u.pathname;
    }
  } catch {
    // not a link inside: left as pasted, and the box says what is wrong
  }
  return raw;
}

const BTN = "inline-flex h-[34px] cursor-pointer items-center gap-1.5 rounded-[8px] px-3 text-[12.5px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
const BTN_PRIMARY = `${BTN} bg-[#075b33] text-white hover:bg-[#064a2a]`;
const BTN_OUTLINE = `${BTN} border border-[#cfd6e2] bg-white text-[#111] hover:border-[#075b33] hover:text-[#075b33]`;
const BTN_DANGER = `${BTN} border border-[#f2c9c9] bg-white text-[#b42318] hover:bg-[#fff5f5]`;
const INPUT = "h-[36px] w-full rounded-[8px] border border-[#cfd6e2] bg-white px-3 text-[13px] text-[#111] outline-none focus:border-[#075b33]";
const LABEL = "mb-1 block text-[11.5px] font-semibold text-[#111]";
const CARD = "rounded-[12px] border border-[#e3e7ee] bg-white";

type View = "items" | "engagement" | "preview" | "settings" | "runs";
type Notice = { type: "success" | "error"; text: string };

const STATUS_TABS: { id: MediaStatus | ""; label: string; count: (c: MediaCounts) => number }[] = [
  { id: "review", label: "Waiting for review", count: (c) => c.review },
  { id: "published", label: "Live on website", count: (c) => c.published },
  { id: "hidden", label: "Hidden", count: (c) => c.hidden },
  { id: "", label: "All", count: (c) => c.total },
];

const SOURCE_LABELS: Record<keyof MediaSources, { label: string; hint: string; key?: keyof MediaSettings["keys"] }> = {
  youtubeChannels: { label: "Our YouTube channels", hint: "New videos of the channels listed below (no key needed)" },
  youtubeSearch: { label: "YouTube search", hint: "Others' videos that name us (no key needed; YOUTUBE_API_KEY makes it steadier)" },
  googleNews: { label: "Google News", hint: "News reports in English and Hindi (no key needed)" },
  bingNews: { label: "Bing News", hint: "News reports with pictures (no key needed)" },
  instagram: { label: "Instagram", hint: "Every post and reel of our own account: META_ACCESS_TOKEN + account id", key: "meta" },
  facebook: { label: "Facebook", hint: "Every post of our own page: META_ACCESS_TOKEN + page id", key: "meta" },
  reddit: { label: "Reddit", hint: "Community posts that name us: REDDIT_CLIENT_ID + REDDIT_CLIENT_SECRET", key: "reddit" },
  podcasts: { label: "Podcasts", hint: "Podcast episodes that name us, from Apple Podcasts (lists most Spotify / YouTube podcasts too; no key needed)" },
  rss: { label: "RSS feeds", hint: "Every link in “RSS feeds” below: Google Alerts, a newspaper's section, a podcast's own feed (no key needed)" },
};

const errorText = (err: unknown, fallback: string) => (err instanceof ApiRequestError || (err instanceof Error && err.message) ? (err as Error).message : fallback);
const lines = (text: string) => text.split("\n").map((s) => s.trim()).filter(Boolean);

const dateTime = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" });
};
const dateOnly = (iso?: string) => {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const PLATFORM_NAMES: Record<MediaPlatform, string> = {
  youtube: "YouTube", instagram: "Instagram", facebook: "Facebook", x: "X", linkedin: "LinkedIn", reddit: "Reddit",
  podcast: "Podcast", news: "News", web: "Website reel",
};

/** The website's Media page sections (and the page each one's View All opens) */
const SECTION_NAMES: Record<MediaSection, string> = {
  social: "Social Media & Reels",
  tv: "TV & Video",
  digital: "Digital News",
  newspaper: "Newspapers",
  business: "Business Media",
  radio: "Radio",
  podcast: "Podcasts",
};
const SECTION_KEYS = Object.keys(SECTION_NAMES) as MediaSection[];
const SECTION_PAGES: Record<MediaSection, { label: string; path: string }> = {
  social: { label: "/media → Social Media & Reels and its View All page", path: "/media/social-media-reels" },
  tv: { label: "/media → TV & Video and /media/tv-video", path: "/media/tv-video" },
  digital: { label: "/media → Digital News and /online-news", path: "/online-news" },
  newspaper: { label: "/media → Newspapers and /namo-gange-in-the-newspapers", path: "/namo-gange-in-the-newspapers" },
  business: { label: "/media → Business Media and /business-media", path: "/business-media" },
  radio: { label: "/media → Radio and /media/podcast", path: "/media#radio-coverage" },
  podcast: { label: "/media → Podcasts and /media/podcast", path: "/media/podcast" },
};
type Origin = "" | "manual" | "auto";

const UPLOAD_FOLDER = "namo-gange/media-feed";

/** "1.2K", "4,786" → short counts as the website shows them */
const fmtCount = (n?: number) => (typeof n !== "number" ? "" : n >= 1e6 ? `${(n / 1e6).toFixed(1).replace(/\.0$/, "")}M` : n >= 1e4 ? `${Math.round(n / 1e3)}K` : n.toLocaleString("en-IN"));

function StatsLine({ post }: { post: Pick<MediaPost, "stats"> }) {
  const s = post.stats;
  if (!s) return null;
  const parts: [ReactNode, number | undefined, string][] = [
    [<Heart key="l" className="size-3" />, s.likes, "likes"],
    [<MessageCircle key="c" className="size-3" />, s.comments, "comments"],
    [<Repeat2 key="s" className="size-3" />, s.shares, "shares"],
    [<Eye key="v" className="size-3" />, s.views, "views"],
  ];
  const shown = parts.filter(([, n]) => typeof n === "number");
  if (!shown.length) return null;
  return (
    <span className="inline-flex flex-wrap items-center gap-2.5 text-[11px] text-[#333]">
      {shown.map(([icon, n, label]) => (
        <span key={label} className="inline-flex items-center gap-1" title={label}>
          {icon} {fmtCount(n)}
        </span>
      ))}
    </span>
  );
}

function platformLabel(p: MediaPost) {
  if (p.kind === "news") return p.sourceName || "News";
  const name = PLATFORM_NAMES[p.platform] ?? p.platform;
  return p.format === "short" ? `${name} Short` : name;
}

/* ───────────────────────── page ───────────────────────── */

export default function MediaFeedPage() {
  const router = useRouter();
  const [view, setView] = useState<View>("items");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [settings, setSettings] = useState<MediaSettings | null>(null);

  useEffect(() => {
    mediaFeedApi
      .settings()
      .then(setSettings)
      .catch((err) => setNotice({ type: "error", text: errorText(err, "Could not load the Media Feed settings.") }));
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = window.setTimeout(() => setNotice(null), 5000);
    return () => window.clearTimeout(t);
  }, [notice]);

  // while a sync runs, follow it; reload the list when it ends
  const [listVersion, setListVersion] = useState(0);
  const running = settings?.running ?? false;
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(async () => {
      try {
        const next = await mediaFeedApi.settings();
        setSettings(next);
        if (!next.running) {
          setListVersion((v) => v + 1);
          const run = next.lastRun;
          setNotice(
            run?.ok === false
              ? { type: "error", text: `Sync ended with a problem: ${run.error ?? "see Sync history"}` }
              : { type: "success", text: `Sync finished: ${run?.added ?? 0} new item(s) waiting for review.` },
          );
        }
      } catch {
        /* keep polling */
      }
    }, 5000);
    return () => window.clearInterval(t);
  }, [running]);

  // pictures that no longer open (e.g. deleted from Cloudinary): taken again from where each item came
  const [fixingPictures, setFixingPictures] = useState(false);
  const fixPictures = async () => {
    setFixingPictures(true);
    setNotice({ type: "success", text: "Checking every item's picture… this can take a few minutes." });
    try {
      // a few items per call: called again while the server says there are more
      const noSource: { id: string; title: string }[] = [];
      let broken = 0;
      let fixed = 0;
      let total = 0;
      for (let round = 0; round < 60; round++) {
        const r = await mediaFeedApi.fixPictures(noSource.map((n) => n.id));
        noSource.push(...r.noSource);
        broken += r.broken;
        fixed += r.fixed;
        total = r.total;
        if (!r.more) break;
        setNotice({ type: "success", text: `Fixing pictures… ${fixed} fixed so far.` });
      }
      const left = noSource.length;
      setNotice({
        type: left ? "error" : "success",
        text: !broken
          ? `All ${total} pictures open. Nothing to fix.`
          : `${fixed} of ${broken} missing picture(s) fixed.${left ? ` ${left} have no other source: open them and upload a picture (${noSource.slice(0, 3).map((n) => `“${n.title.slice(0, 40)}”`).join(", ")}${left > 3 ? "…" : ""}).` : ""} Reload the list to see them.`,
      });
    } catch (err) {
      setNotice({ type: "error", text: errorText(err, "Could not fix the pictures.") });
    } finally {
      setFixingPictures(false);
    }
  };

  const syncNow = async () => {
    try {
      const r = await mediaFeedApi.sync();
      setSettings((s) => (s ? { ...s, running: true } : s));
      setNotice({ type: "success", text: r.started ? "Looking for new posts and news… this takes a minute or two." : "A sync is already running." });
    } catch (err) {
      setNotice({ type: "error", text: errorText(err, "Could not start the sync.") });
    }
  };

  return (
    <div style={FONT} className="h-full min-h-0 w-full overflow-x-hidden overflow-y-auto bg-[#fffefb] px-[18px] py-[14px] text-[#111]">
      <ConfirmHost />
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="grid size-[42px] shrink-0 place-items-center rounded-[10px] bg-[linear-gradient(180deg,#e9f6ef,#d9efe3)] text-[#075b33]">
            <Newspaper className="size-[22px]" />
          </span>
          <div>
            <h1 className="text-[24px] leading-none font-semibold tracking-[-0.02em] text-[#075b33]">Media Feed</h1>
            <nav className="mt-[9px] flex items-center gap-[8px] text-[10.5px] font-semibold text-[#111]">
              <button type="button" onClick={() => router.push("/")} className="cursor-pointer hover:text-[#075b33]">
                Dashboard
              </button>
              <span className="text-[#7b8597]">›</span>
              <button type="button" onClick={() => router.push("/pages")} className="cursor-pointer hover:text-[#075b33]">
                Pages &amp; CMS
              </button>
              <span className="text-[#7b8597]">›</span>
              <span className="text-[#075b33]">Media Feed</span>
            </nav>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a href={PAGE_URL} target="_blank" rel="noreferrer" className={BTN_OUTLINE}>
            <ExternalLink className="size-[14px]" /> Open page
          </a>
          <button type="button" onClick={fixPictures} disabled={fixingPictures} className={BTN_OUTLINE} title="Items whose picture no longer opens (or has none) get it again from where they came">
            {fixingPictures ? <Loader2 className="size-[14px] animate-spin" /> : <ImagePlus className="size-[14px]" />}
            {fixingPictures ? "Fixing pictures…" : "Fix missing pictures"}
          </button>
          <button type="button" onClick={syncNow} disabled={running} className={BTN_PRIMARY}>
            <RefreshCw className={`size-[14px] ${running ? "animate-spin" : ""}`} />
            {running ? "Looking for new items…" : "Find new items now"}
          </button>
        </div>
      </header>

      <p className="mt-2.5 max-w-[880px] text-[12.5px] leading-[1.5] text-[#333]">
        Namo Gange Trust posts, videos and news are found by themselves (our own accounts first, then others that name Namo Gange Trust)
        {settings ? ` every ${settings.intervalHours} hour${settings.intervalHours === 1 ? "" : "s"}` : ""}. Nothing goes on the
        website until you approve it here. Headings and button words of the page: Pages &amp; CMS › Social Media &amp; Reels.
      </p>

      {notice && (
        <div
          role="status"
          className={`mt-3 flex items-start gap-2 rounded-[8px] border px-3 py-2 text-[12.5px] font-medium ${
            notice.type === "success" ? "border-[#bfe3cd] bg-[#effaf3] text-[#075b33]" : "border-[#f2c9c9] bg-[#fff5f5] text-[#b42318]"
          }`}
        >
          {notice.type === "success" ? <CheckCircle2 className="mt-px size-4 shrink-0" /> : <AlertTriangle className="mt-px size-4 shrink-0" />}
          <span className="flex-1">{notice.text}</span>
          <button type="button" onClick={() => setNotice(null)} aria-label="Close" className="cursor-pointer">
            <X className="size-4" />
          </button>
        </div>
      )}

      {settings && <LastRunStrip settings={settings} onOpen={() => setView("runs")} />}

      <div className="mt-3 flex gap-1 border-b border-[#e3e7ee]">
        {(
          [
            ["items", "Items"],
            ["engagement", "Clicks & likes"],
            ["preview", "Website preview"],
            ["settings", "Settings"],
            ["runs", "Sync history"],
          ] as [View, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setView(id)}
            className={`-mb-px cursor-pointer border-b-2 px-3 py-2 text-[13px] font-semibold ${
              view === id ? "border-[#075b33] text-[#075b33]" : "border-transparent text-[#111] hover:text-[#075b33]"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {view === "items" && <ItemsView key={listVersion} onNotice={setNotice} />}
      {view === "engagement" && <EngagementView />}
      {view === "preview" && <WebsitePreview key={listVersion} />}
      {view === "settings" && settings && <SettingsView settings={settings} onSaved={setSettings} onNotice={setNotice} />}
      {view === "runs" && settings && <RunsView runs={settings.runs ?? []} />}
      {view !== "items" && !settings && (
        <div className="grid place-items-center py-16 text-[#555]">
          <Loader2 className="size-5 animate-spin" />
        </div>
      )}
    </div>
  );
}

function LastRunStrip({ settings, onOpen }: { settings: MediaSettings; onOpen: () => void }) {
  const run = settings.lastRun;
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-[10px] border border-[#e3e7ee] bg-white px-3 py-2 text-[12px] text-[#111]">
      <span className="font-semibold">
        {settings.enabled ? "Auto-find is on" : <span className="text-[#b42318]">Auto-find is off (Settings)</span>}
      </span>
      {run ? (
        <>
          <span>Last run: {dateTime(run.finishedAt ?? run.startedAt)}</span>
          <span>{run.added} new</span>
          <span>{run.updated} updated</span>
          {run.ok === false && <span className="font-semibold text-[#b42318]">Problem: {run.error ?? "see history"}</span>}
        </>
      ) : (
        <span>Not run yet: the first run starts about 2 minutes after the server starts, or press “Find new items now”.</span>
      )}
      <button type="button" onClick={onOpen} className="ml-auto cursor-pointer font-semibold text-[#075b33] hover:underline">
        Details
      </button>
    </div>
  );
}

/* ───────────────────────── our own "are you sure?" popup (never the browser's) ───────────────────────── */

type ConfirmAsk = { title: string; message: string; confirmLabel?: string; cancelLabel?: string; danger?: boolean };
let openConfirm: ((ask: ConfirmAsk & { resolve: (ok: boolean) => void }) => void) | null = null;

/** Asks in the admin's own popup; true when the admin confirms */
function askConfirm(ask: ConfirmAsk): Promise<boolean> {
  return new Promise((resolve) => {
    if (!openConfirm) return resolve(false);
    openConfirm({ ...ask, resolve });
  });
}

/** Rendered once by the page: shows askConfirm()'s popup above everything else */
function ConfirmHost() {
  const [ask, setAsk] = useState<(ConfirmAsk & { resolve: (ok: boolean) => void }) | null>(null);
  useEffect(() => {
    openConfirm = setAsk;
    return () => {
      openConfirm = null;
    };
  }, []);
  useEffect(() => {
    if (!ask) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        ask.resolve(false);
        setAsk(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ask]);
  if (!ask) return null;
  const answer = (ok: boolean) => {
    ask.resolve(ok);
    setAsk(null);
  };
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center bg-black/45 p-4" onClick={() => answer(false)} role="presentation">
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-[440px] rounded-[14px] bg-white p-4 text-[#111] shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <span className={`grid size-9 shrink-0 place-items-center rounded-full ${ask.danger ? "bg-[#fff1f0] text-[#b42318]" : "bg-[#fff8e6] text-[#8a5a00]"}`}>
            <AlertTriangle className="size-[18px]" />
          </span>
          <div className="min-w-0">
            <h2 id="confirm-title" className="text-[15px] font-semibold">
              {ask.title}
            </h2>
            <p className="mt-1 text-[12.5px] leading-[1.5] whitespace-pre-line text-[#333]">{ask.message}</p>
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" autoFocus onClick={() => answer(false)} className={BTN_OUTLINE}>
            {ask.cancelLabel ?? "Cancel"}
          </button>
          <button type="button" onClick={() => answer(true)} className={ask.danger ? BTN_DANGER : BTN_PRIMARY}>
            {ask.confirmLabel ?? "Yes"}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * The server refused an item because the same story is already in the feed (409): the admin is shown which one and
 * may add it anyway (a different story with a similar title). true: add again with allowDuplicate.
 */
const addAnyway = async (err: unknown) =>
  err instanceof ApiRequestError &&
  err.status === 409 &&
  (await askConfirm({ title: "Already in the Media Feed", message: err.message, confirmLabel: "Add anyway", cancelLabel: "Don't add" }));

/* ───────────────────────── items ───────────────────────── */

function ItemsView({ onNotice }: { onNotice: (n: Notice) => void }) {
  const [status, setStatus] = useState<MediaStatus | "">("review");
  const [section, setSection] = useState<MediaSection | "">("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("section") === "tv") {
      setSection("tv");
      setStatus("published");
    } else if (params.get("status") === "published") {
      setStatus("published");
    }
  }, []);
  const [origin, setOrigin] = useState<Origin>("");
  // only the items that look like a second copy of another
  const [dupesOnly, setDupesOnly] = useState(false);
  // only the items with no picture (to add one)
  const [noPicOnly, setNoPicOnly] = useState(false);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<MediaPost[]>([]);
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState<MediaCounts | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [editing, setEditing] = useState<MediaPost | null>(null);
  const [arranging, setArranging] = useState<MediaSection | "featured" | null>(null);
  const closeArrange = useCallback(() => setArranging(null), []);
  // the item whose details are open (kept by id, so it shows the fresh copy after a save)
  const [openId, setOpenId] = useState<string | null>(null);
  // the ticked items belong to one view of the list: another tab, search or page starts with none ticked
  const view = `${status}|${origin}|${section}|${query}|${page}|${dupesOnly}|${noPicOnly}`;
  const [ticked, setTicked] = useState<{ view: string; ids: Set<string> }>({ view: "", ids: new Set() });
  const selected = ticked.view === view ? ticked.ids : new Set<string>();
  const setSelected = (next: Set<string> | ((s: Set<string>) => Set<string>)) =>
    setTicked({ view, ids: typeof next === "function" ? next(selected) : next });

  // which view of the list is on screen: while another one loads, the list shows the spinner
  const [loadedView, setLoadedView] = useState("");
  const loading = loadedView !== view;

  const load = useCallback(
    () =>
      mediaFeedApi
        .list({ status, origin, section, search: query, duplicates: dupesOnly, noPicture: noPicOnly, page, limit: PAGE_SIZE })
        .then((r) => {
          setItems(r.items);
          setTotal(r.total);
          setCounts(r.counts);
        })
        .catch((err) => onNotice({ type: "error", text: errorText(err, "Could not load the items.") }))
        .finally(() => setLoadedView(view)),
    [status, origin, section, query, page, dupesOnly, noPicOnly, view, onNotice],
  );

  useEffect(() => {
    void load();
  }, [load]);

  const update = async (post: MediaPost, body: MediaPostUpdate, done: string) => {
    setBusyId(post._id);
    try {
      await mediaFeedApi.update(post._id, body);
      onNotice({ type: "success", text: done });
      await load();
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not save.") });
    } finally {
      setBusyId(null);
    }
  };

  /** "Add picture" on an item with none: made small enough, uploaded and saved on the item at once */
  const addPicture = async (post: MediaPost, file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return onNotice({ type: "error", text: "Choose a picture (JPG, PNG or WEBP)." });
    setBusyId(post._id);
    try {
      const small = await shrinkImage(file, await getMaxImageUploadKB());
      const url = (await uploadApi.file(small, UPLOAD_FOLDER))?.url;
      if (!url) throw new Error("The server did not send back the picture's link. Try again.");
      await mediaFeedApi.update(post._id, { image: url });
      onNotice({ type: "success", text: `Picture added to "${post.title}".` });
      await load();
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not add the picture.") });
    } finally {
      setBusyId(null);
    }
  };

  /** "Not a duplicate": this item and the one it seemed to repeat are different stories */
  const notDuplicate = async (post: MediaPost) => {
    if (!post.duplicateOf) return;
    setBusyId(post._id);
    try {
      await mediaFeedApi.notDuplicate(post._id, post.duplicateOf.ofId);
      onNotice({ type: "success", text: `"${post.title}" is no longer marked as a duplicate.` });
      await load();
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not save that.") });
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (post: MediaPost) => {
    const manual = post.origin === "manual";
    const sure = await askConfirm(
      manual
        ? { title: "Delete this item?", message: `"${post.title}" will be deleted.`, confirmLabel: "Delete", danger: true }
        : { title: "Delete this item?", message: `"${post.title}" will be deleted. The automatic search will not add it again.`, confirmLabel: "Delete", danger: true },
    );
    if (!sure) return;
    setBusyId(post._id);
    try {
      await mediaFeedApi.remove(post._id);
      onNotice({ type: "success", text: "Deleted." });
      await load();
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not remove it.") });
    } finally {
      setBusyId(null);
    }
  };

  const bulk = async (next: MediaStatus) => {
    const ids = [...selected];
    if (!ids.length) return;
    setBusyId("bulk");
    let failed = 0;
    for (const id of ids) {
      try {
        await mediaFeedApi.update(id, { status: next });
      } catch {
        failed++;
      }
    }
    setBusyId(null);
    setSelected(new Set());
    onNotice(
      failed
        ? { type: "error", text: `${ids.length - failed} saved, ${failed} could not be saved.` }
        : { type: "success", text: next === "published" ? `${ids.length} item(s) are now live.` : `${ids.length} item(s) hidden.` },
    );
    await load();
  };

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <div className="mt-3">
      <AddByLink
        onAdded={(live) => {
          // show what was just added: the items added by us, in the tab it went to
          setStatus(live ? "published" : "review");
          setOrigin("manual");
          setSection("");
          setSearch("");
          setQuery("");
          setPage(1);
          void load();
        }}
        onNotice={onNotice}
      />

      {/* filters: status + search · who added + duplicates + website order · section */}
      <div className={`${CARD} mt-3 space-y-2 p-2.5`}>
        <div className="flex flex-wrap items-center gap-2">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.id || "all"}
            type="button"
            onClick={() => {
              setStatus(tab.id);
              setPage(1);
            }}
            className={`h-[32px] cursor-pointer rounded-full px-3.5 text-[12.5px] font-semibold ${
              status === tab.id ? "bg-[#075b33] text-white" : "border border-[#cfd6e2] bg-white text-[#111] hover:border-[#075b33]"
            }`}
          >
            {tab.label}
            {counts && <span className="ml-1.5 opacity-80">{tab.count(counts)}</span>}
          </button>
        ))}
        <form
          className="relative ml-auto w-full sm:w-[300px]"
          onSubmit={(e) => {
            e.preventDefault();
            setQuery(search.trim());
            setPage(1);
          }}
        >
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-[#555]" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title, source or link" className={`${INPUT} pl-8`} />
        </form>
        </div>
        <div className="flex flex-wrap items-center gap-2 border-t border-[#eef1f5] pt-2">
          <span className="mr-0.5 text-[11.5px] font-semibold tracking-[0.02em] text-[#555] uppercase">Added by</span>
        <div className="flex h-[32px] items-center rounded-full border border-[#cfd6e2] bg-white p-0.5" role="group" aria-label="Who added it">
          {(
            [
              ["", "Everyone", counts ? (counts["origin:manual"] ?? 0) + (counts["origin:auto"] ?? 0) : undefined],
              ["manual", "Added by us", counts?.["origin:manual"]],
              ["auto", "Found automatically", counts?.["origin:auto"]],
            ] as [Origin, string, number | undefined][]
          ).map(([id, label, n]) => (
            <button
              key={id || "all"}
              type="button"
              onClick={() => {
                setOrigin(id);
                setPage(1);
              }}
              className={`h-full cursor-pointer rounded-full px-3 text-[12px] font-semibold ${origin === id ? "bg-[#111] text-white" : "text-[#111] hover:text-[#075b33]"}`}
            >
              {label}
              {typeof n === "number" && <span className="ml-1 opacity-75">{n}</span>}
            </button>
          ))}
        </div>
        {/* the same story twice (same link, video or title): see them and hide the extra copy */}
        <button
          type="button"
          onClick={() => {
            setDupesOnly((on) => !on);
            setPage(1);
          }}
          title="Items that look like a second copy of another item"
          className={`h-[32px] cursor-pointer rounded-full px-3.5 text-[12.5px] font-semibold ${
            dupesOnly
              ? "bg-[#b42318] text-white"
              : (counts?.duplicates ?? 0) > 0
                ? "border border-[#f2c9c9] bg-[#fff5f5] text-[#b42318] hover:border-[#b42318]"
                : "border border-[#cfd6e2] bg-white text-[#111] hover:border-[#075b33]"
          }`}
        >
          <Copy className="mr-1 inline size-[13px] align-[-2px]" />
          Duplicates
          {counts && <span className="ml-1.5 opacity-80">{counts.duplicates ?? 0}</span>}
        </button>
        {/* items whose card has no picture: find them and add one */}
        <button
          type="button"
          onClick={() => {
            setNoPicOnly((on) => !on);
            setPage(1);
          }}
          title="Items with no picture of their own (the card shows only the platform's mark)"
          className={`h-[32px] cursor-pointer rounded-full px-3.5 text-[12.5px] font-semibold ${
            noPicOnly
              ? "bg-[#8a5a00] text-white"
              : (counts?.noPicture ?? 0) > 0
                ? "border border-[#efd9a8] bg-[#fff8e6] text-[#8a5a00] hover:border-[#8a5a00]"
                : "border border-[#cfd6e2] bg-white text-[#111] hover:border-[#075b33]"
          }`}
        >
          <ImageIcon className="mr-1 inline size-[13px] align-[-2px]" />
          No picture
          {counts && <span className="ml-1.5 opacity-80">{counts.noPicture ?? 0}</span>}
        </button>
        {/* the order on the website: /media's Featured Coverage, or any section (its page and its part of /media) */}
        <label className="ml-auto inline-flex items-center gap-1.5 text-[11.5px] font-semibold tracking-[0.02em] text-[#555] uppercase">
          <ArrowUpDown className="size-[13px]" />
          Website order
          <select
            value=""
            onChange={(e) => {
              if (e.target.value) setArranging(e.target.value as MediaSection | "featured");
            }}
            className="h-[30px] w-[230px] cursor-pointer rounded-[8px] border border-[#cfd6e2] bg-white px-2 text-[12px] font-semibold tracking-normal text-[#111] normal-case outline-none focus:border-[#075b33]"
            aria-label="Arrange the order on the website"
          >
            <option value="">Arrange the order of…</option>
            <option value="featured">Featured Coverage (/media top)</option>
            {SECTION_KEYS.map((k) => (
              <option key={k} value={k}>
                {SECTION_NAMES[k]} ({SECTION_PAGES[k].label})
              </option>
            ))}
          </select>
        </label>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 border-t border-[#eef1f5] pt-2">
        <span className="mr-1 text-[11.5px] font-semibold tracking-[0.02em] text-[#555] uppercase">Section</span>
        {([["", "All"], ...SECTION_KEYS.map((k) => [k, SECTION_NAMES[k]])] as [MediaSection | "", string][]).map(([id, label]) => {
          const n = counts ? (id ? counts[`section:${id}`] ?? 0 : counts.inView) : undefined;
          return (
            <button
              key={id || "all"}
              type="button"
              onClick={() => {
                setSection(id);
                setPage(1);
              }}
              className={`h-[28px] cursor-pointer rounded-[7px] border px-2.5 text-[12px] font-semibold ${
                section === id ? "border-[#1d3f7a] bg-[#1d3f7a] text-white" : "border-[#cfd6e2] bg-white text-[#111] hover:border-[#1d3f7a]"
              } ${n === 0 && section !== id ? "opacity-55" : ""}`}
            >
              {label}
              {typeof n === "number" && <span className="ml-1 opacity-80">{n}</span>}
            </button>
          );
        })}
        </div>
      </div>

      {section && (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-[8px] border border-[#dbe5f3] bg-[#f5f8fd] px-3 py-2 text-[12px]">
          <span className="text-[#111]">
            <b>{SECTION_NAMES[section]}</b>: the website shows the live items in your order (position 1 first).
          </span>
          <button type="button" onClick={() => setArranging(section)} className={`${BTN_PRIMARY} ml-auto h-[30px]`}>
            <ArrowUpDown className="size-[14px]" /> Arrange order
          </button>
        </div>
      )}

      {selected.size > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2 rounded-[8px] bg-[#f3f7f4] px-3 py-2 text-[12.5px] font-semibold">
          <span>{selected.size} selected</span>
          <button type="button" disabled={busyId === "bulk"} onClick={() => bulk("published")} className={BTN_PRIMARY}>
            <CheckCircle2 className="size-[14px]" /> Approve all
          </button>
          <button type="button" disabled={busyId === "bulk"} onClick={() => bulk("hidden")} className={BTN_OUTLINE}>
            <EyeOff className="size-[14px]" /> Hide all
          </button>
          <button type="button" onClick={() => setSelected(new Set())} className="cursor-pointer text-[#555] hover:underline">
            Clear
          </button>
        </div>
      )}

      <div className="mt-2.5 space-y-2">
        {loading && !items.length ? (
          <div className="grid place-items-center py-16 text-[#555]">
            <Loader2 className="size-5 animate-spin" />
          </div>
        ) : !items.length ? (
          <div className={`${CARD} px-4 py-10 text-center text-[13px] text-[#333]`}>
            {status === "review" && !origin && !section ? "Nothing is waiting for review. New items appear here after each sync." : "No items match these filters."}
            {(origin || section || query) && (
              <button
                type="button"
                onClick={() => {
                  setOrigin("");
                  setSection("");
                  setSearch("");
                  setQuery("");
                  setPage(1);
                }}
                className="ml-1.5 cursor-pointer font-semibold text-[#075b33] hover:underline"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          items.map((post) => (
            <ItemRow
              key={post._id}
              post={post}
              busy={busyId === post._id || busyId === "bulk"}
              selected={selected.has(post._id)}
              onSelect={(on) =>
                setSelected((s) => {
                  const next = new Set(s);
                  if (on) next.add(post._id);
                  else next.delete(post._id);
                  return next;
                })
              }
              onApprove={() => update(post, { status: "published" }, `"${post.title}" is now live on the website.`)}
              onHide={() => update(post, { status: "hidden" }, `"${post.title}" is hidden.`)}
              onNotDuplicate={() => notDuplicate(post)}
              onPicture={(file) => void addPicture(post, file)}
              onReview={() => update(post, { status: "review" }, `"${post.title}" moved back to review.`)}
              onPin={() => update(post, { pinned: !post.pinned }, post.pinned ? "Unpinned." : "Pinned: it shows first.")}
              onFeature={() =>
                update(post, { featured: !post.featured }, post.featured ? "Removed from Featured Coverage." : "Added to /media → Featured Coverage (when it is live).")
              }
              onEdit={() => setEditing(post)}
              onRemove={() => remove(post)}
              onOpen={() => setOpenId(post._id)}
            />
          ))
        )}
      </div>

      {pages > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2 text-[12.5px]">
          <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className={BTN_OUTLINE}>
            Previous
          </button>
          <span>
            Page {page} of {pages}
          </span>
          <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className={BTN_OUTLINE}>
            Next
          </button>
        </div>
      )}

      {(() => {
        const post = openId ? items.find((p) => p._id === openId) : undefined;
        if (!post) return null;
        return (
          <DetailDrawer
            post={post}
            busy={busyId === post._id}
            onClose={() => setOpenId(null)}
            onApprove={() => update(post, { status: "published" }, `"${post.title}" is now live on the website.`)}
            onHide={() => update(post, { status: "hidden" }, `"${post.title}" is hidden.`)}
            onReview={() => update(post, { status: "review" }, `"${post.title}" moved back to review.`)}
            onPin={() => update(post, { pinned: !post.pinned }, post.pinned ? "Unpinned." : "Pinned: it shows first.")}
            onEdit={() => setEditing(post)}
            onChanged={() => void load()}
            onNotice={onNotice}
          />
        );
      })()}

      {arranging && (
        <ArrangeDialog
          section={arranging}
          onClose={closeArrange}
          onSaved={async () => {
            setArranging(null);
            await load();
          }}
          onNotice={onNotice}
        />
      )}

      {editing && (
        <EditDialog
          post={editing}
          onClose={() => setEditing(null)}
          onSaved={async () => {
            setEditing(null);
            onNotice({ type: "success", text: "Saved." });
            await load();
          }}
          onNotice={onNotice}
        />
      )}
    </div>
  );
}

/* ───────────────────────── arrange order (positions on the website) ───────────────────────── */

/**
 * A section's live items in the order the website shows them. Move them up and down, to the top, or type a position;
 * Save gives them position 1, 2, 3… (/media shows the first few, the View All page all of them in this order).
 * Items that go live later follow the arranged ones, newest first, until the section is arranged again.
 */
function ArrangeDialog({ section, onClose, onSaved, onNotice }: { section: MediaSection | "featured"; onClose: () => void; onSaved: () => void; onNotice: (n: Notice) => void }) {
  const isFeatured = section === "featured";
  const name = isFeatured ? "Featured Coverage" : SECTION_NAMES[section];
  const pageLabel = isFeatured ? "/media, Featured Coverage: position 1 is the big card" : SECTION_PAGES[section].label;
  const [list, setList] = useState<MediaPost[] | null>(null);
  const [total, setTotal] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  // Featured only: live reports not in Featured yet (they can be added here), and what was Featured when it opened
  const [others, setOthers] = useState<MediaPost[]>([]);
  const [wasFeatured, setWasFeatured] = useState<Set<string>>(new Set());

  useEffect(() => {
    mediaFeedApi
      .list({ status: "published", ...(isFeatured ? {} : { section }), page: 1, limit: 100 })
      .then((r) => {
        // Featured: the live items marked "Featured", in their Featured order
        // (Social Media items never show in Featured Coverage: only reports)
        const reports = r.items.filter((p) => p.shownIn !== "social");
        const items = isFeatured
          ? reports.filter((p) => p.featured).sort((a, b) => (a.featuredRank ?? Infinity) - (b.featuredRank ?? Infinity))
          : r.items;
        if (isFeatured) {
          setOthers(reports.filter((p) => !p.featured));
          setWasFeatured(new Set(items.map((p) => p._id)));
        }
        setList(items);
        setTotal(isFeatured ? items.length : r.total);
      })
      .catch((err) => {
        onNotice({ type: "error", text: errorText(err, "Could not load the items.") });
        onClose();
      });
  }, [section, isFeatured, onClose, onNotice]);

  /** moves the item at `from` to `to` (0 = first) */
  const move = (from: number, to: number) => {
    if (!list) return;
    const target = Math.min(Math.max(to, 0), list.length - 1);
    if (target === from) return;
    const next = [...list];
    const [item] = next.splice(from, 1);
    next.splice(target, 0, item);
    setList(next);
    setDirty(true);
  };

  const newestFirst = () => {
    if (!list) return;
    setList([...list].sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()));
    setDirty(true);
  };

  const close = async () => {
    if (dirty && !(await askConfirm({ title: "Close without saving?", message: "The new order is not saved yet.", confirmLabel: "Close", cancelLabel: "Keep arranging" }))) return;
    onClose();
  };

  /** Featured: take an item out of Featured Coverage / put one in (at the end) */
  const removeFeatured = (i: number) => {
    if (!list) return;
    const item = list[i];
    setList(list.filter((_, n) => n !== i));
    setOthers((o) => [item, ...o]);
    setDirty(true);
  };
  const addFeatured = (post: MediaPost) => {
    setList((l) => [...(l ?? []), post]);
    setOthers((o) => o.filter((p) => p._id !== post._id));
    setDirty(true);
  };

  const save = async () => {
    if (!list || (!list.length && !isFeatured)) return;
    setBusy(true);
    try {
      if (isFeatured) {
        const now = new Set(list.map((p) => p._id));
        for (const p of list) if (!wasFeatured.has(p._id)) await mediaFeedApi.update(p._id, { featured: true });
        for (const id of wasFeatured) if (!now.has(id)) await mediaFeedApi.update(id, { featured: false });
      }
      if (list.length) await mediaFeedApi.order(section, list.map((p) => p._id));
      onNotice({ type: "success", text: `${name}: order saved. The website shows them in this order now.` });
      onSaved();
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not save the order.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={close}>
      <div className="flex max-h-[92vh] w-full max-w-[760px] flex-col rounded-[14px] bg-white text-[#111]" onClick={(e) => e.stopPropagation()}>
        <div className="border-b border-[#e3e7ee] p-4 pb-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-[16px] font-semibold">Arrange order: {name}</h2>
            <button type="button" onClick={close} aria-label="Close" className="cursor-pointer">
              <X className="size-5" />
            </button>
          </div>
          <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[#333]">
            Position 1 shows first on the website ({pageLabel}). Use the arrows, “Top”, or type a position. Items that go live later come
            after these, newest first, until you arrange again.
          </p>
          {list && list.length > 1 && (
            <button type="button" onClick={newestFirst} className="mt-1.5 cursor-pointer text-[11.5px] font-semibold text-[#075b33] hover:underline">
              Put them newest first
            </button>
          )}
        </div>

        <div className="min-h-[120px] flex-1 overflow-y-auto p-3">
          {!list ? (
            <div className="grid place-items-center py-12 text-[#555]">
              <Loader2 className="size-5 animate-spin" />
            </div>
          ) : !list.length ? (
            <p className="py-10 text-center text-[13px] text-[#333]">{isFeatured ? "Nothing is in Featured Coverage yet. Add live reports from the list below." : "Nothing is live in this section yet. Approve items first, then arrange them."}</p>
          ) : (
            <ol className="space-y-1.5">
              {list.map((post, i) => (
                <li key={post._id} className="flex items-center gap-2 rounded-[9px] border border-[#e3e7ee] bg-white p-1.5 pr-2">
                  <input
                    key={`${post._id}:${i}`}
                    type="number"
                    min={1}
                    max={list.length}
                    defaultValue={i + 1}
                    aria-label={`Position of ${post.title}`}
                    onBlur={(e) => move(i, Number(e.target.value) - 1)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") move(i, Number((e.target as HTMLInputElement).value) - 1);
                    }}
                    className="h-[32px] w-[52px] shrink-0 rounded-[7px] border border-[#cfd6e2] text-center text-[13px] font-semibold outline-none focus:border-[#075b33]"
                  />
                  <div className="relative h-[40px] w-[64px] shrink-0 overflow-hidden rounded-[6px] bg-[#eef1f5]">
                    {post.image && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={post.image} alt="" className="size-full object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-1 text-[12.5px] font-semibold">{post.title}</p>
                    <p className="line-clamp-1 text-[11px] text-[#555]">
                      {post.sourceName || PLATFORM_NAMES[post.platform]} · {dateOnly(post.publishedAt)}
                      {post.featured ? " · Featured" : ""}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button type="button" disabled={i === 0} onClick={() => move(i, 0)} className={`${BTN_OUTLINE} h-[30px] px-2`} title="Move to the top">
                      <ChevronsUp className="size-[14px]" /> Top
                    </button>
                    <button type="button" disabled={i === 0} onClick={() => move(i, i - 1)} className={`${BTN_OUTLINE} h-[30px] px-2`} aria-label="Move up">
                      <ArrowUp className="size-[14px]" />
                    </button>
                    <button type="button" disabled={i === list.length - 1} onClick={() => move(i, i + 1)} className={`${BTN_OUTLINE} h-[30px] px-2`} aria-label="Move down">
                      <ArrowDown className="size-[14px]" />
                    </button>
                    {isFeatured && (
                      <button type="button" onClick={() => removeFeatured(i)} className={`${BTN_DANGER} h-[30px] px-2`} title="Take out of Featured Coverage">
                        <X className="size-[14px]" />
                      </button>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          )}
          {!isFeatured && list && total > list.length && (
            <p className="mt-2 text-[11.5px] text-[#555]">The first {list.length} of {total} are shown; the rest follow them, newest first.</p>
          )}
          {isFeatured && list && others.length > 0 && (
            <div className="mt-4">
              <p className="text-[12.5px] font-semibold">Add to Featured Coverage</p>
              <p className="text-[11.5px] text-[#555]">Live reports (TV, news, newspapers, business, radio, podcasts). Added ones go to the end; move them up as you like.</p>
              <ul className="mt-1.5 space-y-1">
                {others.map((post) => (
                  <li key={post._id} className="flex items-center gap-2 rounded-[9px] border border-dashed border-[#cfd6e2] p-1.5 pr-2">
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-[12.5px] font-semibold">{post.title}</p>
                      <p className="line-clamp-1 text-[11px] text-[#555]">
                        {SECTION_NAMES[post.shownIn]} · {post.sourceName || PLATFORM_NAMES[post.platform]} · {dateOnly(post.publishedAt)}
                      </p>
                    </div>
                    <button type="button" onClick={() => addFeatured(post)} className={`${BTN_OUTLINE} h-[30px] px-2`}>
                      <Plus className="size-[14px]" /> Add
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#e3e7ee] p-3">
          <button type="button" onClick={close} className={BTN_OUTLINE}>
            Cancel
          </button>
          <button type="button" disabled={busy || !dirty || (!isFeatured && !list?.length)} onClick={save} className={BTN_PRIMARY}>
            {busy ? <Loader2 className="size-[14px] animate-spin" /> : <Save className="size-[14px]" />} Save order
          </button>
        </div>
      </div>
    </div>
  );
}

function Badge({ children, tone = "grey" }: { children: ReactNode; tone?: "grey" | "green" | "amber" | "red" | "blue" }) {
  const tones = {
    grey: "bg-[#f1f3f6] text-[#333]",
    green: "bg-[#e7f6ed] text-[#075b33]",
    amber: "bg-[#fff4dc] text-[#8a5a00]",
    red: "bg-[#fdecec] text-[#b42318]",
    blue: "bg-[#eaf1fb] text-[#1d3f7a]",
  };
  return <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${tones[tone]}`}>{children}</span>;
}

function ItemRow(props: {
  post: MediaPost;
  busy: boolean;
  selected: boolean;
  onSelect: (on: boolean) => void;
  onApprove: () => void;
  onHide: () => void;
  onNotDuplicate: () => void;
  /** a picture chosen with "Add picture" (items with none) */
  onPicture: (file?: File) => void;
  onReview: () => void;
  onPin: () => void;
  onFeature: () => void;
  onEdit: () => void;
  onRemove: () => void;
  onOpen: () => void;
}) {
  const { post, busy } = props;
  const ai = post.aiVerdict;
  const dup = post.duplicateOf;
  return (
    <article className={`${CARD} flex flex-col gap-3 p-2.5 sm:flex-row ${busy ? "opacity-60" : ""}`}>
      <label className="flex shrink-0 items-start pt-1 sm:pt-2">
        <input type="checkbox" checked={props.selected} onChange={(e) => props.onSelect(e.target.checked)} className="size-4 cursor-pointer accent-[#075b33]" aria-label="Select" />
      </label>
      <button type="button" onClick={props.onOpen} title="See all details" className="relative block h-[96px] w-full shrink-0 cursor-pointer overflow-hidden rounded-[8px] bg-[#eef1f5] sm:w-[160px]">
        <Thumb post={post} />
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone={post.status === "published" ? "green" : post.status === "review" ? "amber" : "grey"}>
            {post.status === "published" ? "Live" : post.status === "review" ? "Waiting for review" : "Hidden"}
          </Badge>
          <Badge tone="blue">{platformLabel(post)}</Badge>
          {post.featured && (
            <Badge tone="amber">
              <Star className="size-3" /> Featured
            </Badge>
          )}
          {post.official && <Badge tone="green">Official</Badge>}
          {post.rank && post.status === "published" && <Badge tone="blue">Position {post.rank}</Badge>}
          {post.linkStatus === "gone" && <Badge tone="red">{post.archiveUrl ? "Link removed: archive copy shown" : "Link removed"}</Badge>}
          {post.pinned && (
            <Badge>
              <Pin className="size-3" /> Pinned
            </Badge>
          )}
          {ai && (
            <Badge tone={!ai.relevant ? "red" : ai.tone === "negative" ? "red" : ai.tone === "positive" ? "green" : "grey"}>
              <Bot className="size-3" /> {!ai.relevant ? "AI: not about us" : `AI: ${ai.tone}`}
            </Badge>
          )}
        </div>
        <h3 className="mt-1.5 line-clamp-2 text-[14px] leading-[1.35] font-semibold text-[#111]">
          <button type="button" onClick={props.onOpen} className="cursor-pointer text-left hover:text-[#075b33] hover:underline">
            {post.title}
          </button>
        </h3>
        <p className="mt-0.5 text-[11.5px] text-[#444]">
          {[post.author ? `${post.sourceName ?? ""} ${post.author}`.trim() : post.sourceName, dateOnly(post.publishedAt), post.language].filter(Boolean).join(" · ")}
          {post.brandMatches?.length ? ` · names: ${post.brandMatches.join(", ")}` : ""}
        </p>
        <StatsLine post={post} />
        {post.engagement && (post.engagement.clicks > 0 || post.engagement.likes > 0 || post.engagement.shares > 0) && (
          <p className="mt-0.5 text-[11.5px] text-[#111]">
            On our website: <b>{post.engagement.clicks}</b> clicks · <b>{post.engagement.likes}</b> likes · <b>{post.engagement.shares}</b> shares
          </p>
        )}
        <Placement post={post} />
        {(post.reason || ai?.note) && <p className="mt-0.5 line-clamp-2 text-[11.5px] text-[#8a5a00]">{post.reason || ai?.note}</p>}
        {dup && (
          <div className="mt-1.5 rounded-[8px] border border-[#f2c9c9] bg-[#fff5f5] px-2.5 py-1.5 text-[11.5px] text-[#111]">
            <p>
              <b className="text-[#b42318]">Possible duplicate</b> ({dup.reason === "link" ? "same link" : dup.reason === "video" ? "same video" : "same title"}) of{" "}
              <b>{dup.ofTitle}</b> ({dup.ofStatus === "published" ? "Live" : dup.ofStatus === "review" ? "Waiting for review" : "Hidden"})
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {post.status !== "hidden" && (
                <button type="button" disabled={busy} onClick={props.onHide} className={BTN_DANGER}>
                  <EyeOff className="size-[13px]" /> Hide this copy
                </button>
              )}
              <button type="button" disabled={busy} onClick={props.onNotDuplicate} className={BTN_OUTLINE}>
                Not a duplicate
              </button>
            </div>
          </div>
        )}
      </div>
      <div className="flex shrink-0 flex-wrap content-start items-start gap-1.5 sm:w-[300px] sm:justify-end">
        {!post.image?.trim() && (
          <label className={`${BTN} border border-[#efd9a8] bg-[#fff8e6] text-[#8a5a00] hover:border-[#8a5a00] ${busy ? "pointer-events-none opacity-50" : ""}`} title="This card has no picture: add one">
            {busy ? <Loader2 className="size-[14px] animate-spin" /> : <ImagePlus className="size-[14px]" />} Add picture
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={busy}
              onChange={(e) => {
                props.onPicture(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>
        )}
        {post.status !== "published" && (
          <button type="button" disabled={busy} onClick={props.onApprove} className={BTN_PRIMARY}>
            <CheckCircle2 className="size-[14px]" /> Approve
          </button>
        )}
        {post.status !== "hidden" && (
          <button type="button" disabled={busy} onClick={props.onHide} className={BTN_OUTLINE}>
            <EyeOff className="size-[14px]" /> Hide
          </button>
        )}
        {post.status === "hidden" && (
          <button type="button" disabled={busy} onClick={props.onReview} className={BTN_OUTLINE} title="Move back to review">
            <RotateCcw className="size-[14px]" />
          </button>
        )}
        <button type="button" onClick={props.onOpen} className={BTN_OUTLINE} title="See all details">
          <Info className="size-[14px]" />
        </button>
        {post.shownIn !== "social" && (
          <button
            type="button"
            disabled={busy}
            onClick={props.onFeature}
            className={`${BTN_OUTLINE} ${post.featured ? "border-[#e0b152] text-[#8a5a00]" : ""}`}
            title={post.featured ? "Remove from Featured Coverage (/media)" : "Show in Featured Coverage (/media)"}
          >
            <Star className={`size-[14px] ${post.featured ? "fill-current" : ""}`} />
          </button>
        )}
        <button type="button" disabled={busy} onClick={props.onPin} className={BTN_OUTLINE} title={post.pinned ? "Unpin" : "Pin to the top"}>
          {post.pinned ? <PinOff className="size-[14px]" /> : <Pin className="size-[14px]" />}
        </button>
        <button type="button" disabled={busy} onClick={props.onEdit} className={BTN_OUTLINE} title="Edit">
          <Pencil className="size-[14px]" />
        </button>
        <a href={post.url} target="_blank" rel="noreferrer" className={BTN_OUTLINE} title="Open the original">
          <ExternalLink className="size-[14px]" />
        </a>
        <button type="button" disabled={busy} onClick={props.onRemove} className={BTN_DANGER} title="Delete">
          <Trash2 className="size-[14px]" />
        </button>
      </div>
    </article>
  );
}

/** Where the item is on the website (and the page to check it), and who added it */
function Placement({ post }: { post: MediaPost }) {
  const place = SECTION_PAGES[post.shownIn];
  const who =
    post.origin === "manual"
      ? `Added by ${post.decidedBy || "an admin"}${post.decidedAt ? ` · ${dateTime(post.decidedAt)}` : ""}`
      : `Found automatically by ${FOUND_BY[post.foundBy ?? ""] ?? post.foundBy ?? "the sync"} · ${dateTime(post.createdAt)}`;
  return (
    <div className="mt-1.5 space-y-0.5 rounded-[7px] bg-[#f6f8fb] px-2 py-1.5 text-[11.5px] leading-[1.4]">
      <p className="flex flex-wrap items-center gap-x-1.5">
        <span className="font-semibold text-[#1d3f7a]">{SECTION_NAMES[post.shownIn] ?? post.shownIn}</span>
        <span className="text-[#333]">
          {post.status === "published" ? `Live on ${place?.label ?? "/media"}` : post.status === "review" ? `Will show on ${place?.label ?? "/media"} once approved` : "Hidden: not on the website"}
        </span>
        {post.status === "published" && place && (
          <a href={`${PUBLIC_SITE_URL}${place.path}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-0.5 font-semibold text-[#075b33] hover:underline">
            See it <ExternalLink className="size-3" />
          </a>
        )}
        {post.section ? <span className="text-[#666]">(chosen by an admin)</span> : null}
      </p>
      <p className="text-[#444]">
        {who}
        {post.origin === "auto" && post.decidedBy ? ` · ${post.status === "published" ? "approved" : "decided"} by ${post.decidedBy}` : ""}
      </p>
    </div>
  );
}

function AddByLink({ onAdded, onNotice }: { onAdded: (live: boolean) => void; onNotice: (n: Notice) => void }) {
  const [url, setUrl] = useState("");
  const [kind, setKind] = useState<MediaKind | "">("");
  const [busy, setBusy] = useState(false);
  const [manual, setManual] = useState(false);
  // /media-feed?add=<link> (Media Enquiries → "Add to Media Feed"): opens Add with full details with that link
  useEffect(() => {
    const link = new URLSearchParams(window.location.search).get("add");
    if (!link || !/^https?:\/\//i.test(link)) return;
    // read once on opening: the address is not React state
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUrl(link);
    setManual(true);
    window.history.replaceState(null, "", window.location.pathname);
  }, []);
  const submit = async () => {
    if (!/^https?:\/\//i.test(url.trim())) {
      onNotice({ type: "error", text: "Paste the full link (https://…)." });
      return;
    }
    setBusy(true);
    try {
      try {
        await mediaFeedApi.add(url.trim(), kind || undefined);
      } catch (err) {
        if (!(await addAnyway(err))) throw err;
        await mediaFeedApi.add(url.trim(), kind || undefined, true);
      }
      setUrl("");
      onNotice({ type: "success", text: "Added and live on the website. It is shown below (Live on website › Added by us); edit its title or picture if needed." });
      onAdded(true);
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not add this link.") });
    } finally {
      setBusy(false);
    }
  };
  return (
    <form
      className={`${CARD} flex flex-col gap-2 p-2.5 sm:flex-row sm:items-center`}
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
    >
      <Link2 className="hidden size-4 shrink-0 text-[#075b33] sm:block" />
      <input value={url} onChange={(e) => setUrl(linkFromPaste(e.target.value))} placeholder="Add a post, video or news report by its link (YouTube, Instagram, X, Reddit, a news site…)" className={INPUT} />
      <select value={kind} onChange={(e) => setKind(e.target.value as MediaKind | "")} className={`${INPUT} sm:w-[160px]`} aria-label="Show as">
        <option value="">Decide by itself</option>
        <option value="social">Social post / video</option>
        <option value="news">News report</option>
      </select>
      <button type="submit" disabled={busy || !url.trim()} className={BTN_PRIMARY}>
        {busy ? <Loader2 className="size-[14px] animate-spin" /> : <Plus className="size-[14px]" />} Add
      </button>
      <button type="button" onClick={() => setManual(true)} className={BTN_OUTLINE} title="For posts that cannot come by themselves: write every detail">
        <Pencil className="size-[14px]" /> Add with full details
      </button>
      {manual && (
        <ManualDialog
          initialUrl={url}
          onClose={() => setManual(false)}
          onAdded={(live, saving) => {
            setManual(false);
            setUrl("");
            const copies = saving ? ` Saving ${saving} now (1–3 minutes): see the item's details → Link and archive copy.` : "";
            onNotice({ type: "success", text: (live ? "Added and live on the website. It is shown below (Live on website › Added by us)." : "Added to “Waiting for review” (shown below).") + copies });
            onAdded(live);
          }}
          onNotice={onNotice}
        />
      )}
    </form>
  );
}

/* ───────────────────────── add by hand ───────────────────────── */

const FORMATS_FOR: Record<string, MediaPost["format"][]> = {
  news: ["article"],
  reddit: ["thread", "post"],
  youtube: ["video", "short"],
};
const FORMAT_NAMES: Record<MediaPost["format"], string> = { short: "Short video / reel", video: "Video", post: "Post", thread: "Discussion thread", article: "News article" };

const numberOrUndefined = (v: string) => (v.trim() === "" ? undefined : Math.max(0, Math.round(Number(v.replace(/[, ]/g, "")))) || 0);

function ManualDialog({ initialUrl, onClose, onAdded, onNotice }: { initialUrl: string; onClose: () => void; onAdded: (live: boolean, saving?: string) => void; onNotice: (n: Notice) => void }) {
  const [f, setF] = useState({
    url: initialUrl,
    platform: "instagram" as MediaPlatform,
    format: "short" as MediaPost["format"],
    title: "",
    author: "",
    sourceName: "",
    publishedAt: new Date().toISOString().slice(0, 10),
    language: "",
    summary: "",
    image: "",
    imageAlt: "",
    likes: "",
    comments: "",
    shares: "",
    views: "",
    section: "" as MediaSection | "",
    live: true,
  });
  const [media, setMedia] = useState({ url: "", type: "" as MediaFileType | "", durationSec: "" });
  // step 4: keep copies of the page, so it can still be opened if the publisher removes it
  const [copies, setCopies] = useState({ archive: true, own: true });
  const [busy, setBusy] = useState(false);
  // "Fill with AI": the post's text when the page needs a login, and what the last draft said
  const [pasted, setPasted] = useState("");
  const [drafting, setDrafting] = useState(false);
  const [draft, setDraft] = useState<Pick<MediaDraft, "note" | "madeFrom" | "namesUs" | "official" | "section"> | null>(null);
  // the words the last "Fill with AI" put in: a new draft (another link) replaces them; only what the admin typed stays
  const lastDraft = useRef<Record<string, string>>({});
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const formats = FORMATS_FOR[f.platform] ?? ["short", "video", "post", "thread"];
  const isNews = f.platform === "news";

  const fillWithAi = async () => {
    if (!/^https?:\/\//i.test(f.url.trim())) return onNotice({ type: "error", text: "Paste the post's full link (https://…) first." });
    setDrafting(true);
    try {
      const d = await mediaFeedApi.draft(f.url.trim(), pasted.trim());
      // what the admin typed stays; empty fields, and fields still holding the last draft's words, take the new draft's
      setF((x) => {
        const take = (k: "title" | "summary" | "sourceName" | "author" | "language" | "image" | "imageAlt", v: string | undefined) => {
          const now = x[k].trim();
          return !now || now === lastDraft.current[k] ? v || "" : x[k];
        };
        const next = {
          ...x,
          url: d.url || x.url,
          platform: d.platform,
          format: d.format,
          title: take("title", d.title),
          summary: take("summary", d.summary),
          sourceName: take("sourceName", d.sourceName),
          author: take("author", d.author),
          language: take("language", d.language),
          publishedAt: d.publishedAt ? d.publishedAt.slice(0, 10) : x.publishedAt,
          image: take("image", d.image),
          imageAlt: take("imageAlt", d.imageAlt),
        };
        lastDraft.current = { title: d.title, summary: d.summary, sourceName: d.sourceName, author: d.author, language: d.language, image: d.image || "", imageAlt: d.imageAlt };
        return next;
      });
      setDraft({ note: d.note, madeFrom: d.madeFrom, namesUs: d.namesUs, official: d.official, section: d.section });
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not read this link. Fill it in by hand.") });
    } finally {
      setDrafting(false);
    }
  };

  // the card as the website will show it (updates while typing)
  const preview = {
    _id: "preview",
    kind: isNews ? "news" : "social",
    platform: f.platform,
    format: formats.includes(f.format) ? f.format : formats[0],
    url: f.url,
    title: f.title || "Title of the post",
    sourceName: f.sourceName || (isNews ? "Newspaper / site" : "Name"),
    author: f.author || undefined,
    language: f.language || undefined,
    image: f.image || undefined,
    publishedAt: f.publishedAt ? new Date(`${f.publishedAt}T12:00:00+05:30`).toISOString() : new Date().toISOString(),
    official: Boolean(draft?.official),
    stats: { likes: numberOrUndefined(f.likes), comments: numberOrUndefined(f.comments), shares: numberOrUndefined(f.shares), views: numberOrUndefined(f.views) },
  } as unknown as MediaPost;

  const noLink = !f.url.trim();
  const submit = async () => {
    if (noLink) {
      if (!f.image.trim() && !media.url) return onNotice({ type: "error", text: "Paste a link, or upload a picture (a newspaper cutting, a screenshot), a recording or a video." });
      if (f.title.trim().length < 3) return onNotice({ type: "error", text: "Write a title: there is no link to read it from." });
      if (!f.sourceName.trim()) return onNotice({ type: "error", text: "Write where it appeared (the newspaper, channel or page name): there is no link to read it from." });
    } else if (!/^https?:\/\//i.test(f.url.trim())) return onNotice({ type: "error", text: "A link starts with https:// (or leave it empty and upload a picture)." });
    const stats = { likes: numberOrUndefined(f.likes), comments: numberOrUndefined(f.comments), shares: numberOrUndefined(f.shares), views: numberOrUndefined(f.views) };
    const body: MediaManualInput = {
      url: f.url.trim(),
      kind: isNews ? "news" : "social",
      platform: f.platform,
      format: formats.includes(f.format) ? f.format : formats[0],
      title: f.title.trim() || undefined,
      author: f.author.trim() || undefined,
      sourceName: f.sourceName.trim() || undefined,
      publishedAt: f.publishedAt ? new Date(`${f.publishedAt}T12:00:00+05:30`).toISOString() : undefined,
      language: f.language.trim() || undefined,
      summary: f.summary.trim() || undefined,
      image: f.image.trim() || undefined,
      imageAlt: f.imageAlt.trim() || undefined,
      stats: Object.values(stats).some((v) => typeof v === "number") ? stats : undefined,
      status: f.live ? "published" : "review",
      section: f.section || undefined,
      mediaUrl: media.url || undefined,
      mediaType: media.url ? ((media.type || "video") as MediaFileType) : undefined,
      durationSec: Number(media.durationSec) || undefined,
      copies: noLink ? undefined : copies,
    };
    const saving = noLink ? "" : [copies.archive && "the archive copy", copies.own && "our own copy"].filter(Boolean).join(" and ");
    setBusy(true);
    try {
      try {
        await mediaFeedApi.addManual(body);
      } catch (err) {
        if (!(await addAnyway(err))) throw err;
        await mediaFeedApi.addManual({ ...body, allowDuplicate: true });
      }
      onAdded(f.live, saving);
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not add it.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-[1060px] overflow-y-auto rounded-[14px] bg-white p-4 text-[#111]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">Add with full details</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer">
            <X className="size-5" />
          </button>
        </div>
        <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[#555]">
          Anything about us: a link from any site or app (LinkedIn, Facebook, Instagram, X, Reddit, YouTube, Threads, a news site, a podcast…), or no link at all: a
          newspaper cutting, a TV / radio clip&apos;s photo, a WhatsApp forward. Let AI fill the card from a link, or write it yourself.
          Check everything before adding. What you write here is kept; a sync never changes it.
        </p>

        <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_250px]">
        <div>
        {/* step 1: the link, and AI */}
        <div className="rounded-[10px] border border-[#cfe3d6] bg-[#f3faf5] p-3">
          <label className={LABEL}>1. Link to the post (leave empty for a newspaper cutting, a photo, a radio recording or a video: upload it below)</label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input value={f.url} onChange={(e) => set("url", linkFromPaste(e.target.value))} placeholder="https://www.linkedin.com/posts/… · https://www.facebook.com/… · https://youtu.be/…" className={INPUT} autoFocus />
            <button type="button" disabled={drafting || !f.url.trim()} onClick={fillWithAi} className={`${BTN_PRIMARY} shrink-0`}>
              {drafting ? <Loader2 className="size-[14px] animate-spin" /> : <Sparkles className="size-[14px]" />} {drafting ? "Reading the link…" : "Fill with AI"}
            </button>
          </div>
          <details className="mt-2" open={Boolean(pasted)}>
            <summary className="cursor-pointer text-[11.5px] font-semibold text-[#075b33]">Page needs a login (Instagram, Facebook, LinkedIn)? Paste the post&apos;s text too</summary>
            <textarea
              value={pasted}
              maxLength={5000}
              rows={3}
              onChange={(e) => setPasted(e.target.value)}
              placeholder="Copy the caption / post text (and the account name, if you like) from the app and paste it here, then click Fill with AI."
              className={`${INPUT} mt-1.5 h-auto py-2`}
            />
          </details>
          {draft && (
            <div className="mt-2 space-y-1 text-[11.5px] leading-[1.45]">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[#555]">Filled from:</span>
                {draft.madeFrom.length ? draft.madeFrom.map((m) => <Badge key={m} tone="blue">{m}</Badge>) : <Badge tone="amber">nothing could be read</Badge>}
                {draft.official && <Badge tone="green">Our own account</Badge>}
                <Badge tone={draft.namesUs ? "green" : "amber"}>{draft.namesUs ? "Names Namo Gange Trust" : "Does not name Namo Gange Trust: check it is about us"}</Badge>
              </div>
              {draft.note && <p className="text-[#7a4b00]">{draft.note}</p>}
              <p className="text-[#555]">AI only uses what the link and your text say. Read the words below and change anything before adding.</p>
            </div>
          )}
        </div>

        <p className="mt-3 text-[11.5px] font-semibold text-[#111]">2. Check or write the card</p>
        <div className="mt-1.5 grid gap-2.5 sm:grid-cols-6">
          <div className="sm:col-span-2">
            <label className={LABEL}>Platform</label>
            <select value={f.platform} onChange={(e) => set("platform", e.target.value as MediaPlatform)} className={INPUT}>
              {(Object.keys(PLATFORM_NAMES) as MediaPlatform[]).map((k) => (
                <option key={k} value={k}>
                  {k === "news" ? "News report (website / paper / TV / radio)" : k === "web" ? "Other (any other site or app)" : PLATFORM_NAMES[k]}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL}>Type</label>
            <select value={formats.includes(f.format) ? f.format : formats[0]} onChange={(e) => set("format", e.target.value as MediaPost["format"])} className={INPUT}>
              {formats.map((k) => (
                <option key={k} value={k}>
                  {FORMAT_NAMES[k]}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-6">
            <label className={LABEL}>Website section (/media)</label>
            <select value={f.section} onChange={(e) => set("section", e.target.value as MediaSection | "")} className={INPUT}>
              <option value="">Decide by itself{draft?.section ? ` (${SECTION_NAMES[draft.section]})` : " (from the platform and outlet)"}</option>
              {SECTION_KEYS.map((key) => (
                <option key={key} value={key}>
                  {SECTION_NAMES[key]}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL}>Date posted</label>
            <input type="date" value={f.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} className={INPUT} />
          </div>
          <div className="sm:col-span-6">
            <label className={LABEL}>Title (what the card says)</label>
            <input value={f.title} maxLength={300} onChange={(e) => set("title", e.target.value)} placeholder="A perspective on advance funeral planning" className={INPUT} />
          </div>
          <div className="sm:col-span-3">
            <label className={LABEL}>{isNews ? "Outlet (newspaper / channel / site)" : "Name (person or page)"}</label>
            <input value={f.sourceName} maxLength={120} onChange={(e) => set("sourceName", e.target.value)} placeholder={isNews ? "Dainik Jagran" : "Harsh Goenka"} className={INPUT} />
          </div>
          <div className="sm:col-span-3">
            <label className={LABEL}>Handle (optional)</label>
            <input value={f.author} maxLength={80} onChange={(e) => set("author", e.target.value)} placeholder="@hvgoenka" className={INPUT} />
          </div>
          <div className="sm:col-span-6">
            <label className={LABEL}>Short description (optional)</label>
            <textarea value={f.summary} maxLength={1000} rows={2} onChange={(e) => set("summary", e.target.value)} className={`${INPUT} h-auto py-2`} />
          </div>

          <div className="sm:col-span-6 space-y-3 rounded-[10px] border border-[#e3e7ee] p-3">
            <PictureField
              value={f.image}
              onChange={(url) => set("image", url)}
              alt={f.imageAlt}
              onAltChange={(v) => set("imageAlt", v)}
              idea={f.title}
              fallbackNote={noLink ? (media.url ? "No picture: the card shows the platform's mark" : "Needed: no link given") : "From the link"}
              required={noLink && !media.url}
              onNotice={onNotice}
            />
            <MediaFileField url={media.url} type={media.type} durationSec={media.durationSec} onChange={setMedia} onNotice={onNotice} />
          </div>

          {!isNews && (
            <div className="sm:col-span-6">
              <label className={LABEL}>Engagement (optional: as shown on the post today)</label>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {(
                  [
                    ["likes", "Likes"],
                    ["comments", f.platform === "x" ? "Replies" : "Comments"],
                    ["shares", f.platform === "x" ? "Reposts" : "Shares"],
                    ["views", "Views"],
                  ] as const
                ).map(([k, label]) => (
                  <input key={k} inputMode="numeric" value={f[k]} onChange={(e) => set(k, e.target.value)} placeholder={label} aria-label={label} className={INPUT} />
                ))}
              </div>
            </div>
          )}
          <div className="sm:col-span-3">
            <label className={LABEL}>Language (optional)</label>
            <input value={f.language} maxLength={40} onChange={(e) => set("language", e.target.value)} placeholder="Hindi / English" className={INPUT} />
          </div>
          <div className="flex items-end sm:col-span-3">
            <Toggle checked={f.live} onChange={(v) => set("live", v)} label="Put it on the website now" hint="Off: it waits in “Waiting for review”." />
          </div>

          {/* step 4: copies of the page */}
          <div className="sm:col-span-6 rounded-[10px] border border-[#e3e7ee] p-3">
            <p className="text-[11.5px] font-semibold text-[#111]">4. Save copies of the page</p>
            <p className="mt-0.5 text-[11px] leading-[1.45] text-[#555]">
              {noLink
                ? "Nothing to copy: an uploaded picture, recording or video is already kept in our own storage."
                : "If the publisher deletes the post, the website opens these copies instead. Made in the background right after adding (1–3 minutes), also while it waits for review."}
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {(
                [
                  ["archive", Archive, "Internet Archive copy", "Saved on web.archive.org: a public, dated copy anyone can open."],
                  ["own", HardDrive, "Our own copy", "Kept in our storage: the text, pictures, the page, a screenshot and a PDF. Seen in the admin only."],
                ] as const
              ).map(([key, Icon, title, hint]) => (
                <label
                  key={key}
                  className={`flex items-start gap-2 rounded-[8px] border p-2.5 ${noLink ? "cursor-not-allowed opacity-50" : copies[key] ? "cursor-pointer border-[#075b33] bg-[#f3faf5]" : "cursor-pointer border-[#cfd6e2] bg-white"}`}
                >
                  <input
                    type="checkbox"
                    disabled={noLink}
                    checked={!noLink && copies[key]}
                    onChange={(e) => setCopies((c) => ({ ...c, [key]: e.target.checked }))}
                    className="mt-0.5 size-4 accent-[#075b33]"
                  />
                  <span>
                    <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#111]">
                      <Icon className="size-[14px] text-[#075b33]" /> {title}
                    </span>
                    <span className="block text-[11px] leading-[1.4] text-[#555]">{hint}</span>
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
        </div>

        {/* step 3: how the card looks on the website, while typing */}
        <aside className="lg:sticky lg:top-0 lg:self-start">
          <p className="mb-1.5 text-[11.5px] font-semibold text-[#111]">3. On the website</p>
          <div className={isNews ? "" : "w-[210px]"}>{isNews ? <NewsCardPreview post={preview} /> : <SocialCardPreview post={preview} />}</div>
          {!isNews && <div className="mt-1.5 text-[11px] text-[#444]"><StatsLine post={preview} /></div>}
          <p className="mt-2 text-[10.5px] leading-[1.45] text-[#666]">
            {isNews ? "Shows under “Related News Reports”." : "Shows under “Social Posts, Videos & Discussions”."} Words on the page itself: Pages &amp; CMS › Social Media &amp; Reels.
          </p>
        </aside>
        </div>

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={BTN_OUTLINE}>
            Cancel
          </button>
          <button type="button" disabled={busy || drafting || (noLink && !f.image.trim() && !media.url)} onClick={submit} className={BTN_PRIMARY}>
            {busy ? <Loader2 className="size-[14px] animate-spin" /> : <Plus className="size-[14px]" />} {f.live ? "Add to the website" : "Add for review"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── picture and recording fields (Add and Edit) ───────────────────────── */

/**
 * The item's picture: upload one, paste a link, pick one of our own photos (Admin → Gallery), or remove it (the website then shows the
 * platform's mark). A new picture is copied to our own storage when the item is saved.
 */
function PictureField({
  value,
  onChange,
  alt,
  onAltChange,
  idea,
  fallbackNote = "From the link",
  required = false,
  onNotice,
}: {
  value: string;
  onChange: (url: string) => void;
  alt: string;
  onAltChange: (alt: string) => void;
  /** words to find matching photos with first (the title) */
  idea: string;
  fallbackNote?: string;
  required?: boolean;
  onNotice: (n: Notice) => void;
}) {
  const [uploading, setUploading] = useState(false);
  // shown here, inside the form: the page's notice is hidden behind this popup
  const [uploadError, setUploadError] = useState("");
  const [ideasOpen, setIdeasOpen] = useState(false);
  const [q, setQ] = useState("");
  const [ideas, setIdeas] = useState<{ photos: PictureIdea[]; page: number; more: boolean; message?: string } | null>(null);
  const [loadingIdeas, setLoadingIdeas] = useState(false);

  const upload = async (file?: File) => {
    if (!file) return;
    setUploadError("");
    if (!file.type.startsWith("image/")) return setUploadError("Choose a picture (JPG, PNG or WEBP).");
    setUploading(true);
    try {
      // made small enough for the upload limit (Settings → Media & Uploads (100 KB unless changed)) before it is sent
      const small = await shrinkImage(file, await getMaxImageUploadKB());
      const url = (await uploadApi.file(small, UPLOAD_FOLDER))?.url;
      if (!url) throw new Error("The server did not send back the picture's link. Try again.");
      onChange(url);
    } catch (err) {
      const text = errorText(err, "Could not upload the picture.");
      setUploadError(text);
      onNotice({ type: "error", text });
    } finally {
      setUploading(false);
    }
  };

  const search = async (words: string, page = 1) => {
    setLoadingIdeas(true);
    try {
      const r = await mediaFeedApi.pictureIdeas(words, page);
      setIdeas((before) => ({ photos: page > 1 && before ? [...before.photos, ...r.photos] : r.photos, page, more: r.more, message: r.message }));
    } catch (err) {
      setIdeas({ photos: [], page: 1, more: false, message: errorText(err, "Could not load our photos.") });
    } finally {
      setLoadingIdeas(false);
    }
  };

  const openIdeas = () => {
    const words = q || ideaWords(idea);
    setQ(words);
    setIdeasOpen(true);
    if (!ideas) void search(words);
  };

  return (
    <div>
      <label className={LABEL}>
        Thumbnail picture{required ? " *" : ""}{" "}
        <span className="font-normal text-[#555]">(shown on the card: upload our own, or change the one that came)</span>
      </label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="relative h-[84px] w-[150px] shrink-0 overflow-hidden rounded-[8px] bg-[#eef1f5]">
          {value ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={value} alt="" className="size-full object-cover" />
          ) : (
            <span className="grid size-full place-items-center px-2 text-center text-[10.5px] text-[#777]">{fallbackNote}</span>
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex flex-wrap gap-1.5">
            <label className={`${BTN_OUTLINE} shrink-0`}>
              {uploading ? <Loader2 className="size-[14px] animate-spin" /> : <ImagePlus className="size-[14px]" />} {value ? "Upload another" : "Upload"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => {
                  void upload(e.target.files?.[0]);
                  // the same file can be chosen again after a failed try
                  e.target.value = "";
                }}
              />
            </label>
            <button type="button" onClick={() => (ideasOpen ? setIdeasOpen(false) : openIdeas())} className={BTN_OUTLINE}>
              <ImageIcon className="size-[14px]" /> Choose from our photos
            </button>
            {value && (
              <button type="button" onClick={() => onChange("")} className={BTN_DANGER}>
                <Trash2 className="size-[14px]" /> Remove
              </button>
            )}
          </div>
          {uploadError && (
            <p className="flex items-start gap-1.5 rounded-[7px] bg-[#fff1f0] px-2 py-1.5 text-[11.5px] text-[#b42318]">
              <AlertTriangle className="mt-[1px] size-[13px] shrink-0" /> {uploadError}
            </p>
          )}
          <input value={value} maxLength={2000} onChange={(e) => onChange(e.target.value.trim())} placeholder="…or paste a picture link (https://…)" className={INPUT} />
          <input value={alt} maxLength={200} onChange={(e) => onAltChange(e.target.value)} placeholder="Describe the picture (for Google and screen readers)" className={INPUT} />
        </div>
      </div>

      {ideasOpen && (
        <div className="mt-2 rounded-[10px] border border-[#e3e7ee] p-2.5">
          <form
            className="flex gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              void search(q);
            }}
          >
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find in our photos: cremation, volunteers, hearse, interview…" className={INPUT} />
            <button type="submit" disabled={loadingIdeas || !q.trim()} className={`${BTN_PRIMARY} shrink-0`}>
              {loadingIdeas ? <Loader2 className="size-[14px] animate-spin" /> : <Search className="size-[14px]" />} Search
            </button>
          </form>
          {ideas?.message && <p className="mt-2 text-[11.5px] text-[#8a5a00]">{ideas.message}</p>}
          {!!ideas?.photos.length && (
            <div className="mt-2 grid grid-cols-3 gap-1.5 sm:grid-cols-5">
              {ideas.photos.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  title={`${p.alt} · ${p.credit}`}
                  onClick={() => {
                    onChange(p.large);
                    if (!alt.trim()) onAltChange(p.alt);
                    setIdeasOpen(false);
                  }}
                  className={`relative aspect-[4/3] cursor-pointer overflow-hidden rounded-[6px] border-2 ${value === p.large ? "border-[#075b33]" : "border-transparent hover:border-[#9fb3ce]"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={p.thumb} alt={p.alt} loading="lazy" className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
          {ideas?.more && (
            <button type="button" disabled={loadingIdeas} onClick={() => void search(q, ideas.page + 1)} className={`${BTN_OUTLINE} mt-2`}>
              {loadingIdeas ? <Loader2 className="size-[14px] animate-spin" /> : <Plus className="size-[14px]" />} Show more
            </button>
          )}
          <p className="mt-1.5 text-[10.5px] text-[#666]">
            Photos from Admin → Gallery and our own approved items, best match first. Add more in Gallery and they show here for every item.
          </p>
        </div>
      )}
    </div>
  );
}

/** The first words of a title, without symbols, to search pictures with */
const ideaWords = (title: string) =>
  title
    .replace(/[^\p{L}\p{N} ]/gu, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2)
    .slice(0, 4)
    .join(" ") || "news interview";

/**
 * A recording (radio, podcast) or a video (a TV clip) uploaded to our storage: it plays on the website itself.
 * Its length is read from the file.
 */
function MediaFileField({
  url,
  type,
  durationSec,
  onChange,
  onNotice,
}: {
  url: string;
  type: MediaFileType | "";
  durationSec: string;
  onChange: (next: { url: string; type: MediaFileType | ""; durationSec: string }) => void;
  onNotice: (n: Notice) => void;
}) {
  const [uploading, setUploading] = useState(false);
  // shown inside the form (the page's notice is behind this popup)
  const [fileError, setFileError] = useState("");

  const upload = async (file?: File) => {
    if (!file) return;
    setFileError("");
    const kind: MediaFileType | null = file.type.startsWith("audio/") || /\.(mp3|wav|ogg|m4a|opus)$/i.test(file.name) ? "audio" : file.type.startsWith("video/") ? "video" : null;
    if (!kind) return setFileError("Choose a recording (MP3, WAV, OGG, M4A) or a video (MP4, WebM).");
    if (file.size > 100 * 1024 * 1024) return setFileError("The file is over 100 MB. Make it smaller (or upload it to YouTube and paste its link instead).");
    // its length, read in the browser before the upload
    const seconds = await new Promise<number>((resolve) => {
      const el = document.createElement(kind);
      el.preload = "metadata";
      el.onloadedmetadata = () => resolve(Number.isFinite(el.duration) ? Math.round(el.duration) : 0);
      el.onerror = () => resolve(0);
      el.src = URL.createObjectURL(file);
    });
    setUploading(true);
    try {
      const r = await uploadApi.file(file, UPLOAD_FOLDER);
      if (!r?.url) throw new Error("The server did not send back the file's link. Try again.");
      onChange({ url: r.url, type: kind, durationSec: seconds ? String(seconds) : durationSec });
    } catch (err) {
      const text = errorText(err, "Could not upload the file.");
      setFileError(text);
      onNotice({ type: "error", text });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div>
      <label className={LABEL}>
        Recording or video <span className="font-normal text-[#555]">(optional: radio / podcast audio or a TV clip that plays on the website)</span>
      </label>
      <div className="flex flex-wrap items-center gap-1.5">
        <label className={`${BTN_OUTLINE} shrink-0`}>
          {uploading ? <Loader2 className="size-[14px] animate-spin" /> : <Play className="size-[14px]" />} {uploading ? "Uploading…" : url ? "Upload another" : "Upload audio or video"}
          <input
            type="file"
            accept="audio/*,video/mp4,video/webm,.mp3,.m4a,.wav,.ogg"
            className="hidden"
            disabled={uploading}
            onChange={(e) => {
              void upload(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
        {url && (
          <button type="button" onClick={() => onChange({ url: "", type: "", durationSec })} className={BTN_DANGER}>
            <Trash2 className="size-[14px]" /> Remove
          </button>
        )}
        <span className="text-[11px] text-[#555]">MP3, WAV, OGG, M4A, MP4 or WebM · up to 100 MB</span>
      </div>
      {fileError && (
        <p className="mt-1.5 flex items-start gap-1.5 rounded-[7px] bg-[#fff1f0] px-2 py-1.5 text-[11.5px] text-[#b42318]">
          <AlertTriangle className="mt-[1px] size-[13px] shrink-0" /> {fileError}
        </p>
      )}
      {url && (
        <div className="mt-2 rounded-[8px] border border-[#e3e7ee] p-2">
          {type === "audio" ? (
            <audio src={url} controls preload="metadata" className="w-full" />
          ) : (
            <video src={url} controls preload="metadata" className="max-h-[220px] w-full rounded-[6px] bg-black" />
          )}
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11.5px]">
            <select value={type || "video"} onChange={(e) => onChange({ url, type: e.target.value as MediaFileType, durationSec })} className={`${INPUT} h-[30px] w-auto`}>
              <option value="audio">Audio recording</option>
              <option value="video">Video</option>
            </select>
            <label className="flex items-center gap-1.5">
              Length (seconds)
              <input inputMode="numeric" value={durationSec} onChange={(e) => onChange({ url, type, durationSec: e.target.value.replace(/\D/g, "") })} className={`${INPUT} h-[30px] w-[90px]`} />
            </label>
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────── edit ───────────────────────── */

function EditDialog({ post, onClose, onSaved, onNotice }: { post: MediaPost; onClose: () => void; onSaved: () => void; onNotice: (n: Notice) => void }) {
  const [form, setForm] = useState({
    url: post.url,
    title: post.title,
    summary: post.summary ?? "",
    sourceName: post.sourceName ?? "",
    subtitle: post.subtitle ?? "",
    language: post.language ?? "",
    image: post.image ?? "",
    imageAlt: post.imageAlt ?? "",
    kind: post.kind,
    format: post.format,
    tab: post.tab ?? "",
    section: post.section ?? "",
    publishedAt: post.publishedAt ? post.publishedAt.slice(0, 10) : "",
    platform: post.platform,
    author: post.author ?? "",
  });
  const [stats, setStats] = useState({
    likes: post.stats?.likes?.toString() ?? "",
    comments: post.stats?.comments?.toString() ?? "",
    shares: post.stats?.shares?.toString() ?? "",
    views: post.stats?.views?.toString() ?? "",
  });
  const [media, setMedia] = useState({ url: post.mediaUrl ?? "", type: (post.mediaType ?? "") as MediaFileType | "", durationSec: post.durationSec ? String(post.durationSec) : "" });
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));

  const save = async () => {
    const body: MediaPostUpdate = {};
    if (media.url !== (post.mediaUrl ?? "")) body.mediaUrl = media.url;
    if (media.url && (media.type || "video") !== (post.mediaType ?? "")) body.mediaType = (media.type || "video") as MediaFileType;
    const seconds = Number(media.durationSec) || 0;
    if (seconds !== (post.durationSec ?? 0)) body.durationSec = seconds;
    const b = body as Record<string, unknown>;
    for (const key of Object.keys(form) as (keyof typeof form)[]) {
      const before = key === "publishedAt" ? (post.publishedAt ?? "").slice(0, 10) : ((post as unknown as Record<string, unknown>)[key] ?? "");
      if (form[key] !== before) b[key] = key === "publishedAt" ? new Date(`${form.publishedAt}T12:00:00+05:30`).toISOString() : form[key];
    }
    const nextStats = { likes: numberOrUndefined(stats.likes), comments: numberOrUndefined(stats.comments), shares: numberOrUndefined(stats.shares), views: numberOrUndefined(stats.views) };
    if (JSON.stringify(nextStats) !== JSON.stringify({ likes: post.stats?.likes, comments: post.stats?.comments, shares: post.stats?.shares, views: post.stats?.views })) b.stats = nextStats;
    if (!Object.keys(body).length) return onClose();
    setBusy(true);
    try {
      await mediaFeedApi.update(post._id, body);
      onSaved();
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not save.") });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <div className="max-h-[92vh] w-full max-w-[720px] overflow-y-auto rounded-[14px] bg-white p-4 text-[#111]" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="text-[16px] font-semibold">Edit item</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="cursor-pointer">
            <X className="size-5" />
          </button>
        </div>
        <p className="mt-0.5 text-[11.5px] text-[#555]">
          What you change here is kept: the next sync does not overwrite it.{" "}
          <a href={post.url} target="_blank" rel="noreferrer" className="font-semibold text-[#075b33] underline">
            Open the original
          </a>
        </p>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          <div className="sm:col-span-2 space-y-3 rounded-[10px] border border-[#e3e7ee] p-3">
            <PictureField
              value={form.image}
              onChange={(url) => set("image", url)}
              alt={form.imageAlt}
              onAltChange={(v) => set("imageAlt", v)}
              idea={form.title}
              fallbackNote="No picture: the card shows the platform's mark"
              onNotice={onNotice}
            />
            <MediaFileField url={media.url} type={media.type} durationSec={media.durationSec} onChange={setMedia} onNotice={onNotice} />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL}>Link (where the card opens)</label>
            <input value={form.url} onChange={(e) => set("url", linkFromPaste(e.target.value).trim().slice(0, 2000))} placeholder="https://…" className={INPUT} />
            {(post.linkStatus === "gone" || /news\.google\.com/.test(post.url)) && (
              <p className="mt-1 text-[11.5px] text-[#8a5a00]">
                {post.linkStatus === "gone"
                  ? "This link was removed by its publisher. Paste another link to the same story (it goes live again and is archived)."
                  : "This is a Google News link. Paste the article's own link: then it can be checked and archived."}
              </p>
            )}
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL}>Title</label>
            <input value={form.title} maxLength={300} onChange={(e) => set("title", e.target.value)} className={INPUT} />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL}>Short summary (news cards)</label>
            <textarea value={form.summary} maxLength={1000} rows={3} onChange={(e) => set("summary", e.target.value)} className={`${INPUT} h-auto py-2`} />
          </div>
          <div>
            <label className={LABEL}>Source / channel name</label>
            <input value={form.sourceName} maxLength={120} onChange={(e) => set("sourceName", e.target.value)} className={INPUT} />
          </div>
          <div>
            <label className={LABEL}>Handle (optional)</label>
            <input value={form.author} maxLength={80} onChange={(e) => set("author", e.target.value)} placeholder="@handle" className={INPUT} />
          </div>
          <div>
            <label className={LABEL}>Platform</label>
            <select value={form.platform} onChange={(e) => set("platform", e.target.value as MediaPlatform)} className={INPUT}>
              {(Object.keys(PLATFORM_NAMES) as MediaPlatform[]).map((k) => (
                <option key={k} value={k}>
                  {PLATFORM_NAMES[k]}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL}>Engagement (likes · comments · shares · views)</label>
            <div className="grid grid-cols-4 gap-2">
              {(["likes", "comments", "shares", "views"] as const).map((k) => (
                <input key={k} inputMode="numeric" value={stats[k]} onChange={(e) => setStats((x) => ({ ...x, [k]: e.target.value }))} placeholder={k} aria-label={k} className={INPUT} />
              ))}
            </div>
          </div>
          <div>
            <label className={LABEL}>Line under the source (optional)</label>
            <input value={form.subtitle} maxLength={120} onChange={(e) => set("subtitle", e.target.value)} className={INPUT} />
          </div>
          <div>
            <label className={LABEL}>Shown as</label>
            <select value={form.kind} onChange={(e) => set("kind", e.target.value as MediaKind)} className={INPUT}>
              <option value="social">Social post / video</option>
              <option value="news">News report</option>
            </select>
          </div>
          <div>
            <label className={LABEL}>Format</label>
            <select value={form.format} onChange={(e) => set("format", e.target.value as MediaPost["format"])} className={INPUT}>
              <option value="short">Short video / reel</option>
              <option value="video">Video</option>
              <option value="post">Post</option>
              <option value="thread">Discussion thread</option>
              <option value="article">Article</option>
            </select>
          </div>
          <div>
            <label className={LABEL}>Website tab</label>
            <select value={form.tab} onChange={(e) => set("tab", e.target.value as MediaPost["tab"] & string)} className={INPUT}>
              <option value="">Decide by itself</option>
              <option value="short">Short videos</option>
              <option value="youtube">YouTube</option>
              <option value="x">X</option>
              <option value="linkedin">LinkedIn</option>
              <option value="community">Community</option>
              <option value="official">Official</option>
            </select>
          </div>
          <div>
            <label className={LABEL}>Website section (/media)</label>
            <select value={form.section} onChange={(e) => set("section", e.target.value as MediaSection | "")} className={INPUT}>
              <option value="">Decide by itself ({SECTION_NAMES[post.autoSection] ?? post.autoSection})</option>
              {SECTION_KEYS.map((key) => (
                <option key={key} value={key}>
                  {SECTION_NAMES[key]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={LABEL}>Date</label>
            <input type="date" value={form.publishedAt} onChange={(e) => set("publishedAt", e.target.value)} className={INPUT} />
          </div>
          <div>
            <label className={LABEL}>Language</label>
            <input value={form.language} maxLength={40} onChange={(e) => set("language", e.target.value)} placeholder="English / Hindi" className={INPUT} />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={onClose} className={BTN_OUTLINE}>
            Cancel
          </button>
          <button type="button" disabled={busy || form.title.trim().length < 3 || !/^https?:\/\//i.test(form.url)} onClick={save} className={BTN_PRIMARY}>
            {busy ? <Loader2 className="size-[14px] animate-spin" /> : <Save className="size-[14px]" />} Save
          </button>
        </div>
      </div>
    </div>
  );
}

/* ───────────────────────── details ───────────────────────── */

const FOUND_BY: Record<string, string> = {
  "youtube-channel": "Our YouTube channel",
  "youtube-search": "YouTube search",
  "google-news": "Google News",
  "bing-news": "Bing News",
  instagram: "Our Instagram",
  facebook: "Our Facebook page",
  reddit: "Reddit",
  x: "X (Twitter)",
  admin: "Added by an admin",
};

const EDITED_NAMES: Record<string, string> = {
  title: "Title", summary: "Summary", sourceName: "Source name", subtitle: "Line under the source", language: "Language",
  image: "Picture", imageAlt: "Picture alt text", kind: "Shown as", format: "Format", tab: "Website tab", publishedAt: "Date",
  section: "Website section",
};

const duration = (sec?: number) => {
  if (!sec) return "";
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = String(sec % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
};

function Thumb({ post }: { post: MediaPost }) {
  return (
    <>
      {post.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={post.image} alt={post.imageAlt || ""} className="size-full object-cover" loading="lazy" />
      ) : (
        <span className="grid size-full place-items-center text-[#777]">{post.platform === "youtube" ? <Video className="size-6" /> : <Newspaper className="size-6" />}</span>
      )}
      {post.platform === "youtube" && (
        <span className="absolute inset-0 grid place-items-center">
          <span className="grid size-8 place-items-center rounded-full bg-black/55 text-white">
            <Play className="ml-0.5 size-4 fill-current" />
          </span>
        </span>
      )}
      {post.durationSec ? <span className="absolute right-1 bottom-1 rounded bg-black/70 px-1 text-[10px] font-semibold text-white">{duration(post.durationSec)}</span> : null}
    </>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  if (children === undefined || children === null || children === "") return null;
  return (
    <div className="grid grid-cols-[130px_1fr] gap-2 border-b border-[#eef1f5] py-1.5 text-[12.5px] last:border-0">
      <dt className="font-semibold text-[#555]">{label}</dt>
      <dd className="min-w-0 break-words text-[#111]">{children}</dd>
    </div>
  );
}

/**
 * Item details → "Link and archive copy": is the original page still there (the daily check), its copy on the Internet
 * Archive, and buttons to make the copy or check the link now. When the original is gone the website opens the copy.
 */
const COPY_FILES: { part: MediaCopyPart; label: string; icon: typeof FileText }[] = [
  { part: "reader", label: "Read our copy", icon: FileText },
  { part: "screenshot", label: "Screenshot", icon: Camera },
  { part: "pdf", label: "PDF", icon: FileDown },
  { part: "html", label: "Original page", icon: HardDrive },
  { part: "text", label: "Text only", icon: FileText },
];

const fileSize = (bytes: number) => (bytes >= 1_048_576 ? `${(bytes / 1_048_576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);

/** OUR copy of the page (kept in our storage, besides the archive's): its files open in a new tab for 30 minutes */
function OwnCopyFacts({ post, onChanged, onNotice }: { post: MediaPost; onChanged: () => void; onNotice: (n: Notice) => void }) {
  const [busy, setBusy] = useState(false);
  const [opening, setOpening] = useState("");

  const save = async () => {
    setBusy(true);
    try {
      await mediaFeedApi.copy(post._id);
      onNotice({ type: "success", text: "Our copy saved. It stays with us even if the publisher and the archive both remove the page." });
      onChanged();
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not save our copy.") });
    } finally {
      setBusy(false);
    }
  };

  const open = async (part: MediaCopyPart, which: number) => {
    // the tab opens now (a browser blocks tabs opened after a wait) and goes to the file when its link is ready
    const tab = window.open("", "_blank");
    if (tab) tab.opener = null;
    setOpening(`${which}:${part}`);
    try {
      const { url } = await mediaFeedApi.copyLink(post._id, part, which);
      if (tab) tab.location.href = url;
      else window.location.assign(url);
    } catch (err) {
      tab?.close();
      onNotice({ type: "error", text: errorText(err, "Could not open this file.") });
    } finally {
      setOpening("");
    }
  };

  const files = (copy: MediaOwnCopy, which: number) => (
    <span className="flex flex-wrap gap-1.5">
      {COPY_FILES.filter((f) => copy.files[f.part]).map((f) => {
        const Icon = f.icon;
        const key = `${which}:${f.part}`;
        return (
          <button key={f.part} type="button" disabled={!!opening} onClick={() => open(f.part, which)} className={BTN_OUTLINE} title={fileSize(copy.files[f.part]!.bytes)}>
            {opening === key ? <Loader2 className="size-[14px] animate-spin" /> : <Icon className="size-[14px]" />} {f.label}
          </button>
        );
      })}
    </span>
  );

  const copy = post.ownCopy;
  return (
    <>
      <h3 className="mt-4 text-[12px] font-semibold tracking-wide text-[#555] uppercase">Our copy (kept by us)</h3>
      <dl className="mt-1">
        <Fact label="Saved">
          {copy ? (
            <span className="text-[#111]">
              {dateTime(copy.savedAt)} · {copy.words.toLocaleString("en-IN")} words · {copy.images} picture(s)
            </span>
          ) : (
            <span className="text-[#333]">{post.copyError || (post.status === "published" ? "Not yet: it is made within a day." : "Made when it goes live.")}</span>
          )}
        </Fact>
        {copy && <Fact label="Files">{files(copy, 0)}</Fact>}
        {copy && copy.missing.length > 0 && (
          <Fact label="Note">
            <span className="text-[#333]">{copy.missing.join(" ")}</span>
          </Fact>
        )}
        {(post.previousCopies?.length ?? 0) > 0 && (
          <Fact label="Earlier copies">
            <span className="flex flex-col gap-1.5">
              {post.previousCopies!.map((c, i) => (
                <span key={c.savedAt} className="flex flex-col gap-1">
                  <span className="text-[11.5px] text-[#333]">
                    {dateTime(c.savedAt)}
                    {c.sourceUrl !== post.url ? ` · of ${c.sourceUrl}` : ""}
                  </span>
                  {files(c, i + 1)}
                </span>
              ))}
            </span>
          </Fact>
        )}
        <Fact label="Who sees it">Only the admin. The website shows the card and the archive copy.</Fact>
      </dl>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <button type="button" disabled={busy} onClick={save} className={BTN_OUTLINE}>
          {busy ? <Loader2 className="size-[14px] animate-spin" /> : <HardDrive className="size-[14px]" />}{" "}
          {busy ? "Saving our copy (up to 3 minutes)…" : copy ? "Save again (the earlier copy is kept)" : "Save our copy now"}
        </button>
      </div>
    </>
  );
}

function LinkFacts({ post, onChanged, onNotice }: { post: MediaPost; onChanged: () => void; onNotice: (n: Notice) => void }) {
  const [busy, setBusy] = useState<"" | "archive" | "check">("");
  const outside = /^https?:\/\//i.test(post.url) && !/namogange\.in|res\.cloudinary\.com/i.test(post.url) && post.foundBy !== "sample";
  if (!outside) return null;
  const walled = ["instagram", "facebook", "linkedin", "x"].includes(post.platform);

  const run = async (what: "archive" | "check") => {
    setBusy(what);
    try {
      if (what === "archive") {
        await mediaFeedApi.archive(post._id);
        onNotice({ type: "success", text: "Archive copy saved. If the original is ever removed, the website opens this copy." });
      } else {
        const r = await mediaFeedApi.checkLink(post._id);
        onNotice(
          r.state === "ok"
            ? { type: "success", text: "The original link works." }
            : r.state === "gone"
              ? { type: "error", text: r.post?.archiveUrl ? "The original is gone: the website now opens the archive copy." : "The original is gone and there is no archive copy: the item moved to “Waiting for review”." }
              : { type: "success", text: walled ? "This site needs a login, so it cannot be checked automatically. Open the link and look." : "The site did not answer clearly. It is checked again tomorrow." },
        );
      }
      onChanged();
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, what === "archive" ? "Could not save an archive copy." : "Could not check the link.") });
    } finally {
      setBusy("");
    }
  };

  const state = post.linkStatus === "gone" ? (
    <Badge tone="red">Removed by the publisher{post.linkGoneAt ? ` · ${dateOnly(post.linkGoneAt)}` : ""}</Badge>
  ) : post.linkStatus === "ok" ? (
    <Badge tone="green">Works</Badge>
  ) : (
    <Badge>{walled ? "Not checked (needs a login)" : "Not checked yet"}</Badge>
  );

  return (
    <>
      <h3 className="mt-4 text-[12px] font-semibold tracking-wide text-[#555] uppercase">Link and archive copy</h3>
      <dl className="mt-1">
        <Fact label="Original link">
          <span className="flex flex-wrap items-center gap-1.5">
            {state}
            {post.linkCheckedAt && <span className="text-[11.5px] text-[#555]">checked {dateTime(post.linkCheckedAt)}</span>}
          </span>
        </Fact>
        <Fact label="Archive copy">
          {post.archiveUrl ? (
            <span>
              <a href={post.archiveUrl} target="_blank" rel="noreferrer" className="font-semibold text-[#075b33] underline">
                Open the saved copy
              </a>
              <span className="text-[11.5px] text-[#555]"> · {dateOnly(post.archivedAt)} (web.archive.org)</span>
            </span>
          ) : (
            <span className="text-[#333]">{post.archiveError || (post.status === "published" ? "Not yet: it is made within a day." : "Made when it goes live.")}</span>
          )}
        </Fact>
        <Fact label="On the website">
          {post.linkStatus !== "gone"
            ? "The card opens the original."
            : post.archiveUrl
              ? "The card opens the archive copy (it says so)."
              : post.linkKept
                ? "Kept by an admin: the card opens the outlet's home page."
                : "Waiting for review: add another link, approve it to keep it without the link, or hide it."}
        </Fact>
      </dl>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <button type="button" disabled={!!busy} onClick={() => run("archive")} className={BTN_OUTLINE}>
          {busy === "archive" ? <Loader2 className="size-[14px] animate-spin" /> : <Archive className="size-[14px]" />}{" "}
          {busy === "archive" ? "Saving a copy (up to 2 minutes)…" : post.archiveUrl ? "Save a fresh copy" : "Save an archive copy now"}
        </button>
        <button type="button" disabled={!!busy} onClick={() => run("check")} className={BTN_OUTLINE}>
          {busy === "check" ? <Loader2 className="size-[14px] animate-spin" /> : <Link2 className="size-[14px]" />} Check the link now
        </button>
      </div>
      <OwnCopyFacts post={post} onChanged={onChanged} onNotice={onNotice} />
    </>
  );
}

function DetailDrawer(props: {
  post: MediaPost;
  busy: boolean;
  onClose: () => void;
  onApprove: () => void;
  onHide: () => void;
  onReview: () => void;
  onPin: () => void;
  onEdit: () => void;
  onChanged: () => void;
  onNotice: (n: Notice) => void;
}) {
  const { post, busy } = props;
  const ai = post.aiVerdict;
  const isShort = post.format === "short";
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && props.onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [props]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40" onClick={props.onClose}>
      <aside className="flex h-full w-full max-w-[620px] flex-col bg-white text-[#111] shadow-2xl" onClick={(e) => e.stopPropagation()} aria-label="Item details">
        <div className="flex items-start justify-between gap-3 border-b border-[#e3e7ee] px-4 py-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge tone={post.status === "published" ? "green" : post.status === "review" ? "amber" : "grey"}>
                {post.status === "published" ? "Live on website" : post.status === "review" ? "Waiting for review" : "Hidden"}
              </Badge>
              <Badge tone="blue">{platformLabel(post)}</Badge>
              {post.official && <Badge tone="green">Official</Badge>}
              {post.pinned && <Badge>Pinned</Badge>}
            </div>
            <h2 className="mt-1.5 text-[16px] leading-[1.35] font-semibold">{post.title}</h2>
          </div>
          <button type="button" onClick={props.onClose} aria-label="Close" className="shrink-0 cursor-pointer rounded-md p-1 hover:bg-[#f1f3f6]">
            <X className="size-5" />
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-3">
          {/* the video plays here; other items show their picture */}
          <div className={`overflow-hidden rounded-[10px] bg-[#0b1a3c] ${isShort ? "mx-auto aspect-[9/16] max-h-[460px]" : "aspect-video"}`}>
            {post.platform === "youtube" && post.videoId ? (
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${post.videoId}?rel=0`}
                title={post.title}
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                className="size-full"
              />
            ) : post.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.image} alt={post.imageAlt || ""} className="size-full object-cover" />
            ) : (
              <span className="grid size-full place-items-center text-white/70">
                <Newspaper className="size-10" />
              </span>
            )}
          </div>

          {post.summary && <p className="mt-3 text-[13px] leading-[1.55] whitespace-pre-line text-[#222]">{post.summary}</p>}

          <LinkFacts post={post} onChanged={props.onChanged} onNotice={props.onNotice} />

          <h3 className="mt-4 text-[12px] font-semibold tracking-wide text-[#555] uppercase">Where it came from</h3>
          <dl className="mt-1">
            <Fact label="Original link">
              <a href={post.url} target="_blank" rel="noreferrer" className="font-semibold text-[#075b33] underline">
                {post.url}
              </a>
            </Fact>
            <Fact label="Source">
              {post.sourceUrl ? (
                <a href={post.sourceUrl} target="_blank" rel="noreferrer" className="underline">
                  {post.sourceName || post.sourceUrl}
                </a>
              ) : (
                post.sourceName
              )}
            </Fact>
            <Fact label="Posted by">{post.author}</Fact>
            <Fact label="Engagement">{post.stats ? <StatsLine post={post} /> : undefined}</Fact>
            <Fact label="Original title">{post.rawTitle && post.rawTitle !== post.title ? post.rawTitle : undefined}</Fact>
            <Fact label="Found by">{post.origin === "manual" ? "Added by link" : FOUND_BY[post.foundBy ?? ""] ?? post.foundBy}</Fact>
            <Fact label="Published">{dateTime(post.publishedAt)}</Fact>
            <Fact label="First found">{dateTime(post.createdAt)}</Fact>
            <Fact label="Language">{post.language}</Fact>
            <Fact label="Length">{duration(post.durationSec)}</Fact>
            <Fact label="Shown as">{post.kind === "news" ? "News report" : "Social post / video"}</Fact>
            <Fact label="Website tabs">{post.tabs?.length ? post.tabs.join(", ") : "All posts only"}</Fact>
          </dl>

          <h3 className="mt-4 text-[12px] font-semibold tracking-wide text-[#555] uppercase">Why it is here</h3>
          <dl className="mt-1">
            <Fact label="Names us as">{post.brandMatches?.length ? post.brandMatches.join(", ") : post.official ? "Our own account" : "Not found in its text"}</Fact>
            <Fact label="AI check">
              {ai ? (
                <span>
                  <b>{ai.relevant ? "About us" : "Not about us"}</b> · tone {ai.tone}
                  {ai.note ? <span className="block text-[#444]">{ai.note}</span> : null}
                  <span className="block text-[11px] text-[#777]">{dateTime(ai.at)}</span>
                </span>
              ) : post.official ? (
                "Not needed (our own post)"
              ) : (
                "Not checked"
              )}
            </Fact>
            <Fact label="Note">{post.reason}</Fact>
            <Fact label="Decision">{post.decidedBy ? `${post.status === "published" ? "Approved" : post.status === "hidden" ? "Hidden" : "Sent to review"} by ${post.decidedBy} · ${dateTime(post.decidedAt)}` : "No decision yet"}</Fact>
            <Fact label="Edited by admin">{post.edited?.length ? post.edited.map((f) => EDITED_NAMES[f] ?? f).join(", ") : undefined}</Fact>
          </dl>

          <h3 className="mt-4 text-[12px] font-semibold tracking-wide text-[#555] uppercase">On the website</h3>
          <div className="mt-2 max-w-[240px]">{post.kind === "news" ? <NewsCardPreview post={post} /> : <SocialCardPreview post={post} />}</div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-[#e3e7ee] px-4 py-3">
          {post.status !== "published" && (
            <button type="button" disabled={busy} onClick={props.onApprove} className={BTN_PRIMARY}>
              <CheckCircle2 className="size-[14px]" /> Approve
            </button>
          )}
          {post.status !== "hidden" && (
            <button type="button" disabled={busy} onClick={props.onHide} className={BTN_OUTLINE}>
              <EyeOff className="size-[14px]" /> Hide
            </button>
          )}
          {post.status === "hidden" && (
            <button type="button" disabled={busy} onClick={props.onReview} className={BTN_OUTLINE}>
              <RotateCcw className="size-[14px]" /> Back to review
            </button>
          )}
          <button type="button" disabled={busy} onClick={props.onPin} className={BTN_OUTLINE}>
            {post.pinned ? <PinOff className="size-[14px]" /> : <Pin className="size-[14px]" />} {post.pinned ? "Unpin" : "Pin"}
          </button>
          <button type="button" disabled={busy} onClick={props.onEdit} className={BTN_OUTLINE}>
            <Pencil className="size-[14px]" /> Edit
          </button>
          <a href={post.url} target="_blank" rel="noreferrer" className={`${BTN_OUTLINE} ml-auto`}>
            <ExternalLink className="size-[14px]" /> Open original
          </a>
        </div>
      </aside>
    </div>
  );
}

/* ───────────────────────── website preview ───────────────────────── */

const BUTTON_LABEL = (p: MediaPost) =>
  p.platform === "youtube" ? (p.format === "short" ? "Watch Reel" : "Watch Video") : p.format === "thread" ? "View Thread" : "View Post";

const META_LABEL = (p: MediaPost) => {
  if (p.platform === "youtube") return p.format === "short" ? "YouTube Short" : p.official ? "Official YouTube video" : "YouTube";
  if (p.platform === "x") return "X post";
  if (p.platform === "instagram") return p.format === "short" ? "Instagram reel" : "Instagram";
  if (p.platform === "facebook") return p.format === "short" ? "Facebook reel" : "Facebook";
  if (p.platform === "linkedin") return "LinkedIn";
  if (p.platform === "podcast") return "Podcast";
  if (p.format === "thread" || p.platform === "reddit") return "Community discussion";
  return "Social post";
};

function SocialCardPreview({ post, dim }: { post: MediaPost; dim?: boolean }) {
  return (
    <article className={`flex h-full flex-col rounded-[10px] border border-[#dfe3f0] bg-white p-1.5 ${dim ? "opacity-60" : ""}`}>
      <div className="relative aspect-[16/12] overflow-hidden rounded-[7px] bg-[#eef1f5]">
        <Thumb post={post} />
      </div>
      <div className="flex flex-1 flex-col px-1.5 pt-1.5 pb-1">
        <p className="text-[11px] font-semibold text-[#111]">{post.sourceName}</p>
        <p className="text-[10px] text-[#444]">{[META_LABEL(post), post.language, dateOnly(post.publishedAt)].filter(Boolean).join(" · ")}</p>
        <h4 className="mt-1 line-clamp-3 text-[12.5px] leading-[1.3] font-semibold text-[#111]">{post.title}</h4>
        <span className="mt-auto inline-flex w-fit items-center gap-1 rounded-[5px] bg-[#0b2a5b] px-2 py-1 pt-1 text-[10.5px] font-semibold text-white">{BUTTON_LABEL(post)} →</span>
      </div>
    </article>
  );
}

function NewsCardPreview({ post, dim }: { post: MediaPost; dim?: boolean }) {
  return (
    <article className={`flex gap-2.5 rounded-[10px] border border-[#d4d7e6] bg-white p-2 ${dim ? "opacity-60" : ""}`}>
      <div className="relative h-[64px] w-[96px] shrink-0 overflow-hidden rounded-[6px] bg-[#0b2a5b]">
        <Thumb post={post} />
      </div>
      <div className="min-w-0">
        <p className="text-[10.5px] font-semibold text-[#9a6a00]">
          {post.sourceName} <span className="font-normal text-[#444]">· {dateOnly(post.publishedAt)}</span>
        </p>
        <h4 className="line-clamp-2 text-[12.5px] leading-[1.3] font-semibold text-[#111]">{post.title}</h4>
        <span className="text-[10.5px] font-semibold text-[#111] underline">Read Report ↗</span>
      </div>
    </article>
  );
}

const byPinnedThenNewest = (a: MediaPost, b: MediaPost) =>
  Number(b.pinned) - Number(a.pinned) || new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();

/* ───────────── Clicks & likes: what website visitors did with each item ───────────── */

function EngagementView() {
  const [days, setDays] = useState(30);
  const [report, setReport] = useState<MediaEngagementReport | null>(null);
  const [failed, setFailed] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    let alive = true;
    mediaFeedApi
      .engagement(days)
      .then((r) => alive && (setReport(r), setFailed("")))
      .catch((err) => alive && setFailed(errorText(err, "Could not load the clicks and likes.")));
    return () => {
      alive = false;
    };
  }, [days]);

  if (failed) return <div className={`${CARD} mt-3 px-4 py-10 text-center text-[13px] text-[#b42318]`}>{failed}</div>;
  if (!report)
    return (
      <div className="grid place-items-center py-16 text-[#555]">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );

  const needle = search.trim().toLowerCase();
  const items = report.items.filter((i) => !needle || `${i.title} ${i.sourceName ?? ""}`.toLowerCase().includes(needle));
  const busiest = Math.max(1, ...report.perDay.map((d) => d.clicks));
  const tile = (label: string, value: number, all: number) => (
    <div className={`${CARD} px-4 py-3`}>
      <p className="text-[12px] text-[#444]">{label}</p>
      <p className="text-[22px] font-bold text-[#111]">{value.toLocaleString("en-IN")}</p>
      <p className="text-[11.5px] text-[#444]">All time: {all.toLocaleString("en-IN")}</p>
    </div>
  );

  return (
    <div className="mt-3 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] text-[#111]">
          What visitors did on our website: <b>clicks</b> = opened “Read / Watch” (sent to the original, or our saved copy when it was removed), <b>likes</b> = our ❤, <b>shares</b> = WhatsApp / copy link / share.
        </p>
        <select value={days} onChange={(e) => setDays(Number(e.target.value))} className={`${INPUT} w-auto`}>
          {[7, 30, 90, 365].map((d) => (
            <option key={d} value={d}>
              Last {d} days
            </option>
          ))}
        </select>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {tile(`Clicks (last ${report.days} days)`, report.totals.clicks, report.allTime.clicks)}
        {tile(`Likes (last ${report.days} days)`, report.totals.likes, report.allTime.likes)}
        {tile(`Shares (last ${report.days} days)`, report.totals.shares, report.allTime.shares)}
      </div>

      <div className={`${CARD} px-4 py-3`}>
        <p className="mb-2 text-[13px] font-semibold text-[#111]">Clicks each day</p>
        <div className="flex h-[90px] items-end gap-[2px]" role="img" aria-label="Clicks each day">
          {report.perDay.map((d) => (
            <div
              key={d.day}
              title={`${d.day}: ${d.clicks} clicks · ${d.likes} likes · ${d.shares} shares`}
              className="min-w-[3px] flex-1 rounded-t-[2px] bg-[#075b33]"
              style={{ height: `${Math.max(d.clicks ? 4 : 1, (d.clicks / busiest) * 100)}%`, opacity: d.clicks ? 1 : 0.2 }}
            />
          ))}
        </div>
        <div className="mt-1 flex justify-between text-[11px] text-[#444]">
          <span>{report.perDay[0]?.day}</span>
          <span>{report.perDay[report.perDay.length - 1]?.day}</span>
        </div>
      </div>

      <div className={`${CARD} overflow-x-auto`}>
        <div className="flex items-center justify-between gap-2 px-4 pt-3">
          <p className="text-[13px] font-semibold text-[#111]">Every item ({items.length})</p>
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search title or outlet" className={`${INPUT} max-w-[260px]`} />
        </div>
        {items.length === 0 ? (
          <p className="px-4 py-8 text-center text-[13px] text-[#444]">No clicks, likes or shares yet. They show here as visitors use the Media pages.</p>
        ) : (
          <table className="mt-2 w-full min-w-[640px] text-left text-[12.5px] text-[#111]">
            <thead className="border-y border-[#e3e7ee] bg-[#f6f8fb] text-[11.5px] text-[#444]">
              <tr>
                <th className="px-4 py-2 font-semibold">Item</th>
                <th className="px-2 py-2 text-right font-semibold">Clicks ({report.days}d)</th>
                <th className="px-2 py-2 text-right font-semibold">Clicks (all)</th>
                <th className="px-2 py-2 text-right font-semibold">Likes</th>
                <th className="px-2 py-2 text-right font-semibold">Shares</th>
                <th className="px-4 py-2 font-semibold">Shared by</th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id} className="border-b border-[#eef1f5] last:border-0">
                  <td className="max-w-[360px] px-4 py-2">
                    <p className="line-clamp-2 font-semibold">{i.title}</p>
                    <p className="text-[11.5px] text-[#444]">
                      {[i.sourceName, i.platform ? PLATFORM_NAMES[i.platform] : "", i.status === "published" ? "" : i.status === "removed" ? "removed" : `not live (${i.status})`, i.total.lastDay ? `last: ${i.total.lastDay}` : ""]
                        .filter(Boolean)
                        .join(" · ")}
                    </p>
                  </td>
                  <td className="px-2 py-2 text-right tabular-nums">{i.recent.clicks}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{i.total.clicks}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{i.total.likes}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{i.total.shares}</td>
                  <td className="px-4 py-2 text-[11.5px] text-[#444]">
                    {Object.entries(i.total.shareVia)
                      .filter(([, n]) => n > 0)
                      .map(([way, n]) => `${way === "native" ? "share" : way === "copy" ? "copy link" : way} ${n}`)
                      .join(" · ") || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function WebsitePreview() {
  const [live, setLive] = useState<MediaPost[] | null>(null);
  const [waiting, setWaiting] = useState<MediaPost[]>([]);
  const [withReview, setWithReview] = useState(false);
  const [failed, setFailed] = useState("");

  useEffect(() => {
    Promise.all([mediaFeedApi.list({ status: "published", limit: 100 }), mediaFeedApi.list({ status: "review", limit: 100 })])
      .then(([a, b]) => {
        setLive(a.items);
        setWaiting(b.items);
      })
      .catch((err) => setFailed(errorText(err, "Could not load the preview.")));
  }, []);

  if (failed) return <div className={`${CARD} mt-3 px-4 py-10 text-center text-[13px] text-[#b42318]`}>{failed}</div>;
  if (!live)
    return (
      <div className="grid place-items-center py-16 text-[#555]">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );

  const shown = [...live, ...(withReview ? waiting : [])].sort(byPinnedThenNewest);
  const social = shown.filter((p) => p.kind === "social");
  const news = shown.filter((p) => p.kind === "news");
  const isWaiting = (p: MediaPost) => p.status !== "published";

  return (
    <div className="mt-3">
      <div className={`${CARD} flex flex-wrap items-center gap-3 px-3 py-2.5 text-[12.5px]`}>
        <span>
          The page shows <b>{live.filter((p) => p.kind === "social").length}</b> posts and <b>{live.filter((p) => p.kind === "news").length}</b> news reports now.
        </span>
        <Toggle checked={withReview} onChange={setWithReview} label={`Also show the ${waiting.length} waiting for review (faded)`} />
        <a href={PAGE_URL} target="_blank" rel="noreferrer" className={`${BTN_OUTLINE} ml-auto`}>
          <ExternalLink className="size-[14px]" /> Open the real page
        </a>
      </div>

      <section className="mt-3 rounded-[12px] border border-[#e3e7ee] bg-white p-3">
        <h3 className="text-[16px] font-semibold text-[#111]">Social Posts, Videos &amp; Discussions</h3>
        {social.length ? (
          <ul className="mt-2.5 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-5">
            {social.slice(0, 20).map((p) => (
              <li key={p._id}>
                <SocialCardPreview post={p} dim={isWaiting(p)} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[12.5px] text-[#555]">No posts yet: approve some in Items and they appear here.</p>
        )}
        {social.length > 20 && <p className="mt-2 text-[11.5px] text-[#555]">+{social.length - 20} more behind “Show More Posts”.</p>}
      </section>

      <section className="mt-3 rounded-[12px] border border-[#e3e7ee] bg-white p-3">
        <h3 className="text-[16px] font-semibold text-[#111]">Related News Reports</h3>
        {news.length ? (
          <ul className="mt-2.5 grid gap-2.5 md:grid-cols-2">
            {news.slice(0, 7).map((p) => (
              <li key={p._id}>
                <NewsCardPreview post={p} dim={isWaiting(p)} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-[12.5px] text-[#555]">No news yet: approve some in Items and they appear here.</p>
        )}
        {news.length > 7 && <p className="mt-2 text-[11.5px] text-[#555]">+{news.length - 7} more behind “View All Digital News”.</p>}
      </section>
    </div>
  );
}

/* ───────────────────────── settings ───────────────────────── */

function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: ReactNode; disabled?: boolean }) {
  return (
    <label className={`flex items-start gap-2.5 ${disabled ? "opacity-60" : "cursor-pointer"}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-4 shrink-0 cursor-pointer accent-[#075b33]" />
      <span>
        <span className="block text-[12.5px] font-semibold text-[#111]">{label}</span>
        {hint && <span className="block text-[11.5px] leading-[1.4] text-[#555]">{hint}</span>}
      </span>
    </label>
  );
}

function Section({ title, children, note }: { title: string; children: ReactNode; note?: ReactNode }) {
  return (
    <section className={`${CARD} p-3.5`}>
      <h2 className="text-[14px] font-semibold text-[#111]">{title}</h2>
      {note && <p className="mt-0.5 text-[11.5px] leading-[1.4] text-[#555]">{note}</p>}
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

function SettingsView({ settings, onSaved, onNotice }: { settings: MediaSettings; onSaved: (s: MediaSettings) => void; onNotice: (n: Notice) => void }) {
  const initial = useRef(settings);
  const [form, setForm] = useState(() => ({
    enabled: settings.enabled,
    intervalHours: settings.intervalHours,
    maxAgeDays: settings.maxAgeDays,
    autoPublishOfficial: settings.autoPublishOfficial,
    autoPublishMentions: settings.autoPublishMentions,
    brandTerms: settings.brandTerms.join("\n"),
    otherBrandTerms: (settings.otherBrandTerms ?? []).join("\n"),
    searchQueries: settings.searchQueries.join("\n"),
    blockedTerms: settings.blockedTerms.join("\n"),
    blockedSources: settings.blockedSources.join("\n"),
    rssFeeds: (settings.rssFeeds ?? []).join("\n"),
    tvOutlets: (settings.tvOutlets ?? settings.defaults.tvOutlets ?? []).join("\n"),
    businessOutlets: (settings.businessOutlets ?? settings.defaults.businessOutlets ?? []).join("\n"),
    newspaperOutlets: (settings.newspaperOutlets ?? settings.defaults.newspaperOutlets ?? []).join("\n"),
    youtubeChannels: settings.youtubeChannels.map((c) => ({ ...c })),
    sources: { ...settings.sources },
    instagramUserId: settings.instagramUserId ?? "",
    facebookPageId: settings.facebookPageId ?? "",
    aiEnabled: settings.ai.enabled,
    aiInstructions: settings.ai.instructions,
  }));
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setChannel = (i: number, patch: Partial<MediaChannel>) =>
    setForm((f) => ({ ...f, youtubeChannels: f.youtubeChannels.map((c, j) => (j === i ? { ...c, ...patch } : c)) }));

  const save = async () => {
    setBusy(true);
    try {
      const next = await mediaFeedApi.saveSettings({
        enabled: form.enabled,
        intervalHours: Number(form.intervalHours),
        maxAgeDays: Number(form.maxAgeDays),
        autoPublishOfficial: form.autoPublishOfficial,
        autoPublishMentions: form.autoPublishMentions,
        brandTerms: lines(form.brandTerms),
        otherBrandTerms: lines(form.otherBrandTerms),
        searchQueries: lines(form.searchQueries),
        blockedTerms: lines(form.blockedTerms),
        blockedSources: lines(form.blockedSources),
        rssFeeds: lines(form.rssFeeds),
        tvOutlets: lines(form.tvOutlets),
        businessOutlets: lines(form.businessOutlets),
        newspaperOutlets: lines(form.newspaperOutlets),
        youtubeChannels: form.youtubeChannels.map((c) => ({ ...c, name: c.name.trim(), channelId: c.channelId.trim() })),
        sources: form.sources,
        instagramUserId: form.instagramUserId.trim(),
        facebookPageId: form.facebookPageId.trim(),
        ai: { enabled: form.aiEnabled, instructions: form.aiInstructions },
      });
      initial.current = next;
      onSaved(next);
      onNotice({ type: "success", text: "Settings saved. They apply from the next sync." });
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not save the settings.") });
    } finally {
      setBusy(false);
    }
  };

  const clearLessons = async () => {
    if (!(await askConfirm({ title: "Forget what the AI check learned?", message: "The examples it learned from your approve / hide decisions are removed.", confirmLabel: "Forget them", danger: true }))) return;
    try {
      onSaved(await mediaFeedApi.clearLessons());
      onNotice({ type: "success", text: "AI examples cleared." });
    } catch (err) {
      onNotice({ type: "error", text: errorText(err, "Could not clear them.") });
    }
  };

  const history = useMemo(() => [...(settings.ai.history ?? [])].reverse(), [settings.ai.history]);
  const lessons = useMemo(() => [...(settings.ai.lessons ?? [])].reverse(), [settings.ai.lessons]);

  return (
    <div className="mt-3 grid gap-3 xl:grid-cols-2">
      <Section title="Finding and approval">
        <div className="space-y-2.5">
          <Toggle checked={form.enabled} onChange={(v) => set("enabled", v)} label="Find new items by themselves" hint="Off: nothing new is looked for; what is live stays live." />
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label className={LABEL}>Look every (hours)</label>
              <input type="number" min={1} max={168} value={form.intervalHours} onChange={(e) => set("intervalHours", Number(e.target.value))} className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Ignore items older than (days)</label>
              <input type="number" min={7} max={3650} value={form.maxAgeDays} onChange={(e) => set("maxAgeDays", Number(e.target.value))} className={INPUT} />
            </div>
          </div>
          <Toggle
            checked={form.autoPublishOfficial}
            onChange={(v) => set("autoPublishOfficial", v)}
            label="Put our own channels' new videos live without review"
            hint="Off (recommended): every new item waits for your approval."
          />
          <Toggle
            checked={form.autoPublishMentions}
            onChange={(v) => set("autoPublishMentions", v)}
            label="Put others' posts and news live without review"
            hint="Off (recommended): others' posts and news always wait for your approval."
          />
        </div>
      </Section>

      <Section title="Sources" note="Sources marked “key needed” start working once the key is added to the backend's .env and the server restarts.">
        <div className="space-y-2.5">
          {(Object.keys(SOURCE_LABELS) as (keyof MediaSources)[]).map((key) => {
            const meta = SOURCE_LABELS[key];
            const missing = meta.key ? !settings.keys[meta.key] : false;
            return (
              <Toggle
                key={key}
                checked={form.sources[key] !== false}
                onChange={(v) => set("sources", { ...form.sources, [key]: v })}
                label={`${meta.label}${missing ? " (key needed)" : ""}`}
                hint={meta.hint}
              />
            );
          })}
          <div>
            <label className={LABEL}>RSS feeds (one link per line)</label>
            <textarea rows={3} value={form.rssFeeds} onChange={(e) => set("rssFeeds", e.target.value)} placeholder="https://www.google.com/alerts/feeds/…" className={`${INPUT} h-auto py-2`} />
            <p className="mt-1 text-[11px] text-[#555]">
              Free news alerts: google.com/alerts → type our name in quotes → “Show options” → Deliver to: RSS feed → Create, then copy the RSS link here. Only items that name us are kept.
            </p>
          </div>
          <div className="rounded-[10px] border border-[#e3e7ee] p-3">
            <p className="text-[12.5px] font-semibold">Where items show on /media</p>
            <p className="mt-0.5 text-[11px] leading-[1.45] text-[#555]">
              One outlet name per line; a name matches anywhere in the outlet&apos;s name. A YouTube video from a TV list channel → TV &amp; Video (else Social Media &amp; Reels). A news report from a Business outlet → Business Media, from a Newspaper → Newspapers, any other → Digital News. Podcasts → Podcasts. Radio and any other change: Edit an item → Website section.
            </p>
            <div className="mt-2 grid gap-2.5 sm:grid-cols-3">
              {(
                [
                  ["tvOutlets", "TV channels"],
                  ["businessOutlets", "Business outlets"],
                  ["newspaperOutlets", "Newspapers"],
                ] as const
              ).map(([key, label]) => (
                <div key={key}>
                  <label className={LABEL}>{label}</label>
                  <textarea rows={6} value={form[key]} onChange={(e) => set(key, e.target.value)} className={`${INPUT} h-auto py-2`} />
                </div>
              ))}
            </div>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <div>
              <label className={LABEL}>Instagram account id (optional: found from the token)</label>
              <input value={form.instagramUserId} onChange={(e) => set("instagramUserId", e.target.value)} placeholder="1784…" className={INPUT} />
            </div>
            <div>
              <label className={LABEL}>Facebook page id (optional: found from the token)</label>
              <input value={form.facebookPageId} onChange={(e) => set("facebookPageId", e.target.value)} placeholder="1023…" className={INPUT} />
            </div>
          </div>
        </div>
      </Section>

      <ConnectGuide keys={settings.keys} />

      <Section title="YouTube channels" note="Their new videos are found by themselves. “Only when it names us”: for partner channels, a video is taken only when its title or description names Namo Gange Trust.">
        <div className="space-y-2">
          {form.youtubeChannels.map((c, i) => (
            <div key={i} className="grid gap-2 rounded-[8px] border border-[#e3e7ee] p-2 sm:grid-cols-[1fr_1.2fr_auto]">
              <input value={c.name} onChange={(e) => setChannel(i, { name: e.target.value })} placeholder="Channel name" className={INPUT} />
              <input value={c.channelId} onChange={(e) => setChannel(i, { channelId: e.target.value })} placeholder="UC… (channel id)" className={INPUT} />
              <button
                type="button"
                onClick={() => set("youtubeChannels", form.youtubeChannels.filter((_, j) => j !== i))}
                className={BTN_DANGER}
                aria-label="Remove channel"
              >
                <Trash2 className="size-[14px]" />
              </button>
              <div className="flex flex-wrap gap-x-4 gap-y-1 sm:col-span-3">
                <Toggle checked={c.enabled} onChange={(v) => setChannel(i, { enabled: v })} label="On" />
                <Toggle checked={c.official} onChange={(v) => setChannel(i, { official: v })} label="Our own (Official tab)" />
                <Toggle checked={c.onlyBrandMentions} onChange={(v) => setChannel(i, { onlyBrandMentions: v })} label="Only when it names us" />
              </div>
            </div>
          ))}
          <button
            type="button"
            disabled={form.youtubeChannels.length >= 20}
            onClick={() => set("youtubeChannels", [...form.youtubeChannels, { name: "", channelId: "", official: true, onlyBrandMentions: false, enabled: true }])}
            className={BTN_OUTLINE}
          >
            <Plus className="size-[14px]" /> Add channel
          </button>
        </div>
      </Section>

      <Section title="What to look for" note="One per line.">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <div>
            <label className={LABEL}>Our names (an item must name one)</label>
            <textarea rows={5} value={form.brandTerms} onChange={(e) => set("brandTerms", e.target.value)} className={`${INPUT} h-auto py-2`} />
          </div>
          <div>
            <label className={LABEL}>Searches (YouTube and news, max 6)</label>
            <textarea rows={5} value={form.searchQueries} onChange={(e) => set("searchQueries", e.target.value)} className={`${INPUT} h-auto py-2`} />
          </div>
          <div className="sm:col-span-2">
            <label className={LABEL}>Sister brand&apos;s names (only about them: skipped · names both of us: kept as a Collab for review)</label>
            <textarea rows={3} value={form.otherBrandTerms} onChange={(e) => set("otherBrandTerms", e.target.value)} className={`${INPUT} h-auto py-2`} />
          </div>
          <div>
            <label className={LABEL}>Skip items with these words</label>
            <textarea rows={4} value={form.blockedTerms} onChange={(e) => set("blockedTerms", e.target.value)} className={`${INPUT} h-auto py-2`} />
          </div>
          <div>
            <label className={LABEL}>Skip these sources / channels</label>
            <textarea rows={4} value={form.blockedSources} onChange={(e) => set("blockedSources", e.target.value)} className={`${INPUT} h-auto py-2`} />
          </div>
        </div>
      </Section>

      <Section
        title={`AI check (version ${settings.ai.version || 1})`}
        note={
          settings.keys.openai
            ? "Reads each new item from others and says whether it is really about us and its tone. Not about us: hidden. Negative: kept for review. It also learns from your approve / hide decisions."
            : "Needs OPENAI_API_KEY in the backend's .env. Without it, items are still found and wait for your review."
        }
      >
        <div className="space-y-2.5">
          <Toggle checked={form.aiEnabled} disabled={!settings.keys.openai} onChange={(v) => set("aiEnabled", v)} label="Use the AI check" />
          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className={LABEL}>Instructions</label>
              <button type="button" onClick={() => set("aiInstructions", settings.defaults.aiInstructions)} className="cursor-pointer text-[11.5px] font-semibold text-[#075b33] hover:underline">
                Use the built-in text
              </button>
            </div>
            <textarea rows={8} maxLength={4000} value={form.aiInstructions} onChange={(e) => set("aiInstructions", e.target.value)} className={`${INPUT} h-auto py-2 leading-[1.45]`} />
          </div>
          {history.length > 0 && (
            <details className="rounded-[8px] border border-[#e3e7ee] p-2">
              <summary className="cursor-pointer text-[12px] font-semibold">
                <History className="mr-1 inline size-3.5" /> Earlier versions ({history.length})
              </summary>
              <ul className="mt-2 space-y-1.5">
                {history.map((h) => (
                  <li key={`${h.version}-${h.savedAt}`} className="flex items-start justify-between gap-2 text-[11.5px]">
                    <span className="min-w-0">
                      <b>v{h.version}</b> · replaced {dateTime(h.savedAt)}
                      {h.savedBy ? ` by ${h.savedBy}` : ""}
                      <span className="block truncate text-[#555]">{h.instructions}</span>
                    </span>
                    <button type="button" onClick={() => set("aiInstructions", h.instructions)} className="shrink-0 cursor-pointer font-semibold text-[#075b33] hover:underline">
                      Restore
                    </button>
                  </li>
                ))}
              </ul>
            </details>
          )}
          <details className="rounded-[8px] border border-[#e3e7ee] p-2">
            <summary className="cursor-pointer text-[12px] font-semibold">Learned from your decisions ({lessons.length})</summary>
            {lessons.length ? (
              <>
                <ul className="mt-2 max-h-[200px] space-y-1 overflow-y-auto text-[11.5px]">
                  {lessons.map((l, i) => (
                    <li key={i}>
                      <Badge tone={l.decision === "show" ? "green" : "red"}>{l.decision === "show" ? "Approved" : "Hidden"}</Badge> {l.title}
                      {l.sourceName ? <span className="text-[#555]"> · {l.sourceName}</span> : null}
                    </li>
                  ))}
                </ul>
                <button type="button" onClick={clearLessons} className={`${BTN_DANGER} mt-2`}>
                  <Trash2 className="size-[14px]" /> Forget these
                </button>
              </>
            ) : (
              <p className="mt-1.5 text-[11.5px] text-[#555]">Nothing yet: approve or hide items others posted and they are remembered here.</p>
            )}
          </details>
        </div>
      </Section>

      <div className="sticky bottom-0 flex items-center justify-end gap-2 border-t border-[#e3e7ee] bg-[#fffefb] py-2.5 xl:col-span-2">
        {settings.updatedBy && (
          <span className="mr-auto text-[11.5px] text-[#555]">
            Last saved by {settings.updatedBy} · {dateTime(settings.updatedAt)}
          </span>
        )}
        <button type="button" disabled={busy} onClick={save} className={BTN_PRIMARY}>
          {busy ? <Loader2 className="size-[14px] animate-spin" /> : <Settings className="size-[14px]" />} Save settings
        </button>
      </div>
    </div>
  );
}

/* ───────────────────────── how to connect each source ───────────────────────── */

type GuideKey = keyof MediaSettings["keys"] | "none" | "manual";

const GUIDES: { name: string; cost: string; key: GuideKey; what: string; steps: ReactNode[] }[] = [
  {
    name: "YouTube (our channel + search)",
    cost: "Free · works now",
    key: "none",
    what: "Every new video and Short of our channel, and others' videos that name us.",
    steps: [
      "Nothing to do. Optional, for steadier search: console.cloud.google.com → new project → APIs & Services → enable “YouTube Data API v3” → Credentials → Create API key.",
      <>Put it in the backend&apos;s <code>.env</code> as <code>YOUTUBE_API_KEY=…</code> and restart the server (free: 10,000 units a day).</>,
    ],
  },
  {
    name: "News (Google News + Bing News)",
    cost: "Free · works now",
    key: "none",
    what: "News reports in English and Hindi that name us, with the outlet's picture.",
    steps: ["Nothing to do. Add an outlet that is not about us to “Skip these sources”."],
  },
  {
    name: "Instagram + Facebook (our accounts)",
    cost: "Free (Meta Graph API)",
    key: "meta",
    what: "Every post and reel of our Instagram account and our Facebook page, with likes and comments, as Official. Others' posts about us: add them by link (Meta lets no one search them).",
    steps: [
      "Instagram must be a Professional (Business or Creator) account linked to our Facebook page: Instagram app → Settings → Account type and tools → Switch to professional; then Facebook page → Settings → Linked accounts → Instagram → Connect.",
      "developers.facebook.com (log in as an admin of our page) → My Apps → Create app → “Other” → type “Business” → name it “Namo Gange Trust Media Feed”. Use a new app: do not change any other app (or its Live / Development mode).",
      <>Tools → Graph API Explorer → choose that app → “User token” → add <code>pages_show_list</code>, <code>pages_read_engagement</code>, <code>instagram_basic</code>, <code>business_management</code> → Generate Access Token → allow our page and Instagram account.</>,
      <>Tools → Access Token Debugger → paste the token → “Extend Access Token” → copy the long-lived token (it lasts 60 days; the page token made from it never expires).</>,
      <>Back in Graph API Explorer, paste the long-lived token and run <code>me/accounts</code>: copy our page&apos;s <code>access_token</code>. That is the page token.</>,
      <>Backend <code>.env</code>: <code>META_ACCESS_TOKEN=…</code> (the page token), restart the server, then “Check connections” above. The page and Instagram ids are found by themselves.</>,
    ],
  },
  {
    name: "Reddit",
    cost: "Free",
    key: "reddit",
    what: "Community discussions on Reddit that name us (read-only search: it never posts).",
    steps: [
      "Log in to Reddit with our account → reddit.com/prefs/apps → “create another app…” → name “Namo Gange media feed”, choose “script”, redirect uri configured in the app → create app.",
      "If Reddit shows a form to request API access first: fill it (use: read-only search of public posts that mention our organisation, non-commercial, a few requests a day), wait for approval, then create the app.",
      <>The short code under the app&apos;s name is the client id; “secret” is the secret. Backend <code>.env</code>: <code>REDDIT_CLIENT_ID=…</code>, <code>REDDIT_CLIENT_SECRET=…</code>, <code>REDDIT_USERNAME=…</code> (our Reddit username), then restart and “Check connections”.</>,
    ],
  },
  {
    name: "X (Twitter)",
    cost: "Free, by link",
    key: "manual",
    what: "X does not let anyone read posts for free, so X posts are added by link. Posts from our own X account show as Official.",
    steps: [
      "Paste the post link (x.com/…/status/…) in the link box at the top of “Items” and click Add: its text and account fill in by themselves. Our own accounts show as Official.",
      "For a picture and likes / replies / reposts, use “Add with full details” instead: it takes under a minute.",
    ],
  },
  {
    name: "Print newspaper clippings, others' Instagram / Facebook / LinkedIn posts, reels on our website",
    cost: "No platform lets other sites read these",
    key: "manual",
    what: "Search engines and AI cannot see Instagram, Facebook or LinkedIn posts (they are behind a login), and printed papers have no feed.",
    steps: [
      "Use “Add with full details”: paste the link, upload the picture, write the title and numbers. It shows on the website exactly like the others.",
      "No link at all (a print clipping, a TV / radio clip, a WhatsApp forward): leave the link empty, upload its photo, write the title and the paper's / channel's name, and pick the Website section (Newspapers, TV & Video, Radio…). The card opens the photo.",
      "Any other site or app (Threads, ShareChat, Moj, Koo, a blog…): paste its link; platform “Other”.",
    ],
  },
];

function ConnectGuide({ keys }: { keys: MediaSettings["keys"] }) {
  const [check, setCheck] = useState<MediaConnections | null>(null);
  const [checking, setChecking] = useState(false);
  const [checkError, setCheckError] = useState("");
  const runCheck = async () => {
    setChecking(true);
    setCheckError("");
    try {
      setCheck(await mediaFeedApi.connections());
    } catch (err) {
      setCheckError(errorText(err, "Could not check the connections."));
    } finally {
      setChecking(false);
    }
  };
  return (
    <Section title="Connect every platform" note="What comes by itself, what it costs, and the steps to switch each one on. Keys go in the backend's .env (never here), then restart the server.">
      <div className="mb-2.5 rounded-[8px] border border-[#e3e7ee] p-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" disabled={checking} onClick={runCheck} className={BTN_OUTLINE}>
            {checking ? <Loader2 className="size-[14px] animate-spin" /> : <RefreshCw className="size-[14px]" />} Check connections
          </button>
          <span className="text-[11px] text-[#555]">Tries the Instagram / Facebook and Reddit keys now (after adding a key, restart the server first).</span>
        </div>
        {checkError && <p className="mt-1.5 text-[11.5px] text-[#b42318]">{checkError}</p>}
        {check && (
          <ul className="mt-1.5 space-y-1 text-[11.5px] leading-[1.45]">
            {(
              [
                ["Instagram + Facebook", check.meta],
                ["Reddit", check.reddit],
              ] as const
            ).map(([name, c]) => (
              <li key={name} className="flex flex-wrap items-start gap-1.5">
                <Badge tone={c.ok ? "green" : "amber"}>{c.ok ? "OK" : "Not yet"}</Badge>
                <span className="font-semibold">{name}:</span>
                <span className={c.ok ? "text-[#111]" : "text-[#7a4b00]"}>{c.message}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="space-y-2">
        {GUIDES.map((g) => {
          const ready = g.key === "none" || (g.key !== "manual" && keys[g.key]);
          const status = g.key === "manual" ? "Add by hand" : ready ? "Connected" : "Not connected";
          return (
            <details key={g.name} className="rounded-[8px] border border-[#e3e7ee] p-2.5" open={!ready && g.key !== "manual"}>
              <summary className="flex cursor-pointer flex-wrap items-center gap-2 text-[12.5px] font-semibold">
                {g.name}
                <Badge tone={g.key === "manual" ? "grey" : ready ? "green" : "amber"}>{status}</Badge>
                <span className="text-[11px] font-normal text-[#555]">{g.cost}</span>
              </summary>
              <p className="mt-1.5 text-[11.5px] text-[#333]">{g.what}</p>
              <ol className="mt-1.5 list-decimal space-y-1 pl-5 text-[11.5px] leading-[1.45] text-[#111] [&_code]:rounded [&_code]:bg-[#f1f3f6] [&_code]:px-1">
                {g.steps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </details>
          );
        })}
      </div>
    </Section>
  );
}

/* ───────────────────────── history ───────────────────────── */

/** A run's source keys ("youtube-channel", …) → names */
const SOURCE_NAMES: Record<string, string> = {
  "youtube-channel": "Our YouTube channels",
  "youtube-search": "YouTube search",
  "google-news": "Google News",
  "bing-news": "Bing News",
  instagram: "Instagram",
  facebook: "Facebook",
  reddit: "Reddit",
  podcasts: "Podcasts",
  rss: "RSS feeds",
};

/** X was a source once (X does not let anyone read posts for free): old runs still list it */
const RETIRED_SOURCES = new Set(["x"]);

function RunsView({ runs }: { runs: MediaSyncRun[] }) {
  const list = [...runs].reverse();
  if (!list.length) return <div className={`${CARD} mt-3 px-4 py-10 text-center text-[13px] text-[#333]`}>No sync has run yet.</div>;
  return (
    <div className="mt-3 space-y-2">
      {list.map((run) => (
        <section key={run.startedAt} className={`${CARD} p-3`}>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]">
            <Badge tone={run.ok ? "green" : "red"}>{run.ok ? "OK" : "Problem"}</Badge>
            <b>{dateTime(run.startedAt)}</b>
            <span className="text-[#555]">{run.trigger === "admin" ? "started by an admin" : run.trigger === "startup" ? "at server start" : "scheduled"}</span>
            <span>{run.added} new</span>
            <span>{run.updated} updated</span>
            <span>{run.review} for review</span>
            <span>{run.published} live</span>
            {run.links && (
              <span className="text-[#555]">
                links: {run.links.checked} checked, {run.links.gone} gone, {run.links.archived} archived{run.links.copied ? `, ${run.links.copied} copied` : ""}
              </span>
            )}
          </div>
          {run.error && <p className="mt-1 text-[12px] text-[#b42318]">{run.error}</p>}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {run.sources
              .filter((s) => !s.skipped && !RETIRED_SOURCES.has(s.key))
              .map((s) => (
                <span
                  key={s.key}
                  title={s.error || ""}
                  className={`rounded-[6px] border px-2 py-1 text-[11px] ${s.ok ? "border-[#e3e7ee] text-[#111]" : "border-[#f2c9c9] text-[#b42318]"}`}
                >
                  {SOURCE_NAMES[s.key] ?? s.key}: {s.ok ? `${s.found} found, ${s.added} new` : s.error ?? "failed"}
                </span>
              ))}
          </div>
          {/* sources that need a key or a link first: one quiet line (how to connect each: Settings › Connect every platform) */}
          {run.sources.some((s) => s.skipped && !RETIRED_SOURCES.has(s.key)) && (
            <p className="mt-1.5 text-[11px] text-[#555]">
              Not connected yet (Settings › Connect every platform):{" "}
              {run.sources
                .filter((s) => s.skipped && !RETIRED_SOURCES.has(s.key))
                .map((s) => (
                  <span key={s.key} title={s.skipped} className="mr-1.5 underline decoration-dotted underline-offset-2">
                    {SOURCE_NAMES[s.key] ?? s.key}
                  </span>
                ))}
            </p>
          )}
        </section>
      ))}
    </div>
  );
}
