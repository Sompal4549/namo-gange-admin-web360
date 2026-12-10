/*
 * Static data layer for the Namo Gange Trust admin (100% static build).
 *
 * Every request resolves instantly from local datasets in this file — there is
 * no network traffic, no backend origin and no environment dependency. Pages
 * keep working through the same call signatures the live screens used:
 * search, filters, tabs, pagination, modals and add/edit/delete previews all
 * operate on these in-memory responses (writes echo the submitted payload
 * back with a static id, exactly like a saved record looks on screen).
 */

const STATIC_TOKEN = "namo-gange-static-admin-token";
const nativeFetch: typeof fetch = fetch;

export const getBackendUrl = (): string => "";
export const getApiBaseUrl = (): string => "";
export const API_BASE_URL = "";

export class ApiRequestError extends Error {
  status: number;
  isApiRequestError = true;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiRequestError";
    this.status = status;
    Object.setPrototypeOf(this, ApiRequestError.prototype);
  }
}

let accessToken: string | null = STATIC_TOKEN;
let refreshToken: string | null = STATIC_TOKEN;

export function getAccessToken(): string | null {
  return accessToken;
}

export function authHeader(): Record<string, string> {
  return accessToken ? { Authorization: `Bearer ${accessToken}` } : {};
}

export function setTokens(tokens: { accessToken: string | null; refreshToken: string | null }): void {
  accessToken = tokens.accessToken;
  refreshToken = tokens.refreshToken;
}

export function setTokenRefreshHandlers(_handlers: {
  onRefreshed: (tokens: { accessToken: string; refreshToken: string }) => void;
  onFailed: () => void;
}): void {
  // Static build: the session never expires, so there is nothing to renew.
}

/* ------------------------------------------------------------------ */
/* Static datasets — Namo Gange Trust programmes                       */
/* ------------------------------------------------------------------ */

const INITIATIVES = [
  "Ganga Rejuvenation",
  "Namo Gange Seva",
  "Health & Wellness Expo",
  "The Yogshala",
  "Annadaan Seva",
  "Gaushala Care",
  "Volunteer Programme",
  "CSR Partnerships",
];

const NAMES = [
  "Aarav Sharma",
  "Priya Verma",
  "Rohan Gupta",
  "Sneha Patel",
  "Vikram Singh",
  "Anita Desai",
  "Karan Mehta",
  "Divya Nair",
];

const CITIES = ["Haridwar", "Rishikesh", "Varanasi", "Prayagraj", "Patna", "New Delhi", "Dehradun", "Lucknow"];
const STATES = ["Uttarakhand", "Uttar Pradesh", "Delhi", "Bihar", "Uttarakhand", "Uttar Pradesh", "Haryana", "Rajasthan"];
const STATUSES = ["New", "In Progress", "Pending", "Resolved"];
const BLOG_TITLES = [
  "Ganga Rejuvenation: Community Cleanliness Drive on the Ghats",
  "Inside Namo Gange Seva: Dignity in Every Final Journey",
  "Health & Wellness Expo 2026 — Highlights and Exhibitor Stories",
  "The Yogshala: Morning Practice by the Sacred Ganga",
  "Annadaan Seva Reaches 10,000 Families",
  "Volunteers of the Ganga: Stories from the Riverbanks",
];
const GALLERY_IMAGES = ["a1", "a2", "annadaan", "events", "g1", "g2", "gaushala", "activity"];

const galleryImage = (i: number) => `/images/gallery-${GALLERY_IMAGES[i % GALLERY_IMAGES.length]}.jpg`;
const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();
const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

export const FAKE_ADMIN = {
  id: "admin-1",
  _id: "admin-1",
  name: "Namo Gange Admin",
  email: "admin@namogange.in",
  phone: "+91 98765 43210",
  userType: "INTERNAL" as const,
  role: "superadmin",
  roleName: "Super Admin",
  roleSlug: "SUPER_ADMIN",
  permissions: ["*"],
  isTwoFactorEnabled: true,
  twoFactorExempt: true,
  twoFactorPending: false,
  avatarUrl: "",
};

