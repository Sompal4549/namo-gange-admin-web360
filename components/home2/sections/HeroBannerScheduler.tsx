"use client";

import { useEffect, useState } from "react";
import { CalendarRange, ChevronRight, ImagePlus, Plus, Ruler, Trash2 } from "lucide-react";
import Swal from "sweetalert2";
import { Toggle } from "@/components/pages-cms/fields";
import { ImageUploadField } from "../common";
import {
  findOverlaps,
  formatIst,
  getScheduleWarning,
  getScheduleWindow,
  getSlideStatus,
  isSlideActiveAt,
  nowIstInputValue,
  parseIstDateTimeLocal,
  validateSchedule,
} from "@/lib/heroSchedule";

/** One extra hero banner; times are IST. Saved as sections.hero.banners. */
export interface HeroBanner {
  image: string;
  /** Optional portrait picture for phones / tablets; empty = the main image everywhere */
  mobileImage?: string;
  imageAlt: string;
  showContent: boolean;
  /** false = the stats strip (24×7 Assistance, …) is hidden while this banner shows */
  showStats?: boolean;
  isScheduled: boolean;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
}

export const blankHeroBanner = (): HeroBanner => ({
  image: "",
  mobileImage: "",
  imageAlt: "",
  showContent: true,
  showStats: true,
  isScheduled: true,
  startDate: "",
  startTime: "",
  endDate: "",
  endTime: "",
});

/** The banner size the website hero is built for (same as the current default banner). */
export const HERO_BANNER_SIZE = { width: 2174, height: 1042 };
/** Optional phone / tablet version (portrait, 9 : 16) */
export const HERO_MOBILE_BANNER_SIZE = { width: 1080, height: 1920 };

/** Message to stop the save with, or null (missing image / end before start). */
export function validateHeroBanners(banners: HeroBanner[] | undefined): string | null {
  for (const [i, banner] of (banners ?? []).entries()) {
    if (!banner.image?.trim()) return `Hero Banner ${i + 1} has no image. Upload one or remove the banner.`;
    const problem = validateSchedule(banner as unknown as Record<string, unknown>);
    if (problem) return `Hero Banner ${i + 1}: ${problem}`;
  }
  return null;
}

const STATUS_TONE: Record<string, string> = {
  live: "border-emerald-200 bg-emerald-50 text-emerald-700",
  scheduled: "border-blue-200 bg-blue-50 text-blue-700",
  expired: "border-slate-200 bg-slate-100 text-slate-500",
  always: "border-emerald-200 bg-emerald-50 text-emerald-700",
};

const STATUS_TEXT: Record<string, string> = {
  live: "Showing now",
  scheduled: "Waiting to start",
  expired: "Finished (hidden)",
  always: "Showing now",
};

const inputClass =
  "h-[32px] w-full rounded border border-[#cbd5e1] bg-white px-2 text-[11px] font-medium text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none";

const asRecord = (b: HeroBanner) => b as unknown as Record<string, unknown>;

