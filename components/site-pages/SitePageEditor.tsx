"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import type { CmsPage } from "@/lib/cmsPages";
import type { CmsRecord } from "@/lib/cmsJson";
import { sitePagesApi, SitePage, SitePageKey, SiteSectionMeta } from "@/lib/sitePagesApi";
import CmsPageEditorShell from "@/components/cms-home/CmsPageEditorShell";
import { errorMessage, showError } from "@/components/cms-home/shared";

/* Pages & CMS → any website page other than Home (and the site-wide header / footer details), in
   the same layout as the Home editor. The backend sends the page's section list with its content,
   so one editor serves every page: each section is its text fields plus at most one flat `items`
   list, which is exactly what the shared section editor (components/pages-cms) renders. */

const draftKey = (page: SitePageKey, section: string) => `${page}-${section}`;

/** Rich text fields saved before they were rich (or the website defaults): "\n" breaks and **bold** become HTML */
function toEditorHtml(value: unknown): string {
  const text = typeof value === "string" ? value : "";
  if (!text || /<\/?[a-z][^>]*>/i.test(text)) return text;
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\r?\n/g, "<br>");
}

/** A required field counts as filled when it has visible text (an empty rich text editor still holds markup) */
const filled = (field: { rich?: boolean }, value: unknown) =>
  field.rich ? cleanEditorHtml(value) !== "" : String(value ?? "").trim() !== "";

/** An editor left empty still holds markup like "<p><br></p>": save it as empty */
function cleanEditorHtml(value: unknown): string {
  const html = typeof value === "string" ? value.trim() : "";
  const visible = html.replace(/<[^>]*>/g, "").replace(/&nbsp;/gi, " ").trim();
  return visible ? html : "";
}

/** One accordion entry per backend section. Keys are prefixed so the shared editor's special cases
 *  for other templates' section keys (hero, footer, topbar …) never apply here. */
// The editor keeps a section's own label, id, on/off state and list in `name`, `key`, `enabled` and `items`. A section
// field with one of those keys (e.g. a contact person's `name`) is kept in the draft as `<key>Field` instead, so it
// never replaces the section's title in the editor (and keeps its own input).
const RESERVED_DRAFT_KEYS = new Set(["name", "key", "enabled", "items", "_id"]);
const draftField = (key: string) => (RESERVED_DRAFT_KEYS.has(key) ? `${key}Field` : key);

function toDrafts(page: SitePageKey, sections: Record<string, CmsRecord>, meta: SiteSectionMeta[]): CmsRecord[] {
  return meta.map((def) => {
    const backend = sections[def.key] ?? {};
    const draft: CmsRecord = { key: draftKey(page, def.key), name: def.name, enabled: backend.isActive !== false };
    for (const field of def.fields) {
      draft[draftField(field.key)] = field.rich ? toEditorHtml(backend[field.key]) : (backend[field.key] ?? "");
    }
    if (def.items) {
      const items = Array.isArray(backend.items) ? (backend.items as CmsRecord[]) : [];
      // Every item shows all its fields in definition order, even ones saved before a field was added
      draft.items = items.map((item) =>
        Object.fromEntries(def.items!.fields.map((f) => [f.key, f.rich ? toEditorHtml(item[f.key]) : (item[f.key] ?? "")])),
      );
    }
    return draft;
  });
}

/** The section exactly as the backend expects it */
function fromDraft(draft: CmsRecord, def: SiteSectionMeta): CmsRecord {
  const clean = (value: unknown) => (typeof value === "string" ? value.trim() : String(value ?? ""));
  const data: CmsRecord = { isActive: draft.enabled !== false };
  for (const field of def.fields) {
    const value = draft[draftField(field.key)];
    data[field.key] = field.rich ? cleanEditorHtml(value) : clean(value);
  }
  if (def.items) {
    const items = Array.isArray(draft.items) ? (draft.items as CmsRecord[]) : [];
    data.items = items.map((item) =>
      Object.fromEntries(def.items!.fields.map((f) => [f.key, f.rich ? cleanEditorHtml(item[f.key]) : clean(item[f.key])])),
    );
  }
  return data;
}

interface Props {
  pageKey: SitePageKey;
  /** The Pages & CMS row being edited */
  cmsPage: CmsPage;
}