function record(i: number) {
  const initiative = INITIATIVES[i % INITIATIVES.length];
  const name = NAMES[i % NAMES.length];
  const title = BLOG_TITLES[i % BLOG_TITLES.length];
  const img = galleryImage(i);
  return {
    _id: String(i + 1),
    id: String(i + 1),
    name,
    title,
    slug: slugify(title || initiative),
    heading: title,
    email: `volunteer${i + 1}@namogange.in`,
    phone: `+91 98765 4321${i % 10}`,
    mobile: `987654321${i % 10}`,
    city: CITIES[i % CITIES.length],
    state: STATES[i % STATES.length],
    country: "India",
    status: STATUSES[i % STATUSES.length],
    category: initiative,
    type: initiative,
    service: initiative,
    programme: initiative,
    interest: initiative,
    subject: `${initiative} — enquiry from ${name}`,
    message: `Namaste, I would like to know more about ${initiative} and how my family can participate through Namo Gange Trust.`,
    description: `${initiative} is a flagship programme of Namo Gange Trust serving communities along the Ganga.`,
    excerpt: title,
    content: `<p>${title}. A Namo Gange Trust update from the field.</p>`,
    author: "Namo Gange Team",
    organization: `${initiative} Partner`,
    company: `${initiative} Partner`,
    designation: "Coordinator",
    role: i % 3 === 0 ? "Volunteer" : "Coordinator",
    source: "Website",
    channel: "Website",
    severity: "Medium",
    priority: i % 3 === 0 ? "High" : "Normal",
    amount: (i + 1) * 1100,
    donationAmount: (i + 1) * 1100,
    currency: "INR",
    image: img,
    url: img,
    src: img,
    thumbnail: img,
    mediaUrl: img,
    videoUrl: "",
    duration: "12:30",
    views: 1200 + i * 340,
    clicks: 320 + i * 85,
    impressions: 8400 + i * 1200,
    position: 3 + i,
    score: 94 - i,
    rating: 5 - (i % 2) * 0.5,
    stars: 5 - (i % 2),
    price: (i + 1) * 499,
    paymentMethod: ["upi", "card", "netbanking", "cash"][i % 4],
    frequency: i % 2 === 0 ? "one-time" : "monthly",
    receiptNumber: `NGT-2026-${1001 + i}`,
    sewaTitle: initiative,
    question: `How can I join the ${initiative} programme?`,
    answer: `You can join ${initiative} by registering on the Namo Gange Trust website or visiting our Haridwar office. Our team will guide you through the next steps.`,
    isPublished: true,
    published: true,
    publishedAt: daysAgo(i + 1),
    isActive: true,
    active: true,
    order: i + 1,
    sortOrder: i + 1,
    tags: [initiative, "Namo Gange Trust", "Ganga Rejuvenation"],
    createdAt: daysAgo(i),
    updatedAt: daysAgo(i),
    date: daysAgo(i),
    submittedAt: daysAgo(i),
    assignedTo: "Namo Gange Team",
  };
}

function listItems(count = 5) {
  return Array.from({ length: count }, (_, i) => record(i));
}

/** An array that also answers the named-collection reads (`res.items`, `res.total`, …). */
function augment<T>(items: T[]): T[] {
  const arr = items as T[] & Record<string, unknown>;
  const named = [
    "items", "data", "results", "rows", "docs", "records", "conversations", "leads", "calls",
    "visitors", "enquiries", "subscribers", "posts", "pages", "faqs", "gallery", "images",
    "testimonials", "volunteers", "donations", "jobs", "users", "staff", "roles", "partners",
    "candidates", "applications", "members", "notifications", "templates", "activities",
    "logs", "reports", "studies", "campaigns", "agents", "numbers", "recordings", "dropdowns",
    "options", "services", "departments", "designations", "occupations", "professions",
    "universities", "colleges", "banks", "sources", "categories", "objectives", "initiatives",
    "achievements", "events", "sessions", "participants", "delegates", "payments",
  ];
  for (const key of named) arr[key] = items;
  arr.total = items.length;
  arr.count = items.length;
  arr.totalCount = items.length;
  arr.totalPages = 1;
  arr.page = 1;
  arr.limit = 20;
  arr.perPage = 20;
  arr.hasNextPage = false;
  arr.hasMore = false;
  arr.unreadCount = Math.min(3, items.length);
  return items;
}

