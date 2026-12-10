import { api, staticFetch } from "./api";
import { SITE_ORIGIN } from "./siteConfig";

export type DashboardSourceStatus = "connected" | "not_connected" | "error";

export type DashboardRangeKey =
  | "1h"
  | "24h"
  | "7d"
  | "28d"
  | "30d"
  | "90d"
  | "this_month"
  | "prev_month";

export interface DashboardSource<T> {
  status: DashboardSourceStatus;
  updatedAt: string;
  message?: string;
  data: T | null;
}

export interface PageSpeedMetricsGroup {
  performanceScore: number | null;
  fcp: number | null;
  lcp: number | null;
  ttfb: number | null;
  tbt: number | null;
  cls: number | null;
}

export interface LiveDashboardOverview {
  generatedAt: string;
  range?: {
    key: DashboardRangeKey;
    label: string;
    startDate: string;
    endDate: string;
  };
  sources: {
    internal: DashboardSource<{
      totalPages: number;
      totalPosts: number;
      totalEnquiries: number;
      enquiriesInRange?: number;
      enquiriesMtd: number;
      totalRequests: number;
      growth: {
        posts: number | null;
        enquiriesMtd: number | null;
        enquiriesRange?: number | null;
      };
      recentSubmissions: Array<{ id: string; name: string; type: string; city?: string; createdAt: string }>;
      topLocations: Array<{ city: string; count: number }>;
      actionRequired?: {
        transportation?: number;
        repatriation?: number;
        rituals?: number;
        documentation?: number;
        exhibitor?: number;
        buyer?: number;
        sponsor?: number;
        visitor?: number;
      };
    }>;
    analytics: DashboardSource<{
      sourceName?: "Cloudflare" | "GA4" | "Site Tracker";
      rangeLabel?: string;
      users: number;
      sessions: number;
      pageViews: number;
      requests?: number;
      averageSessionSeconds: number;
      bounceRate: number;
      conversions: number;
      daily: Array<{ date: string; users: number; pageViews: number }>;
      pages: Array<{ path: string; views: number; visitors: number; averageSessionSeconds: number; bounceRate: number }>;
      growth: {
        users: number | null;
        sessions: number | null;
        pageViews: number | null;
        averageSession: number | null;
        bounceRate: number | null;
        conversionRate: number | null;
      };
    }>;
    searchConsole: DashboardSource<{
      rangeLabel?: string;
      clicks: number;
      impressions: number;
      ctr: number;
      position: number;
      growth: { clicks: number | null; impressions: number | null; ctr: number | null; position: number | null };
      daily?: Array<{ date: string; clicks: number; impressions: number }>;
      queries: Array<{ query: string; clicks: number; impressions: number; ctr: number; position: number }>;
      indexedPagesCount?: number;
    }>;
    pageSpeed: DashboardSource<{
      strategy: "mobile" | "desktop";
      lighthouseAvailable: boolean;
      performanceScore: number | null;
      seoScore: number;
      lcp: number | null;
      inp: number | null;
      cls: number | null;
      fcp: number | null;
      ttfb: number | null;
      tbt: number | null;
      mobile?: PageSpeedMetricsGroup;
      desktop?: PageSpeedMetricsGroup;
      seoChecks: Array<{
        key: string;
        label: string;
        status: "good" | "needs_work" | "not_checked";
        score: number | null;
      }>;
    }>;
    indexCoverage: DashboardSource<{
      indexed: number | null;
      total: number;
      notIndexed: number | null;
      robotsValid?: boolean;
      sitemapIndexed?: boolean;
      urls: Array<{ url: string; indexed: boolean; coverageState?: string }>;
    }>;
    siteStatus: DashboardSource<{
      online: boolean;
      responseTimeMs: number;
      httpStatus: number;
      sslValid: boolean;
      sslExpiresAt: string | null;
      sslIssuer: string | null;
      certificateDaysRemaining: number | null;
      finalUrl: string;
      redirected: boolean;
      ipAddress: string | null;
      securityHeaders: { present: number; total: number };
      nodeVersion: string;
    }>;
  };
}

interface PageSpeedRoutePayload {
  ok?: boolean;
  message?: string;
  fetchedAt?: string;
  scores?: { performance?: number | null; seo?: number | null };
  metrics?: {
    fcpMs?: number | null;
    lcpMs?: number | null;
    ttfbMs?: number | null;
    tbtMs?: number | null;
    cls?: number | null;
  };
}

async function fetchStrategyMetrics(strategy: "mobile" | "desktop"): Promise<PageSpeedRoutePayload | null> {
  try {
    const res = await staticFetch(`/pagespeed?url=${encodeURIComponent(SITE_ORIGIN)}&strategy=${strategy}`);
    if (!res.ok) return null;
    const data = (await res.json()) as PageSpeedRoutePayload;
    return data?.ok ? data : null;
  } catch {
    return null;
  }
}

export const dashboardApi = {
  overview: async (range: DashboardRangeKey = "7d"): Promise<LiveDashboardOverview> => {
    const res = await api.get<LiveDashboardOverview | null>(
      `/dashboard/overview?range=${encodeURIComponent(range)}`,
    );
    if (res && res.sources && res.sources.internal) {
      return res;
    }
    throw new Error("Dashboard API returned an invalid payload");
  },

  pageSpeed: async (): Promise<LiveDashboardOverview["sources"]["pageSpeed"]> => {
    const [mobilePs, desktopPs] = await Promise.all([
      fetchStrategyMetrics("mobile"),
      fetchStrategyMetrics("desktop"),
    ]);

    if (!mobilePs && !desktopPs) {
      return {
        status: "error",
        updatedAt: new Date().toISOString(),
        message: "Live PageSpeed Insights could not be reached right now.",
        data: null,
      };
    }

    const toGroup = (ps: PageSpeedRoutePayload | null): PageSpeedMetricsGroup | undefined => {
      if (!ps) return undefined;
      return {
        performanceScore: ps.scores?.performance ?? null,
        fcp: ps.metrics?.fcpMs ?? null,
        lcp: ps.metrics?.lcpMs ?? null,
        ttfb: ps.metrics?.ttfbMs ?? null,
        tbt: ps.metrics?.tbtMs ?? null,
        cls: ps.metrics?.cls ?? null,
      };
    };

    const mobile = toGroup(mobilePs);
    const desktop = toGroup(desktopPs);
    const primary = mobile ?? desktop!;

    return {
      status: "connected",
      updatedAt: mobilePs?.fetchedAt || desktopPs?.fetchedAt || new Date().toISOString(),
      data: {
        strategy: "mobile",
        lighthouseAvailable: true,
        performanceScore: primary.performanceScore,
        seoScore: mobilePs?.scores?.seo ?? desktopPs?.scores?.seo ?? 0,
        lcp: primary.lcp,
        inp: null,
        cls: primary.cls,
        fcp: primary.fcp,
        ttfb: primary.ttfb,
        tbt: primary.tbt,
        mobile,
        desktop,
        seoChecks: [],
      },
    };
  },

  indexCoverage: async (range: DashboardRangeKey = "7d") => {
    const overview = await dashboardApi.overview(range);
    return overview.sources.indexCoverage;
  },

  siteStatus: async (range: DashboardRangeKey = "7d") => {
    const overview = await dashboardApi.overview(range);
    return overview.sources.siteStatus;
  },
};