export function HeroBannerScheduler({
  banners,
  onChange,
  defaultImage,
}: {
  banners: HeroBanner[];
  onChange: (banners: HeroBanner[]) => void;
  /** The default banner (backgroundImage), shown when no banner here is live */
  defaultImage?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [overviewOpen, setOverviewOpen] = useState(true);
  // This editor mounts only after the page's content has loaded in the browser, so reading the clock here is safe
  const [previewAt, setPreviewAt] = useState(() => nowIstInputValue());
  const [now, setNow] = useState(() => Date.now());

  // Statuses ("Showing now", "Finished") stay current while the editor is open
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const update = (index: number, patch: Partial<HeroBanner>) =>
    onChange(banners.map((b, i) => (i === index ? { ...b, ...patch } : b)));

  const add = () => {
    onChange([...banners, blankHeroBanner()]);
    setOpenIndex(banners.length);
  };

  const remove = (index: number) => {
    onChange(banners.filter((_, i) => i !== index));
    setOpenIndex(null);
  };

  const move = (index: number, dir: -1 | 1) => {
    const to = index + dir;
    if (to < 0 || to >= banners.length) return;
    const next = [...banners];
    [next[index], next[to]] = [next[to], next[index]];
    onChange(next);
    setOpenIndex(to);
  };

  const overlaps = findOverlaps(banners.map(asRecord), now);
  const expiredIndexes = banners
    .map((b, i) => (getSlideStatus(asRecord(b), now).kind === "expired" ? i : -1))
    .filter((i) => i >= 0);

  const deleteExpired = async () => {
    const result = await Swal.fire({
      title: `Delete ${expiredIndexes.length} finished banner(s)?`,
      text: "They are removed from this list; click Update Page to save.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Delete",
      confirmButtonColor: "#dc2626",
    });
    if (!result.isConfirmed) return;
    onChange(banners.filter((_, i) => !expiredIndexes.includes(i)));
    setOpenIndex(null);
  };

  const previewMs = parseIstDateTimeLocal(previewAt) ?? now;
  const liveAtPreview = banners
    .map((banner, index) => ({ banner, index }))
    .filter(({ banner }) => banner.image && isSlideActiveAt(asRecord(banner), previewMs))
    // Same order as the website: live scheduled banners first, then the normal ones
    .sort((a, b) => Number(b.banner.isScheduled) - Number(a.banner.isScheduled));
  const scheduledCount = banners.filter((b) => getScheduleWindow(asRecord(b))).length;
  // Is any banner on the website right now? Then the Default Banner is waiting.
  const anyLiveNow = banners.some((b) => b.image && isSlideActiveAt(asRecord(b), now));
  const alwaysOnCount = banners.filter((b) => b.image && !getScheduleWindow(asRecord(b))).length;

  return (
    <div className="flex flex-col gap-3 rounded border border-[#e2e8f0] bg-white p-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span className="text-[12px] font-bold text-[#1e293b]">Hero Banners &amp; Scheduling</span>
          <p className="text-[10px] text-[#64748b]">
            Festival / campaign banners. A scheduled banner shows only between its start and end (IST); when no banner is
            live, the website shows the Default Banner above.
          </p>
        </div>
        <button
          type="button"
          onClick={add}
          className="flex shrink-0 items-center gap-1 rounded bg-[#0b2a6b] px-2.5 py-1 text-[10.5px] font-semibold text-white transition hover:bg-[#071d4d]"
        >
          <Plus className="h-3 w-3" />
          <span>Add Banner</span>
        </button>
      </div>

      {/* Banner size guide for the social media / design team */}
      <div className="flex gap-2 rounded border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] leading-[1.5] text-amber-900">
        <Ruler className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <div className="flex flex-col gap-0.5">
          <span>
            <b>Banner size: {HERO_BANNER_SIZE.width} × {HERO_BANNER_SIZE.height} px</b> (landscape), WebP or JPG, under 500 KB —
            same as the current banner. A smaller file (e.g. 1200 px wide) looks soft on large screens.
          </span>
          <span>
            • Keep logos and text between <b>10% and 90% of the width</b> and in the <b>top 70%</b> of the height — the stats
            strip covers the band between about 70% and 95% of the height on laptops and desktops (or turn &quot;Show Stats
            Strip&quot; off for that banner).
          </span>
          <span>
            • With &quot;Show Heading, Text &amp; Buttons&quot; on, keep the <b>left 55%</b> plain (the heading and buttons sit there).
          </span>
          <span>
            • Phones show only the <b>middle ~30%</b> of the width. For a banner whose text must read on phones, also upload the
            optional <b>Mobile Banner: {HERO_MOBILE_BANNER_SIZE.width} × {HERO_MOBILE_BANNER_SIZE.height} px</b> (portrait) with
            its text in the <b>top half</b>.
          </span>
        </div>
      </div>

      {banners.length > 0 && (
        <div className="overflow-hidden rounded-[6px] border border-[#e2e8f0]">
          <button
            type="button"
            onClick={() => setOverviewOpen((v) => !v)}
            className="flex w-full items-center justify-between bg-[#f8fafc] px-3 py-2 text-left transition hover:bg-[#f1f5f9]"
          >
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#0b2a6b]">
              <ChevronRight className={`h-3.5 w-3.5 text-[#64748b] transition-transform ${overviewOpen ? "rotate-90" : ""}`} />
              <CalendarRange className="h-3.5 w-3.5" />
              Banners Overview — Default + {scheduledCount} Scheduled{banners.length - scheduledCount > 0 ? `, ${banners.length - scheduledCount} Always On` : ""}
            </span>
            <span className="text-[9px] font-medium text-[#64748b]">All times IST</span>
          </button>

          {overviewOpen && (
            <div className="flex flex-col gap-2.5 p-3">
              <div className="overflow-x-auto rounded-[6px] border border-[#e2e8f0]">
                <table className="w-full min-w-[600px] border-collapse text-left">
                  <thead className="bg-[#f8fafc]">
                    <tr className="text-[9.5px] font-bold uppercase tracking-wide text-[#64748b]">
                      <th className="px-2 py-1.5">#</th>
                      <th className="px-2 py-1.5">Image</th>
                      <th className="px-2 py-1.5">Type</th>
                      <th className="px-2 py-1.5">Text</th>
                      <th className="px-2 py-1.5">Stats Strip</th>
                      <th className="px-2 py-1.5">Starts</th>
                      <th className="px-2 py-1.5">Ends</th>
                      <th className="px-2 py-1.5">On Website Now?</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* The default banner: never removed, on the website whenever no banner below is live */}
                    <tr className="border-t border-[#f1f5f9] bg-[#fffbeb] text-[10.5px] text-[#1e293b]">
                      <td className="px-2 py-1 font-semibold text-[#64748b]">—</td>
                      <td className="px-2 py-1">
                        {defaultImage ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={defaultImage} alt="" className="h-[30px] w-[62px] rounded-[3px] border border-[#e2e8f0] object-cover" />
                        ) : (
                          <span className="text-[9px] italic text-[#64748b]">Built-in</span>
                        )}
                      </td>
                      <td className="px-2 py-1 font-semibold text-amber-800">Default Banner</td>
                      <td className="whitespace-nowrap px-2 py-1 font-semibold text-[#334155]">Text + Buttons</td>
                      <td className="whitespace-nowrap px-2 py-1 font-semibold text-[#334155]">Shown</td>
                      <td className="whitespace-nowrap px-2 py-1" colSpan={2}>
                        When no banner below is live
                      </td>
                      <td className="px-2 py-1">
                        <span
                          className={`whitespace-nowrap rounded-full border px-[7px] py-px text-[9px] font-bold ${
                            anyLiveNow ? STATUS_TONE.scheduled : STATUS_TONE.live
                          }`}
                        >
                          {anyLiveNow ? "Waiting (Another Banner Is Live)" : "Showing now"}
                        </span>
                      </td>
                    </tr>
                    {banners.map((banner, index) => {
                      const win = getScheduleWindow(asRecord(banner));
                      const status = getSlideStatus(asRecord(banner), now);
                      return (
                        <tr
                          key={index}
                          onClick={() => setOpenIndex(index)}
                          title="Click to edit this banner"
                          className={`cursor-pointer border-t border-[#f1f5f9] text-[10.5px] text-[#1e293b] hover:bg-[#f8fafc] ${
                            status.kind === "expired" ? "opacity-60" : ""
                          }`}
                        >
                          <td className="px-2 py-1 font-semibold text-[#64748b]">{index + 1}</td>
                          <td className="px-2 py-1">
                            {banner.image ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={banner.image} alt="" className="h-[30px] w-[62px] rounded-[3px] border border-[#e2e8f0] object-cover" />
                            ) : (
                              <span className="text-[9px] italic text-[#dc2626]">No image</span>
                            )}
                          </td>
                          <td className="px-2 py-1 font-semibold">
                            {win ? <span className="text-blue-700">Scheduled</span> : <span className="text-emerald-700">Always On</span>}
                          </td>
                          <td className="whitespace-nowrap px-2 py-1 font-semibold text-[#334155]">
                            {banner.showContent ? "Text + Buttons" : "Image Only"}
                          </td>
                          <td className="whitespace-nowrap px-2 py-1 font-semibold text-[#334155]">
                            {banner.showStats !== false ? "Shown" : "Hidden"}
                          </td>
                          <td className="whitespace-nowrap px-2 py-1">{win ? (win.start !== null ? formatIst(win.start) : "Immediately") : "—"}</td>
                          <td className="whitespace-nowrap px-2 py-1">{win ? (win.end !== null ? formatIst(win.end) : "No End") : "—"}</td>
                          <td className="px-2 py-1">
                            <span className={`whitespace-nowrap rounded-full border px-[7px] py-px text-[9px] font-bold ${STATUS_TONE[status.kind]}`}>
                              {STATUS_TEXT[status.kind]}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* What the website shows at any date / time */}
              <div className="flex flex-col gap-1.5 rounded-[6px] border border-[#e2e8f0] bg-[#f8fafc] p-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-bold text-[#1e293b]">Check Another Date / Time (IST):</span>
                  <input
                    type="datetime-local"
                    value={previewAt}
                    onChange={(e) => setPreviewAt(e.target.value)}
                    className="h-[28px] rounded border border-[#cbd5e1] bg-white px-1.5 text-[11px] font-medium text-[#1e293b] focus:border-[#0b2a6b] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setPreviewAt(nowIstInputValue())}
                    className="h-[28px] rounded border border-[#cbd5e1] bg-white px-2 text-[10px] font-semibold text-[#334155] hover:bg-[#f1f5f9]"
                  >
                    Now
                  </button>
                </div>
                <p className="text-[10px] text-[#475569]">
                  {liveAtPreview.length === 0
                    ? "No banner is live at this time — the website shows the Default Banner."
                    : `The website shows ${liveAtPreview.length} banner(s)${liveAtPreview.length > 1 ? `, rotating every 6 seconds` : ""}: ${liveAtPreview
                        .map(({ index }) => `#${index + 1}`)
                        .join("  •  ")}`}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {alwaysOnCount > 0 && (
        <p className="rounded-[6px] border border-amber-200 bg-amber-50 px-2.5 py-1.5 text-[10px] font-medium text-amber-800">
          ⚠ {alwaysOnCount} banner{alwaysOnCount > 1 ? "s are" : " is"} set to Always On (schedule off), so the Default Banner will not
          show on the website until you remove {alwaysOnCount > 1 ? "them" : "it"} or turn its schedule on. The Default Banner itself
          is not deleted.
        </p>
      )}

      {expiredIndexes.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[6px] border border-slate-200 bg-slate-50 px-2.5 py-1.5">
          <span className="text-[10px] font-medium text-slate-600">
            {expiredIndexes.length} finished banner{expiredIndexes.length > 1 ? "s" : ""} (not shown on the website)
          </span>
          <button type="button" onClick={deleteExpired} className="flex items-center gap-1 text-[10px] font-semibold text-[#dc2626] hover:underline">
            <Trash2 className="h-[11px] w-[11px]" />
            Delete Finished
          </button>
        </div>
      )}

      {banners.length === 0 && (
        <div className="flex items-center gap-2 rounded border border-dashed border-[#cbd5e1] px-3 py-3 text-[10.5px] text-[#64748b]">
          <ImagePlus className="h-4 w-4" />
          No extra banners — the website shows only the Default Banner
          {defaultImage ? "" : " (built-in picture)"}. Click Add Banner to schedule one.
        </div>
      )}

      <div className="flex flex-col gap-2.5">
        {banners.map((banner, index) => {
          const status = getSlideStatus(asRecord(banner), now);
          const isOpen = openIndex === index;
          const blocking = validateSchedule(asRecord(banner));
          const warning = getScheduleWarning(asRecord(banner), now);
          const overlapWith = overlaps.get(index) ?? [];
          return (
            <div key={index} className="overflow-hidden rounded-[6px] border border-[#e2e8f0] bg-white">
              <div
                onClick={() => setOpenIndex(isOpen ? null : index)}
                className="flex cursor-pointer items-center justify-between border-b border-[#f1f5f9] bg-[#f8fafc] px-3 py-2 transition hover:bg-[#f1f5f9]"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <ChevronRight className={`h-3.5 w-3.5 shrink-0 text-[#64748b] transition-transform ${isOpen ? "rotate-90 text-[#0b2a6b]" : ""}`} />
                  <span className="text-[11px] font-bold text-[#0b2a6b]">Hero Banner #{index + 1}</span>
                  <span className={`truncate rounded-full border px-[7px] py-px text-[8.5px] font-bold ${STATUS_TONE[status.kind]}`}>{status.label}</span>
                  {!banner.image && <span className="text-[9px] font-semibold text-[#dc2626]">Image missing</span>}
                </div>
                <div className="flex shrink-0 items-center gap-2.5" onClick={(e) => e.stopPropagation()}>
                  <button type="button" onClick={() => move(index, -1)} disabled={index === 0} className="text-[10px] font-semibold text-[#475569] hover:underline disabled:opacity-30" title="Move up">
                    ↑
                  </button>
                  <button type="button" onClick={() => move(index, 1)} disabled={index === banners.length - 1} className="text-[10px] font-semibold text-[#475569] hover:underline disabled:opacity-30" title="Move down">
                    ↓
                  </button>
                  <button type="button" onClick={() => remove(index)} className="flex items-center gap-[3px] text-[9.5px] font-semibold text-[#dc2626] hover:underline">
                    <Trash2 className="h-[11px] w-[11px]" />
                    Remove
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="flex flex-col gap-3 p-3">
                  <ImageUploadField
                    label={`Banner Image (${HERO_BANNER_SIZE.width} × ${HERO_BANNER_SIZE.height} px)`}
                    value={banner.image}
                    onChange={(url) => update(index, { image: url })}
                    altValue={banner.imageAlt}
                    onAltChange={(alt) => update(index, { imageAlt: alt })}
                    folder="namo-gange/home/banners"
                  />

                  <ImageUploadField
                    label={`Mobile Banner — Optional (${HERO_MOBILE_BANNER_SIZE.width} × ${HERO_MOBILE_BANNER_SIZE.height} px, phones & tablets)`}
                    value={banner.mobileImage || ""}
                    onChange={(url) => update(index, { mobileImage: url })}
                    placeholder="Empty = the banner image above is used on phones too"
                    folder="namo-gange/home/banners"
                  />

                  <div className="flex items-center justify-between rounded-[6px] border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2">
                    <div className="flex flex-col">
                      <span className="text-[11.5px] font-semibold text-[#1e293b]">Show Heading, Text &amp; Buttons</span>
                      <span className="text-[9.5px] font-medium text-[#64748b]">
                        Turn off for banners that already have their own text — only the image (and the stats strip) will show.
                      </span>
                    </div>
                    <Toggle checked={banner.showContent} onChange={(val) => update(index, { showContent: val })} />
                  </div>

                  <div className="flex items-center justify-between rounded-[6px] border border-[#e2e8f0] bg-[#f8fafc] px-3 py-2">
                    <div className="flex flex-col">
                      <span className="text-[11.5px] font-semibold text-[#1e293b]">Show Stats Strip</span>
                      <span className="text-[9.5px] font-medium text-[#64748b]">
                        The 24×7 Assistance / Across Select Cities / … strip at the bottom of the banner. Turn off so the whole banner
                        is seen (nothing covers its lower part).
                      </span>
                    </div>
                    <Toggle checked={banner.showStats !== false} onChange={(val) => update(index, { showStats: val })} />
                  </div>

                  <div className="overflow-hidden rounded-[6px] border border-[#e2e8f0]">
                    <div className="flex items-center justify-between border-b border-[#e2e8f0] bg-[#f8fafc] px-3 py-2">
                      <div className="flex flex-col">
                        <span className="text-[11.5px] font-semibold text-[#1e293b]">Schedule Banner</span>
                        <span className="text-[9.5px] font-medium text-[#64748b]">
                          On = shows only between the start and end below; afterwards the Default Banner comes back by itself. Off =
                          Always On.
                        </span>
                      </div>
                      <Toggle checked={banner.isScheduled} onChange={(val) => update(index, { isScheduled: val })} />
                    </div>

                    {banner.isScheduled && (
                      <div className="p-2.5">
                        <p className="mb-1.5 text-[9.5px] font-medium text-[#64748b]">
                          India Standard Time (IST). The banner appears and disappears on the website at exactly these times. Empty
                          start = from now; empty end time = till the end of that day.
                        </p>
                        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold text-[#475569]">Start Date</span>
                            <input type="date" value={banner.startDate} onChange={(e) => update(index, { startDate: e.target.value })} className={inputClass} />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold text-[#475569]">Start Time (IST)</span>
                            <input type="time" value={banner.startTime} onChange={(e) => update(index, { startTime: e.target.value })} className={inputClass} />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold text-[#475569]">End Date</span>
                            <input type="date" value={banner.endDate} onChange={(e) => update(index, { endDate: e.target.value })} className={inputClass} />
                          </label>
                          <label className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold text-[#475569]">End Time (IST)</span>
                            <input type="time" value={banner.endTime} onChange={(e) => update(index, { endTime: e.target.value })} className={inputClass} />
                          </label>
                        </div>

                        <div className="mt-2 flex flex-col gap-1">
                          {blocking && (
                            <p className="rounded border border-red-200 bg-red-50 px-2 py-1 text-[10px] font-semibold text-red-700">
                              ⛔ {blocking} Fix this before saving.
                            </p>
                          )}
                          {warning && (
                            <p className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-medium text-amber-800">⚠ {warning}</p>
                          )}
                          {overlapWith.length > 0 && (
                            <p className="rounded border border-amber-200 bg-amber-50 px-2 py-1 text-[10px] font-medium text-amber-800">
                              ⚠ This banner&apos;s time overlaps with Banner {overlapWith.map((n) => n + 1).join(", ")} — both will rotate on the website
                              during the overlap.
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