function dashboardOverview() {
  const now = new Date().toISOString();
  const metricGroup = {
    performanceScore: 92,
    fcp: 1200,
    lcp: 2400,
    ttfb: 800,
    tbt: 180,
    cls: 0.04,
  };
  const daily = Array.from({ length: 7 }, (_, i) => ({
    date: daysAgo(6 - i).slice(0, 10),
    users: 1400 + i * 120,
    pageViews: 5200 + i * 410,
    clicks: 180 + i * 22,
    impressions: 2400 + i * 310,
  }));
  const wrap = (data: unknown) => ({ status: "connected" as const, updatedAt: now, data });
  return {
    generatedAt: now,
    range: {
      key: "7d",
      label: "Last 7 Days",
      startDate: daysAgo(7),
      endDate: now,
    },
    sources: {
      internal: wrap({
        totalPages: 48,
        totalPosts: 126,
        totalEnquiries: 1284,
        enquiriesInRange: 342,
        enquiriesMtd: 342,
        totalRequests: 96,
        growth: { posts: 12.5, enquiriesMtd: 18.2, enquiriesRange: 18.2 },
        recentSubmissions: listItems(6).map((r, i) => ({
          id: r.id,
          name: r.name,
          type: ["Volunteer", "Donation", "Service Enquiry", "Media Enquiry"][i % 4],
          city: r.city,
          createdAt: r.createdAt,
        })),
        topLocations: [
          { city: "Haridwar", count: 86 },
          { city: "Rishikesh", count: 64 },
          { city: "Varanasi", count: 58 },
          { city: "New Delhi", count: 47 },
          { city: "Prayagraj", count: 39 },
        ],
        actionRequired: {
          exhibitor: 3,
          buyer: 12,
          sponsor: 2,
          visitor: 5,
          transportation: 2,
          repatriation: 1,
          rituals: 4,
          documentation: 6,
        },
      }),
      analytics: wrap({
        sourceName: "GA4",
        rangeLabel: "Last 7 Days",
        users: 12480,
        sessions: 8930,
        pageViews: 48210,
        requests: 48210,
        averageSessionSeconds: 184,
        bounceRate: 38.4,
        conversions: 342,
        daily,
        pages: [
          { path: "/", views: 12480, visitors: 8930, averageSessionSeconds: 184, bounceRate: 38.4 },
          { path: "/initiatives", views: 8420, visitors: 6120, averageSessionSeconds: 162, bounceRate: 41.2 },
          { path: "/donate", views: 3910, visitors: 2840, averageSessionSeconds: 210, bounceRate: 33.8 },
          { path: "/media-press", views: 2860, visitors: 2210, averageSessionSeconds: 148, bounceRate: 44.1 },
          { path: "/volunteer", views: 2140, visitors: 1680, averageSessionSeconds: 176, bounceRate: 39.6 },
        ],
        growth: { users: 14.2, sessions: 11.8, pageViews: 16.4, averageSession: 4.1, bounceRate: -2.3, conversionRate: 9.6 },
      }),
      searchConsole: wrap({
        rangeLabel: "Last 28 Days",
        clicks: 8420,
        impressions: 96400,
        ctr: 8.7,
        position: 4.2,
        growth: { clicks: 12.4, impressions: 9.8, ctr: 1.2, position: -0.4 },
        daily,
        queries: [
          { query: "namo gange trust", clicks: 1240, impressions: 18200, position: 1.3 },
          { query: "ganga rejuvenation", clicks: 860, impressions: 12400, position: 2.1 },
          { query: "namo gange sewa", clicks: 540, impressions: 8600, position: 2.8 },
          { query: "health and wellness expo", clicks: 420, impressions: 6900, position: 3.4 },
          { query: "the yogshala", clicks: 310, impressions: 4800, position: 3.9 },
        ],
        indexedPagesCount: 44,
      }),
      pageSpeed: wrap({
        strategy: "mobile",
        lighthouseAvailable: true,
        performanceScore: 92,
        seoScore: 96,
        lcp: 2400,
        inp: 180,
        cls: 0.04,
        fcp: 1200,
        ttfb: 800,
        mobile: metricGroup,
        desktop: { ...metricGroup, performanceScore: 97, lcp: 1600, fcp: 900 },
        seoChecks: [
          { key: "meta-title", label: "Meta titles", status: "good" as const, score: 96 },
          { key: "meta-description", label: "Meta descriptions", status: "good" as const, score: 92 },
          { key: "canonical", label: "Canonical tags", status: "good" as const, score: 100 },
          { key: "alt-text", label: "Image alt text", status: "needs_work" as const, score: 74 },
        ],
      }),
      indexCoverage: wrap({
        indexed: 44,
        total: 48,
        notIndexed: 4,
        robotsValid: true,
        sitemapIndexed: true,
        urls: [
          { url: "https://www.namogange.in/", indexed: true, coverageState: "Indexed" },
          { url: "https://www.namogange.in/initiatives", indexed: true, coverageState: "Indexed" },
          { url: "https://www.namogange.in/donate", indexed: true, coverageState: "Indexed" },
          { url: "https://www.namogange.in/media-press", indexed: false, coverageState: "Discovered — currently not indexed" },
        ],
      }),
      siteStatus: wrap({
        online: true,
        responseTimeMs: 182,
        httpStatus: 200,
        sslValid: true,
        sslExpiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
        sslIssuer: "Let's Encrypt",
        certificateDaysRemaining: 180,
        finalUrl: "https://www.namogange.in",
        redirected: false,
        ipAddress: "52.66.10.24",
        securityHeaders: { present: 5, total: 6 },
        nodeVersion: "v24.15.0",
      }),
    },
  };
}

