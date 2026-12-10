/**
 * Schema markup (JSON-LD) as pasted in Pages & CMS → SEO, in any of these forms:
 *   { ... }                                              plain JSON
 *   <script> { ... } </script>                           with a plain script tag
 *   <script type="application/ld+json"> { ... } </script>  with the JSON-LD script tag
 * and several such blocks one after another. Returns the JSON alone ("" for empty input), or null
 * when it is not valid JSON. Same rules as the backend (backend/src/utils/schemaMarkup.ts).
 */
export function normalizeSchemaMarkup(raw: string): string | null {
  const input = (raw ?? "").trim();
  if (!input) return "";

  const scripts = [...input.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi)].map((m) => m[1]);
  const blocks = scripts.length ? scripts : [input.replace(/<\/?script\b[^>]*>/gi, "")];

  const parsed: unknown[] = [];
  for (const block of blocks) {
    const text = block.trim();
    if (!text) continue;
    try {
      const value = JSON.parse(text);
      if (!value || typeof value !== "object") return null;
      parsed.push(...(Array.isArray(value) ? value : [value]));
    } catch {
      return null;
    }
  }
  if (!parsed.length) return null;
  return JSON.stringify(parsed.length === 1 ? parsed[0] : parsed, null, 2);
}