export default function SitePageEditor({ pageKey, cmsPage }: Props) {
  const [page, setPage] = useState<SitePage | null>(null);
  const [loadError, setLoadError] = useState("");
  const [sectionsDraft, setSectionsDraft] = useState<CmsRecord[]>([]);

  const meta = useMemo(() => page?.definition.sections ?? [], [page]);
  const sectionDef = useCallback(
    (draft: CmsRecord) => meta.find((def) => draftKey(pageKey, def.key) === draft.key),
    [meta, pageKey],
  );

  const loadAll = useCallback(async () => {
    const data = await sitePagesApi.getPage(pageKey);
    setPage(data);
    setSectionsDraft(toDrafts(pageKey, data.sections, data.definition.sections));
  }, [pageKey]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch
    loadAll().catch((err) => setLoadError(errorMessage(err, `Could not load ${cmsPage.title}.`)));
  }, [loadAll, cmsPage.title]);

  const resetToWebsiteDefaults = async () => {
    try {
      const defaults = await sitePagesApi.getDefaults(pageKey);
      setSectionsDraft(toDrafts(pageKey, defaults.sections, meta));
      Swal.fire({
        title: "Reset to Website Content",
        text: "All sections and their lists have been reset to the original website content. Click Update Page to keep them.",
        icon: "success",
        timer: 2400,
        confirmButtonColor: "#0f766e",
      });
    } catch (err) {
      showError(errorMessage(err, "Could not load the website defaults."));
    }
  };

  const validate = () => {
    for (const draft of sectionsDraft) {
      const def = sectionDef(draft);
      if (!def) continue;
      for (const field of def.fields) {
        if (field.required && !filled(field, draft[draftField(field.key)])) return `${def.name}: ${field.key} is required.`;
      }
      if (!def.items) continue;
      const items = (draft.items ?? []) as CmsRecord[];
      if (items.length > def.items.max) return `${def.name}: at most ${def.items.max} items.`;
      if (def.items.min && items.length < def.items.min) return `${def.name}: keep at least ${def.items.min} items.`;
      for (const field of def.items.fields) {
        if (field.required && items.some((item) => !filled(field, item[field.key]))) {
          return `${def.name}: every item needs its ${field.key}.`;
        }
      }
    }
    return null;
  };

  const saveContent = async () => {
    const original = toDrafts(pageKey, page!.sections, meta);
    for (const [i, draft] of sectionsDraft.entries()) {
      const def = sectionDef(draft);
      if (!def) continue;
      const next = fromDraft(draft, def);
      if (JSON.stringify(next) === JSON.stringify(fromDraft(original[i], def))) continue;
      await sitePagesApi.updateSection(pageKey, def.key, next);
    }
  };

  const hero = page?.sections.hero;
  const defaultH1 = [hero?.title, hero?.titleItalic, hero?.titleAccent]
    .filter((part) => typeof part === "string" && part.trim())
    .join(" ")
    .replace(/\s*\n\s*/g, " ");

  return (
    <CmsPageEditorShell
      cmsPage={cmsPage}
      websitePath={cmsPage.slug}
      seoPageKey={pageKey}
      meta={page}
      loadError={loadError}
      defaultH1={defaultH1 || cmsPage.title}
      defaultBreadcrumb={cmsPage.title}
      template={cmsPage.title}
      sectionsDraft={sectionsDraft}
      setSectionsDraft={setSectionsDraft}
      blankItem={(section) =>
        Object.fromEntries((sectionDef(section)?.items?.fields ?? []).map((f) => [f.key, f.options?.[0] ?? ""]))
      }
      getItemsEditorProps={(section) => {
        const def = sectionDef(section)?.items;
        // fieldOptions (even empty) also stops the item editor adding an "icon" field these lists don't have
        const fieldOptions = Object.fromEntries(
          (def?.fields ?? [])
            .filter((f) => f.options)
            .map((f) => [
              f.key,
              [
                ...(!f.required ? [{ label: "None / Default", value: "" }] : []),
                ...f.options!.map((value) => ({ label: value, value })),
              ],
            ]),
        );
        const richTextKeys = (def?.fields ?? []).filter((f) => f.rich).map((f) => f.key);
        const fieldMax = Object.fromEntries((def?.fields ?? []).filter((f) => f.max).map((f) => [f.key, f.max!]));
        return { title: def?.label, addLabel: def?.addLabel, canAdd: def?.canAdd, fieldOptions, richTextKeys, fieldMax };
      }}
      getRichTextKeys={(section) => (sectionDef(section)?.fields ?? []).filter((f) => f.rich).map((f) => draftField(f.key))}
      getFieldMax={(section) => Object.fromEntries((sectionDef(section)?.fields ?? []).filter((f) => f.max).map((f) => [draftField(f.key), f.max!]))}
      onResetSections={resetToWebsiteDefaults}
      validate={validate}
      saveContent={saveContent}
      saveSeo={(seo) => sitePagesApi.updateSeo(pageKey, seo)}
      savePublish={(publish) => sitePagesApi.updatePublish(pageKey, publish)}
      reload={loadAll}
    />
  );
}