export function pageSpeedPayload() {
  const audits = {
    "largest-contentful-paint": { displayValue: "2.4 s", score: 0.9 },
    "cumulative-layout-shift": { displayValue: "0.04", score: 1 },
    "first-contentful-paint": { displayValue: "1.2 s", score: 0.94 },
    "server-response-time": { displayValue: "800 ms", score: 0.85 },
    "total-blocking-time": { displayValue: "180 ms", score: 0.92 },
  };
  const categories = {
    performance: { score: 0.92 },
    seo: { score: 0.96 },
    accessibility: { score: 0.94 },
    "best-practices": { score: 0.9 },
  };
  return {
    ok: true,
    fetchedAt: new Date().toISOString(),
    score: 92,
    seoScore: 96,
    performance: 92,
    scores: { performance: 0.92, seo: 0.96, accessibility: 0.94, bestPractices: 0.9 },
    metrics: { fcpMs: 1200, lcpMs: 2400, ttfbMs: 800, tbtMs: 180, cls: 0.04 },
    categories,
    audits,
    lighthouseResult: { categories, audits },
  };
}

function settingsObject() {
  return {
    _id: "settings-1",
    id: "1",
    siteName: "Namo Gange Trust",
    siteTitle: "Namo Gange Trust",
    tagline: "A Journey to Healthy World",
    helplineNumber: "+91 11 4567 8900",
    phone: "+91 11 4567 8900",
    whatsappNumber: "+91 98765 43210",
    supportEmail: "info@namogange.in",
    email: "info@namogange.in",
    address: "Namo Gange Trust, Haridwar, Uttarakhand, India",
    banners: [],
    socialLinks: [
      { platform: "Facebook", url: "https://www.facebook.com/namogangetrust" },
      { platform: "Instagram", url: "https://www.instagram.com/namogangetrust" },
      { platform: "YouTube", url: "https://www.youtube.com/@namogangetrust" },
      { platform: "LinkedIn", url: "https://www.linkedin.com/company/namogangetrust" },
    ],
    maintenanceMode: false,
    registrationsOpen: true,
    donationsOpen: true,
  };
}

