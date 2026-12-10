/**
 * The website the SEO screens are about. Static demo build: the audited site
 * and brand name are fixed Namo Gange values — no environment configuration.
 */

const FALLBACK_ORIGIN = "https://namogange.in";
const FALLBACK_NAME = "Namo Gange Trust";

export const SITE_ORIGIN = FALLBACK_ORIGIN;
export const SITE_HOST = new URL(SITE_ORIGIN).hostname;
export const SITE_NAME = FALLBACK_NAME;
export const SITE_ID = SITE_NAME.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** "namo-gange-seo-audit-report.csv" */
export const downloadName = (what: string, extension: string) => `${SITE_ID}-${what}.${extension}`;