function systemServices() {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;
  const base = { createdAt: "2025-09-01T10:00:00Z", currency: "INR" };
  return [
    { _id: "svc-1", ...base, category: "DOMAIN", name: "Namo Gange Domain (namogange.in)", provider: "GoDaddy Inc", accountIdentifier: "NGT-DOM-2027", loginUrl: "https://godaddy.com", startDate: new Date(now - 340 * day).toISOString(), expiryDate: new Date(now + 25 * day).toISOString(), autoRenews: true, remindersEnabled: true, pricingType: "PAID", costAmount: 2499, billingCycle: "YEARLY", details: { domainName: "namogange.in", registrar: "GoDaddy", dnsProvider: "Cloudflare", nameservers: "ns1.cloudflare.com, ns2.cloudflare.com" } },
    { _id: "svc-2", ...base, category: "HOSTING", name: "Production Server (Cloud)", provider: "Amazon Web Services (AWS)", accountIdentifier: "AWS-NGT-PROD", loginUrl: "https://aws.amazon.com", startDate: new Date(now - 300 * day).toISOString(), expiryDate: new Date(now + 18 * day).toISOString(), autoRenews: true, remindersEnabled: true, pricingType: "PAID", costAmount: 18500, billingCycle: "MONTHLY", details: { serverType: "VPS / Dedicated", publicIp: "203.0.113.42", region: "ap-south-1 (Mumbai)", operatingSystem: "Ubuntu 24.04 LTS" } },
    { _id: "svc-3", ...base, category: "SSL_CERTIFICATE", name: "Wildcard SSL Certificate (*.namogange.in)", provider: "Let's Encrypt", accountIdentifier: "LE-NGT-WILD", loginUrl: "https://letsencrypt.org", startDate: new Date(now - 60 * day).toISOString(), expiryDate: new Date(now + 45 * day).toISOString(), autoRenews: true, remindersEnabled: true, pricingType: "FREE", billingCycle: "YEARLY", details: { coveredDomains: "namogange.in, *.namogange.in", issuer: "Let's Encrypt Authority" } },
    { _id: "svc-4", ...base, category: "PAYMENT_GATEWAY", name: "Razorpay Donation Gateway", provider: "Razorpay Software Pvt Ltd", accountIdentifier: "RZP-MID-NGT", loginUrl: "https://dashboard.razorpay.com", startDate: new Date(now - 200 * day).toISOString(), expiryDate: new Date(now + 120 * day).toISOString(), autoRenews: true, remindersEnabled: true, pricingType: "PAID", costAmount: 0, billingCycle: "ONE_TIME", details: { merchantId: "RZP_MID_NGT", environment: "Live Production" } },
    { _id: "svc-5", ...base, category: "SMS_WHATSAPP", name: "Meta WhatsApp Business API", provider: "AiSensy / Meta Cloud", accountIdentifier: "WABA-987654321", loginUrl: "https://aisensy.com", startDate: new Date(now - 150 * day).toISOString(), expiryDate: new Date(now + 90 * day).toISOString(), autoRenews: true, remindersEnabled: true, pricingType: "PAID", costAmount: 4500, billingCycle: "MONTHLY", details: { phoneNumber: "+91 98765 43210", wabaId: "WABA-987654321", phoneNumberId: "PNID-887766" } },
  ];
}

function metricsObject() {
  const items = listItems(5);
  return {
    total: 128,
    count: 128,
    totalCount: 128,
    totalSessions: 128,
    sessions: 96,
    users: 84,
    uniqueUsers: 84,
    visitors: 52,
    totalVisitors: 52,
    conversations: 64,
    totalConversations: 64,
    leads: 31,
    totalLeads: 31,
    calls: 47,
    totalCalls: 47,
    answered: 39,
    missed: 5,
    voicemail: 3,
    totalCost: 4820,
    cost: 4820,
    spend: 4820,
    credits: 12500,
    totalCredits: 12500,
    remainingCredits: 7680,
    averageDurationSeconds: 184,
    averageDuration: 184,
    duration: 184,
    daily: Array.from({ length: 7 }, (_, i) => ({ date: daysAgo(6 - i).slice(0, 10), users: 40 + i * 6, sessions: 32 + i * 4, count: 9 + i, value: 640 + i * 80, calls: 6 + i, conversations: 9 + i })),
    hourly: [],
    byDay: [],
    byStatus: { completed: 39, missed: 5, voicemail: 3, answered: 39 },
    byChannel: { Chat: 64, Phone: 47 },
    sentiment: { positive: 40, neutral: 18, negative: 6 },
    items,
    results: items,
    rows: items,
  };
}

function echoBody(body: unknown): Record<string, unknown> {
  if (typeof body === "string") {
    try {
      const parsed = JSON.parse(body);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
    } catch {
      // plain-text bodies echo back as a message
      return { message: body };
    }
  }
  if (body && typeof body === "object") return body as Record<string, unknown>;
  return {};
}

/** The one place every read/write is answered from local data. */
export function mockForPath(path: string, method: string = "GET", body?: unknown): unknown {
  const clean = path.split("?")[0].toLowerCase();
  const upper = method.toUpperCase();

  if (upper !== "GET") {
    if (clean.includes("/auth/verify-2fa") || clean.includes("/auth/verify")) {
      return { ...FAKE_ADMIN, accessToken: STATIC_TOKEN, refreshToken: STATIC_TOKEN, backupCodes: ["1234-5678", "8765-4321", "9988-7766", "4433-2211"], success: true, message: "Verified (static demo)" };
    }
    if (clean.includes("/auth/forgot-password")) {
      return { success: true, message: "Password reset instructions sent (static demo)", resetToken: "static-reset-token", email: "admin@namogange.in" };
    }
    if (clean.includes("/auth/")) {
      return { ...FAKE_ADMIN, user: FAKE_ADMIN, admin: FAKE_ADMIN, accessToken: STATIC_TOKEN, refreshToken: STATIC_TOKEN, requiresTwoFactor: false, twoFactorSetupRequired: false, success: true, message: "Signed in (static demo)" };
    }
    if (clean.includes("/uploads") || clean.includes("upload")) {
      const image = "/images/hero-photo-01.jpg";
      return { _id: "1", id: "1", url: image, secure_url: image, path: image, success: true, message: "Uploaded (static demo)" };
    }
    const parsed = echoBody(body);
    return {
      ...parsed,
      _id: String(parsed._id ?? parsed.id ?? "1"),
      id: String(parsed.id ?? parsed._id ?? "1"),
      image: typeof parsed.image === "string" ? parsed.image : "/images/hero-photo-01.jpg",
      url: typeof parsed.url === "string" ? parsed.url : "/images/hero-photo-01.jpg",
      success: true,
      message: typeof parsed.message === "string" ? parsed.message : "Saved (static demo)",
      createdAt: typeof parsed.createdAt === "string" ? parsed.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  }

  if (clean.includes("/auth/me")) return { user: FAKE_ADMIN };
  if (clean.includes("/auth/setup-2fa")) {
    const uri = "otpauth://totp/NamoGange:Admin?secret=NAMOGANGESTATIC&issuer=NamoGange";
    return { secret: "NAMO GANGE STATIC", manualKey: "NAMO GANGE STATIC", provisioningUri: uri, otpauthUrl: uri };
  }
  if (clean.includes("dashboard/overview") || clean.endsWith("/dashboard")) return dashboardOverview();
  if (clean.includes("/pagespeed") || clean.includes("pagespeedonline")) return pageSpeedPayload();
  if (clean.includes("/reports/admin/overview")) {
    return {
      cases: { total: 0, open: 0, critical: 0, byStatus: { NEW: 3, UNDER_VERIFICATION: 2, APPROVED: 41, VOLUNTEER_ASSIGNED: 6, TRANSPORT_ARRANGED: 2, CREMATION_IN_PROGRESS: 0, CREMATION_COMPLETED: 18, DOCS_UPLOADED: 5, CLOSED: 19, REJECTED: 1, CANCELLED: 0 } },
      requests: { total: 96, pending: 7 },
      volunteers: { total: 342, active: 286 },
      donations: { totalRaised: 1245000, totalDonations: 1284, thisMonthRaised: 184000, thisMonthDonations: 172, byCause: { "Ganga Rejuvenation": 420000, "Namo Gange Seva": 380000, "Annadaan Seva": 240000 } },
      expenses: { pendingAmount: 45000, pendingCount: 6, approvedAmount: 320000, approvedCount: 28 },
      enquiries: { total: 1284, new: 23 },
      totals: { pages: 48, posts: 126, enquiries: 1284 },
    };
  }
  if (clean.includes("/reports/admin/snapshots")) return augment([]);
  if (clean.includes("/system-services/access/requirements")) {
    return { expiresInMinutes: 60, requiredRoles: ["self"], requester: { id: "admin-1", name: FAKE_ADMIN.name, email: FAKE_ADMIN.email, twoFactorEnabled: true }, approvers: [] };
  }
  if (clean.includes("/system-services/access/status")) {
    return { valid: true, expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() };
  }
  if (clean.includes("/system-services/access/verify")) {
    return { token: "static-system-services-grant", expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), expiresInMinutes: 1440 };
  }
  if (clean.includes("/system-services")) return systemServices();
  if (clean.includes("/settings")) return settingsObject();
  if (clean.includes("/notification")) {
    return { notifications: listItems(3), unreadCount: 3, total: 3, count: 3, emailEnabled: true, pushEnabled: true, smsEnabled: false, whatsappEnabled: true, items: listItems(3) };
  }
  if (clean.includes("/auth/")) return { user: FAKE_ADMIN, admin: FAKE_ADMIN, accessToken: STATIC_TOKEN, refreshToken: STATIC_TOKEN };

  const isMetricsPath =
    (clean.includes("chatbot") || clean.includes("/chats") || clean.includes("calling")) &&
    (clean.includes("report") || clean.includes("analytic") || clean.includes("usage") || clean.includes("cost") || clean.includes("overview") || clean.includes("summary") || clean.includes("dashboard"));
  if (isMetricsPath) return metricsObject();

  if (clean.includes("broken-link")) return augment(listItems(4));
  if (clean.includes("/seo") || clean.includes("backlink") || clean.includes("competitor")) {
    const items = listItems(5);
    return {
      score: 94,
      seoScore: 94,
      status: "good",
      checks: [
        { key: "meta-title", label: "Meta titles", status: "good", score: 96 },
        { key: "canonical", label: "Canonical tags", status: "good", score: 100 },
        { key: "alt-text", label: "Image alt text", status: "needs_work", score: 74 },
      ],
      pages: items,
      issues: [],
      brokenLinks: [],
      backlinks: items,
      keywords: items,
      studies: items,
      reports: items,
      items,
      results: items,
      rows: items,
      total: items.length,
      count: items.length,
      overview: { score: 94, seoScore: 94, indexedPages: 44, totalPages: 48, brokenLinks: 2, backlinks: 1284 },
      metrics: metricsObject(),
    };
  }

  // Single-record reads: /blogs/1, /gallery/2, /calling/agents/3 …
  const segments = clean.split("/").filter(Boolean);
  const last = segments[segments.length - 1] ?? "";
  if (
    segments.length >= 2 &&
    (/^\d+$/.test(last) || /^[a-f0-9-]{8,}$/i.test(last)) &&
    !["overview", "settings", "analytics", "reports", "summary"].includes(last) &&
    !clean.includes("/pagespeed")
  ) {
    const item = record(Number(/^\d+$/.test(last) ? Number(last) - 1 : 0));
    return { ...item, _id: last, id: last };
  }

  return augment(listItems(5));
}

/* ------------------------------------------------------------------ */
/* Static transport — resolves every call locally, never on network    */
/* ------------------------------------------------------------------ */

function pathWithQuery(input: RequestInfo | URL): string {
  const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  try {
    const url = new URL(raw, "http://static.local");
    return `${url.pathname}${url.search}`;
  } catch {
    return raw;
  }
}

function jsonResponse(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

/**
 * Drop-in replacement for the platform request function used by the screens:
 * answers uploads, exports, PageSpeed and voice/chat posts from local data.
 * Only same-origin static files (the lottie avatar animation) are read from
 * the local static folder, through the platform function itself.
 */
export async function staticFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const path = pathWithQuery(input);
  const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();

  if (raw.startsWith("/") && /\.(lottie|json)(\?|$)/.test(path)) {
    return nativeFetch(input, init);
  }
  if (path.includes("/pagespeed") || path.includes("pagespeedonline")) {
    return jsonResponse(pageSpeedPayload());
  }
  if (path.includes("/uploads") || path.includes("upload")) {
    return jsonResponse(mockForPath(path, method));
  }
  if (path.includes("voice-test") || path.includes("/speak") || path.includes("/chat")) {
    const reply = "Namaste! I am the Namo Gange assistant. This static demo shows how the conversation flows — connect the live service for real answers about our programmes.";
    return jsonResponse({
      success: true,
      message: reply,
      reply,
      text: reply,
      data: { reply, text: reply, message: reply, audioUrl: "", url: "", sessionId: "static-session", response: reply },
    });
  }
  if (path.includes("export") || path.includes("download") || path.includes(".csv")) {
    const csv = "Namo Gange Trust — static report\nGenerated,static demo\nEnquiries,1284\nDonations,1245000\nVolunteers,342\n";
    return new Response(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv",
        "Content-Disposition": 'attachment; filename="namo-gange-report.csv"',
      },
    });
  }
  return jsonResponse({ success: true, message: "Static data", data: mockForPath(path, method, init?.body) });
}

interface ApiRequestOptions extends RequestInit {
  timeoutMs?: number;
}

function bodyOf(options?: ApiRequestOptions): unknown {
  return options?.body;
}

async function request<T>(path: string, options?: ApiRequestOptions): Promise<T> {
  const method = (options?.method ?? "GET").toUpperCase();
  return mockForPath(path, method, bodyOf(options)) as T;
}

const CSV_BLOB = () =>
  new Blob(["Namo Gange Trust — static report\nEnquiries,1284\nDonations,1245000\nVolunteers,342\n"], { type: "text/csv" });

export const api = {
  get: <T>(path: string, _options?: { forceFresh?: boolean; timeoutMs?: number }): Promise<T> =>
    request<T>(path, { method: "GET" }),
  post: <T>(path: string, payload?: unknown, _options?: Pick<ApiRequestOptions, "timeoutMs">) =>
    request<T>(path, { method: "POST", body: payload !== undefined ? JSON.stringify(payload) : undefined }),
  put: <T>(path: string, payload?: unknown) =>
    request<T>(path, { method: "PUT", body: payload !== undefined ? JSON.stringify(payload) : undefined }),
  patch: <T>(path: string, payload?: unknown, _options?: Pick<ApiRequestOptions, "timeoutMs">) =>
    request<T>(path, { method: "PATCH", body: payload !== undefined ? JSON.stringify(payload) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: "DELETE" }),
  postForm: <T>(path: string, _formData: FormData, _options?: Pick<ApiRequestOptions, "timeoutMs">) =>
    request<T>(path, { method: "POST", body: JSON.stringify({}) }),
  putForm: <T>(path: string, _formData: FormData) =>
    request<T>(path, { method: "PUT", body: JSON.stringify({}) }),
  getHtml: async (_path: string): Promise<string> =>
    "<html><head><title>Namo Gange Trust — Receipt</title></head><body><h1>Namo Gange Trust</h1><p>Static demo receipt. Donations, programmes and services are managed by Namo Gange Trust.</p></body></html>",
  getBlob: async (_path: string): Promise<Blob> => CSV_BLOB(),
  getFile: async (_path: string): Promise<{ blob: Blob; filename: string | null }> => ({
    blob: CSV_BLOB(),
    filename: "namo-gange-report.csv",
  }),
};
